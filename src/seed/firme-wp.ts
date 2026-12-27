/**
 * Chi ha scritto gli avvisi sul sito WordPress (letto dall'API REST il 27/12/2026), per la firma.
 * firme-wp.json: `utenti` = utente WordPress → email del docente o ufficio; `avvisi` = firma →
 * ID degli avvisi già importati; `titoli` = Prof. o Prof.ssa come compare nei testi del sito
 * attuale (avvisi, corsi, biografie). Chi lì non compare con un titolo resta senza.
 */
import type { Firma } from '@/lib/firma-avviso'

import dati from './firme-wp.json'

export const AVVISI_PER_FIRMA = dati.avvisi as Record<string, number[]>
export const TITOLI_DOCENTI = dati.titoli

const UTENTI = dati.utenti as Record<string, string>

export type FirmaWp = { firma: Firma; email?: string }

/** Chiave del JSON (email o ufficio) → firma. */
export const leggiFirmaWp = (chiave: string): FirmaWp =>
  chiave.includes('@') ? { firma: 'docente', email: chiave } : { firma: chiave as Firma }

/** Firma di un avviso nuovo su WordPress; null se l'utente non è tra quelli conosciuti. */
export function firmaDaWp(utente: number | undefined, titolo: string): FirmaWp | null {
  const chiave = utente ? UTENTI[utente] : undefined
  if (!chiave) return null
  // Su WordPress l'Ufficio Erasmus pubblica con l'account della segreteria
  if ((chiave === 'segreteria' || chiave === 'uffici') && /erasmus/i.test(titolo))
    return { firma: 'erasmus' }
  return leggiFirmaWp(chiave)
}
