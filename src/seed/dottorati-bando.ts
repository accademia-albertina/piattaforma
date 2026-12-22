/**
 * Dottorati → Dottorato Accademia Albertina: bando del XLII ciclo (a.a. 2026/2027), pubblicato su
 * WordPress il 18/12/2026. La pagina è stata modificata nel pannello, quindi la sincronizzazione
 * non la tocca: qui si aggiornano solo le parti del bando (scheda del ciclo e allegati), il resto
 * resta com'è (sincronizzazione del 2026-12-22).
 * Si applica una volta: se la pagina parla già del XLII ciclo non cambia niente.
 */
import type { Payload } from 'payload'

import { importaFile, urlFile } from '@/lib/wp-import/sincronizza'
import { mediaWpPerId } from '@/lib/wp-import/wordpress'
import type { Pagina } from '@/payload-types'

const CONTESTO = { importazione: true, disableRevalidate: true }
/** ID WordPress della pagina (il percorso può cambiare con i nuovi permalink). */
const WP_ID = '2586'

/** Allegati del bando XLII ciclo: ID del file su WordPress ed etichetta. */
export const ALLEGATI_XLII: [number, string][] = [
  [46080, 'Bando XLII ciclo Dottorato a.a. 2026-2027 (definitivo), prot. n. 8969 del 18-12-2026'],
  [46081, 'Bando XLII ciclo Dottorato a.a. 2026-2027, ENG Annex, prot. n. 8969 del 18-12-2026'],
  [
    46082,
    'Guida alla compilazione della domanda di partecipazione tramite il portale del reclutamento “inPA” – Dottorati 2026-2027',
  ],
  [
    46083,
    'Guidelines for filling in the application form through the inPA recruitment portal – Dottorati 2026-2027',
  ],
  [46077, 'Modello 1 – Form 1 (moduli per i dottorandi, ITA/ENG)'],
  [46078, 'Riservato a coloro che sottopongono titoli di pubblicazione (ITA/ENG)'],
  [46079, 'Dichiarazione sostitutiva di atto notorio (ITA/ENG)'],
]

type Nodo = {
  type?: string
  text?: string
  format?: number | string
  children?: Nodo[]
  [k: string]: unknown
}

const testo = (text: string, format = 0): Nodo => ({
  type: 'text',
  text,
  format,
  mode: 'normal',
  style: '',
  detail: 0,
  version: 1,
})

const paragrafo = (children: Nodo[]): Nodo => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  children,
  direction: null,
  textFormat: 0,
  textStyle: '',
})

const elencoLink = (voci: { url: string; etichetta: string }[]): Nodo => ({
  type: 'list',
  tag: 'ul',
  listType: 'bullet',
  start: 1,
  format: '',
  indent: 0,
  version: 1,
  direction: null,
  children: voci.map((v, i) => ({
    type: 'listitem',
    value: i + 1,
    format: '',
    indent: 0,
    version: 1,
    direction: null,
    children: [
      {
        type: 'link',
        fields: { url: v.url, newTab: false, linkType: 'custom' },
        format: '',
        indent: 0,
        version: 3,
        direction: null,
        children: [testo(v.etichetta)],
      },
    ],
  })),
})

const testoDi = (n: Nodo): string =>
  n.type === 'text' ? (n.text ?? '') : (n.children ?? []).map(testoDi).join('')

/** Indirizzo del file nella piattaforma, importandolo da WordPress se manca. */
export async function urlAllegato(payload: Payload, wpId: number, f: typeof fetch) {
  const trova = async () =>
    (
      await payload.find({
        collection: 'media',
        where: { wpId: { equals: wpId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        select: { filename: true },
      })
    ).docs[0]
  let doc = await trova()
  if (!doc) {
    const m = await mediaWpPerId(wpId, { fetch: f })
    if (!m) return null
    await importaFile(payload, m, undefined, f)
    doc = await trova()
  }
  return doc?.filename ? urlFile(doc.filename) : null
}

/** Sostituisce il testo di un nodo di testo (uguale, spazi esclusi) in tutto l'albero. */
function sostituisci(n: Nodo, da: string, a: string): boolean {
  if (n.type === 'text' && n.text?.trim() === da) {
    n.text = a
    return true
  }
  return (n.children ?? []).map((c) => sostituisci(c, da, a)).some(Boolean)
}

export async function aggiornaBandoDottorati(payload: Payload, o: { fetch?: typeof fetch } = {}) {
  const f = o.fetch ?? fetch
  const { docs } = await payload.find({
    collection: 'pagine',
    where: { wpId: { equals: WP_ID } },
    depth: 0,
    limit: 1,
    draft: true,
    overrideAccess: true,
  })
  const pagina = docs[0] as Pagina | undefined
  if (!pagina?.blocchi) return
  if (JSON.stringify(pagina.blocchi).includes('XLII')) return

  // La voce con la scheda del corso (ciclo, posti, date) e gli allegati del bando
  let radice: Nodo | null = null
  for (const b of pagina.blocchi) {
    if (b.blockType !== 'fisarmonica') continue
    for (const v of b.voci ?? []) {
      const r = (v.testo as unknown as { root?: Nodo })?.root
      if (r && testoDi(r).includes('XLI CICLO a.a. 2025/2026')) radice = r
    }
  }
  if (!radice?.children) {
    payload.logger.warn('Dottorati: scheda del XLI ciclo non trovata, bando XLII non inserito.')
    return
  }

  const voci: { url: string; etichetta: string }[] = []
  for (const [wpId, etichetta] of ALLEGATI_XLII) {
    const url = await urlAllegato(payload, wpId, f).catch(() => null)
    if (url) voci.push({ url, etichetta })
  }
  if (voci.length < ALLEGATI_XLII.length) {
    // Si riprova al prossimo avvio: senza tutti i file il bando sarebbe incompleto
    payload.logger.warn('Dottorati: allegati del bando XLII non tutti disponibili, riprovo.')
    return
  }

  sostituisci(radice, 'XLI CICLO a.a. 2025/2026', 'XLII CICLO a.a. 2026/2027')
  sostituisci(
    radice,
    'Posti senza borsa (riservati per dipendenti pubblici):',
    'Posti senza borsa: ',
  )
  for (const n of radice.children) {
    if (n.type !== 'paragraph' || !testoDi(n).startsWith('Posti con borsa')) continue
    sostituisci(n, '2', '4 (di cui 2 riservati per dipendenti pubblici)')
    sostituisci(n, '1° dicembre 2025', '1° marzo 2027')
    break
  }

  // Allegati: prima il bando nuovo, poi quelli del XLI ciclo (come su WordPress)
  const i = radice.children.findIndex(
    (n) => n.type === 'heading' && testoDi(n).trim() === 'Allegati',
  )
  const nuovi = [
    paragrafo([testo('XLII ciclo, a.a. 2026/2027', 1)]),
    elencoLink(voci),
    paragrafo([testo('XLI ciclo, a.a. 2025/2026', 1)]),
  ]
  if (i >= 0) radice.children.splice(i + 1, 0, ...nuovi)
  else radice.children.push(...nuovi)

  await payload.update({
    collection: 'pagine',
    id: pagina.id,
    data: { blocchi: pagina.blocchi },
    depth: 0,
    overrideAccess: true,
    context: CONTESTO,
  })
  payload.logger.info('Dottorati: bando del XLII ciclo inserito nella pagina.')
}
