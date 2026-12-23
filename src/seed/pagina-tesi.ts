/**
 * Studente → Tesi: la pagina importata da WordPress parla del vecchio form (“Form in
 * manutenzione”, “Form tesi non attivo”…). Dal 2026-12-23 la tesi si consegna sulla piattaforma:
 * al posto di quegli avvisi ci sono le istruzioni e il link a /studente/tesi/consegna.
 * Cambia solo quei paragrafi, il resto della pagina resta com'è. Si applica finché li trova.
 */
import type { Payload } from 'payload'

import { MAX_PDF, mb } from '@/lib/consegna-tesi'
import { PERCORSI } from '@/lib/percorsi'
import type { Pagina } from '@/payload-types'

const CONTESTO = { importazione: true, disableRevalidate: true }
const WP_ID = '972'

type Nodo = { type?: string; text?: string; children?: Nodo[]; [k: string]: unknown }

/** Paragrafi del vecchio form: si riconoscono dall'inizio. */
const VECCHI = [
  'Form tesi accessibile solo con login',
  'Nota bene: nominare file tesi',
  'Form tesi non attivo',
  'Form in manutenzione',
]
const VECCHIA_INTRO = 'tramite il form di upload dedicato'

const PASSI = [
  'Accedi con il tuo account da studente (12345t@ o 12345b@).',
  `Scrivi titolo e relatore e scegli il PDF, al massimo ${mb(MAX_PDF)}. Il nome del file lo sistema il sito.`,
  'Ricontrolla il riepilogo: la tesi si consegna una volta sola e dopo l’invio non si può più modificare.',
  'Attendi la fine del caricamento: compare la ricevuta, che ritrovi sempre in La mia area.',
]

const testo = (text: string, format = 0): Nodo => ({
  type: 'text',
  text,
  format,
  mode: 'normal',
  style: '',
  detail: 0,
  version: 1,
})
const base = { format: '', indent: 0, version: 1, direction: null }

const testoDi = (n: Nodo): string =>
  n.type === 'text' ? (n.text ?? '') : (n.children ?? []).map(testoDi).join('')

const vecchio = (n: Nodo) => VECCHI.some((v) => testoDi(n).trim().startsWith(v))

/** Blocchi della pagina con la nuova consegna, o null se non c'è (più) nulla da cambiare. */
export function conConsegnaOnline(blocchi: NonNullable<Pagina['blocchi']>) {
  const nuovi = structuredClone(blocchi)
  const i = nuovi.findIndex(
    (b) =>
      b.blockType === 'testo' &&
      ((b.testo as unknown as { root?: Nodo })?.root?.children ?? []).some(vecchio),
  )
  if (i < 0) return null
  const radice = (nuovi[i] as unknown as { testo: { root: Nodo } }).testo.root
  const figli = radice.children!
  const primo = figli.findIndex(vecchio)
  const intro = figli.find((n) => testoDi(n).includes(VECCHIA_INTRO))
  if (intro)
    intro.children = [
      testo(
        'La tesi si consegna in PDF su questo sito, entro la data indicata sul modulo di domanda tesi.',
        1,
      ),
    ]
  figli.splice(
    primo,
    0,
    { ...base, type: 'heading', tag: 'h3', children: [testo('Come si consegna')] },
    {
      ...base,
      type: 'list',
      tag: 'ol',
      listType: 'number',
      start: 1,
      children: PASSI.map((p, k) => ({
        ...base,
        type: 'listitem',
        value: k + 1,
        children: [testo(p)],
      })),
    },
  )
  radice.children = figli.filter((n) => !vecchio(n))
  const link = {
    blockType: 'link',
    voci: [
      {
        tipo: 'percorso',
        url: PERCORSI.consegnaTesi,
        etichetta: 'Consegna la tesi',
        descrizione: 'Serve l’accesso con l’account da studente.',
      },
    ],
  } as unknown as (typeof nuovi)[number]
  nuovi.splice(i + 1, 0, link)
  return nuovi
}

export async function aggiornaPaginaTesi(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'pagine',
    where: { wpId: { equals: WP_ID } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const pagina = docs[0]
  const blocchi = pagina?.blocchi && conConsegnaOnline(pagina.blocchi)
  if (!blocchi) return
  await payload.update({
    collection: 'pagine',
    id: pagina.id,
    data: { blocchi },
    depth: 0,
    overrideAccess: true,
    context: CONTESTO,
  })
  payload.logger.info('Pagina Tesi: istruzioni e link per la consegna online.')
}
