/**
 * Durata degli account studente, regole pure (decise da Fede):
 * - accesso per 4 anni (triennio) o 3 (biennio) dall'anno accademico di immatricolazione;
 * - cancellazione possibile 3 mesi dopo la consegna della tesi.
 * Tutto parte spento: si accende nel pannello, in “Account degli studenti”.
 */
import { isAnnoAccademico } from '@/access/corsi'
import { classifyEmail, studentAccessExpiry } from '@/access/roles'

/** Mesi tra la consegna della tesi e la cancellazione dell'account. */
export const MESI_DOPO_LA_TESI = 3

/**
 * L'ultima sessione di tesi di un anno accademico è quella invernale, a febbraio-marzo dell'anno
 * accademico dopo: l'accesso scade il 1° aprile, così chi si laurea a marzo può consegnare.
 */
const MESE_SCADENZA = 3

type Account = {
  email: string
  roles?: string[] | null
  accountDiProva?: boolean | null
  accessoFinoAl?: string | null
}

/** Solo studenti e basta: chi ha anche un altro ruolo, o è di prova, resta fuori. */
export const soloStudente = (u: Account) =>
  u.roles?.length === 1 &&
  u.roles[0] === 'studente' &&
  !u.accountDiProva &&
  classifyEmail(u.email)?.kind === 'studente'

/** “Accesso fino al 5 maggio” vale per tutto il 5 maggio. */
function fineGiornata(data: string) {
  const d = new Date(data)
  d.setUTCHours(23, 59, 59, 999)
  return d
}

/**
 * Quando scade l'accesso. La data scritta da un admin nella scheda dell'utente vince sempre
 * (proroga). Senza profilo di studio l'anno di immatricolazione non si sa: null, nessuna scadenza.
 */
export function scadenzaAccesso(u: Account, immatricolazione?: string | null): Date | null {
  if (!soloStudente(u)) return null
  if (u.accessoFinoAl) return fineGiornata(u.accessoFinoAl)
  if (!isAnnoAccademico(immatricolazione)) return null
  // 2025/2026 → 1° aprile 2026, più 4 anni (triennio) = 1° aprile 2030
  const inizio = new Date(Date.UTC(Number(immatricolazione.slice(0, 4)) + 1, MESE_SCADENZA, 1))
  return studentAccessExpiry(classifyEmail(u.email)!, inizio)
}

/** Da quando si può cancellare l'account di chi ha consegnato la tesi in quella data. */
export function cancellabileDal(consegnataIl: string): Date {
  const d = new Date(consegnataIl)
  d.setUTCMonth(d.getUTCMonth() + MESI_DOPO_LA_TESI)
  return d
}

export type DaCancellare = {
  id: number
  email: string
  nome: string
  tesi: string
  consegnataIl: string
  iscrizioni: number
}

export type ElencoAccount = {
  scadenzaAttiva: boolean
  cancellazioneAttiva: boolean
  daCancellare: DaCancellare[]
  scaduti: { id: number; email: string; nome: string; scadenza: string }[]
  senzaProfilo: number
}
