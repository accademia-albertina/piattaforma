import type { Payload } from 'payload'

import { SENZA_REGISTRO } from '@/lib/registro/costanti'

/**
 * Conservazione dei dati dello sportello della segreteria (informativa privacy, 2026-12-22):
 * le prenotazioni si cancellano da sole 12 mesi dopo l'appuntamento, i codici di verifica via
 * email un giorno dopo la scadenza (durano 15 minuti: il giorno in più serve al limite di invii).
 */
export const MESI_PRENOTAZIONI = 12

/**
 * La cancellazione delle prenotazioni è definitiva: resta spenta finché Fede non conferma il
 * periodo (proposto 12 mesi, 2026-12-22). I codici scaduti si tolgono comunque.
 */
export const CANCELLA_PRENOTAZIONI = false

let ultimaPulizia = 0

export async function puliziaSportello(
  payload: Payload,
  adesso = new Date(),
  o: { prenotazioni?: boolean } = { prenotazioni: CANCELLA_PRENOTAZIONI },
) {
  const limite = new Date(adesso)
  limite.setMonth(limite.getMonth() - MESI_PRENOTAZIONI)
  const ieri = new Date(adesso.getTime() - 24 * 60 * 60 * 1000)
  const contesto = { [SENZA_REGISTRO]: true, senzaEmail: true }
  const prenotazioni = o.prenotazioni
    ? await payload.delete({
        collection: 'prenotazioni-segreteria',
        where: { inizio: { less_than: limite.toISOString() } },
        depth: 0,
        overrideAccess: true,
        context: contesto,
      })
    : { docs: [] }
  const codici = await payload.delete({
    collection: 'codici-email',
    where: { scadenza: { less_than: ieri.toISOString() } },
    depth: 0,
    overrideAccess: true,
    context: contesto,
  })
  ultimaPulizia = adesso.getTime()
  return { prenotazioni: prenotazioni.docs.length, codici: codici.docs.length }
}

/** Al massimo una volta al giorno per processo (la chiama ogni nuova prenotazione). */
export function puliziaSportelloSeServe(payload: Payload) {
  if (Date.now() - ultimaPulizia < 24 * 60 * 60 * 1000) return
  ultimaPulizia = Date.now()
  void puliziaSportello(payload).catch((e) =>
    payload.logger.error(`Pulizia sportello non riuscita: ${(e as Error).message}`),
  )
}
