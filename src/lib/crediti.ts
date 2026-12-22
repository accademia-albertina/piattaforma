import { REPORT_WORKSHOP } from '@/content/crediti'
import type { Media } from '@/payload-types'

import { payloadClient } from './payload'

export type NumeroPiattaforma = { valore: number; etichetta: string }

// 'always': anche 1.064 col punto (in italiano Intl non separa i numeri di quattro cifre)
const formatoNumero = new Intl.NumberFormat('it-IT', { useGrouping: 'always' })
export const numeroIt = (n: number) => formatoNumero.format(n)

/**
 * I numeri della pagina crediti, letti dal database a ogni richiesta (restano giusti da soli).
 * Conteggi come li vede il pubblico: solo corsi e avvisi pubblicati.
 */
export async function numeriPiattaforma(): Promise<NumeroPiattaforma[]> {
  const payload = await payloadClient()
  const conta = (collection: 'scuole' | 'corsi' | 'avvisi' | 'media') =>
    payload.count({ collection, overrideAccess: false }).then((r) => r.totalDocs)
  const [scuole, corsi, avvisi, media] = await Promise.all([
    conta('scuole'),
    conta('corsi'),
    conta('avvisi'),
    conta('media'),
  ])
  return [
    { valore: scuole, etichetta: 'scuole, ognuna con la sua icona' },
    { valore: corsi, etichetta: 'corsi pubblicati' },
    { valore: avvisi, etichetta: 'avvisi consultabili' },
    { valore: media, etichetta: 'documenti e immagini' },
  ]
}

export type ReportWorkshop = (typeof REPORT_WORKSHOP)[number] & { media: Media | null }

/** I report del workshop, cercati tra i Media per nome del file (null se non caricati). */
export async function reportWorkshop(): Promise<ReportWorkshop[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'media',
    where: { filename: { in: REPORT_WORKSHOP.map((r) => r.filename) } },
    depth: 0,
    limit: REPORT_WORKSHOP.length,
    overrideAccess: false,
  })
  return REPORT_WORKSHOP.map((r) => ({ ...r, media: docs.find((d) => d.filename === r.filename) ?? null }))
}
