/**
 * Link a PDF che non esistono più nemmeno su WordPress (vecchio dominio www.albertina.academy),
 * sostituiti con il documento in vigore (2026-12-22):
 * - Ammissioni: istruzioni per la domanda 2021/22 → istruzioni 2026/2027;
 * - Tasse: "Regolamento identità di genere" (indirizzo scritto nel testo) → Regolamento per
 *   l'attivazione e la gestione dell'identità alias (prot. n. 4592 del 17/10/2023).
 * Si cambia solo il link: la pagina non risulta modificata nel pannello. Si può rilanciare.
 */
import type { Payload } from 'payload'

import type { Pagina } from '@/payload-types'

import { urlAllegato } from './dottorati-bando'

const CONTESTO = { importazione: true, disableRevalidate: true }

type Nodo = { type?: string; text?: string; children?: Nodo[]; [k: string]: unknown }

const ISTRUZIONI_VECCHIE = '2-Istruzioni-inserimento-domanda-di-ammissione-21_22.pdf'
const REGOLAMENTO_VECCHIO = 'REGOLAMENTO-IDENTITA-DI-GENERE.pdf'

/** Pagina (ID WordPress), file da sostituire, ID WordPress del file nuovo. */
const CORREZIONI: { pagina: string; vecchio: string; file: number; etichetta?: string }[] = [
  { pagina: '5114', vecchio: ISTRUZIONI_VECCHIE, file: 40042 },
  {
    pagina: '3627',
    vecchio: REGOLAMENTO_VECCHIO,
    file: 8382,
    etichetta: 'Regolamento per l’attivazione e la gestione dell’identità alias',
  },
]

/**
 * Sostituisce, in qualsiasi valore (blocchi, testi Lexical), i link e gli indirizzi scritti nel
 * testo che finiscono con `vecchio`. Restituisce quanti ne ha cambiati.
 */
export function sostituisciLinkMorto(
  valore: unknown,
  vecchio: string,
  url: string,
  etichetta = 'Regolamento',
): number {
  if (Array.isArray(valore))
    return valore.reduce((t: number, v) => t + sostituisciLinkMorto(v, vecchio, url, etichetta), 0)
  if (!valore || typeof valore !== 'object') return 0
  const n = valore as Nodo
  let cambiati = 0
  const campi = n.fields as { url?: string } | undefined
  if (n.type === 'link' && campi?.url?.endsWith(vecchio)) {
    campi.url = url
    cambiati++
  }
  if (Array.isArray(n.children)) {
    const figli: Nodo[] = []
    for (const c of n.children) {
      // Indirizzo nudo alla fine di un testo: diventa un link con un'etichetta leggibile
      const m = c.type === 'text' ? /https?:\/\/\S+$/.exec(c.text ?? '') : null
      if (m && m[0].endsWith(vecchio)) {
        const prima = (c.text ?? '').slice(0, m.index)
        if (prima) figli.push({ ...c, text: prima })
        figli.push({
          type: 'link',
          fields: { url, newTab: false, linkType: 'custom' },
          format: '',
          indent: 0,
          version: 3,
          direction: null,
          children: [{ ...c, text: etichetta }],
        })
        figli.push({ ...c, text: '.' })
        cambiati++
        continue
      }
      figli.push(c)
    }
    n.children = figli
  }
  for (const [k, v] of Object.entries(n))
    if (k !== 'fields') cambiati += sostituisciLinkMorto(v, vecchio, url, etichetta)
  return cambiati
}

export async function correggiLinkMortiWp(payload: Payload, o: { fetch?: typeof fetch } = {}) {
  const f = o.fetch ?? fetch
  for (const c of CORREZIONI) {
    const { docs } = await payload.find({
      collection: 'pagine',
      where: { wpId: { equals: c.pagina } },
      depth: 0,
      limit: 1,
      draft: true,
      overrideAccess: true,
    })
    const pagina = docs[0] as Pagina | undefined
    if (!pagina?.blocchi || !JSON.stringify(pagina.blocchi).includes(c.vecchio)) continue
    const url = await urlAllegato(payload, c.file, f).catch(() => null)
    if (!url) continue
    const blocchi = structuredClone(pagina.blocchi)
    const n = sostituisciLinkMorto(blocchi, c.vecchio, url, c.etichetta)
    if (!n) continue
    await payload.update({
      collection: 'pagine',
      id: pagina.id,
      data: { blocchi },
      depth: 0,
      overrideAccess: true,
      draft: pagina._status === 'draft',
      context: CONTESTO,
    })
    payload.logger.info(`Pagina ${pagina.id}: ${n} link a un PDF non più esistente sostituiti.`)
  }
}
