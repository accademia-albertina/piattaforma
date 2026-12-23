/**
 * Consegna della tesi da parte dello studente (Fede, 2026-12-22): regole pure, usate sia dal
 * modulo nel browser (controllo prima dell'invio) sia dal server (che ricontrolla tutto).
 * La parte con database e Drive è in consegna-tesi-server.ts.
 */
import { tuttoMaiuscolo } from '@/utilities/maiuscole'

/** 100 MB (Fede, 2026-12-22): sul sito attuale la tesi più pesante arriva a 162 MB. */
export const MAX_PDF = 100 * 1024 * 1024
/** Sotto i 20 KB non è una tesi: di solito è il file sbagliato o vuoto. */
export const MIN_PDF = 20 * 1024

export type CampiConsegna = {
  titolo: string
  sottotitolo?: string
  relatore: string
  correlatore?: string
  /** Scuola scelta dallo studente se non ha ancora il profilo di studio. */
  scuola?: number | null
  consenso?: boolean
}

export type FileConsegna = { nome: string; dimensione: number; tipo?: string }

export type ErroriConsegna = Partial<Record<keyof CampiConsegna | 'file', string>>

const LIMITI = {
  titolo: 300,
  sottotitolo: 300,
  relatore: 120,
  correlatore: 200,
}

/**
 * Anno accademico e sessione della discussione: la tesi si consegna qualche settimana prima,
 * quindi si guarda il mese successivo alla consegna (dicembre → sessione invernale).
 */
export function dataDiscussione(consegna: Date) {
  const d = new Date(consegna.getTime() + 30 * 24 * 3600 * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const mb = (byte: number) =>
  byte < 1024 * 1024 ? `${Math.ceil(byte / 1024)} KB` : `${Math.round(byte / 1024 / 1024)} MB`

/** Controllo meccanico: errori campo per campo (oggetto vuoto se è tutto a posto). */
export function controllaConsegna(
  c: CampiConsegna,
  file: FileConsegna | null,
  { serveScuola = false } = {},
): ErroriConsegna {
  const e: ErroriConsegna = {}
  const titolo = c.titolo?.trim() ?? ''
  if (titolo.length < 5) e.titolo = 'Scrivi il titolo della tesi.'
  else if (tuttoMaiuscolo(titolo) || (titolo === titolo.toUpperCase() && /\p{L}{4}/u.test(titolo)))
    e.titolo =
      'Non scrivere il titolo in maiuscolo: maiuscola solo all’inizio, per i nomi propri e le sigle.'
  const sottotitolo = c.sottotitolo?.trim() ?? ''
  if (
    sottotitolo &&
    (tuttoMaiuscolo(sottotitolo) ||
      (sottotitolo === sottotitolo.toUpperCase() && /\p{L}{4}/u.test(sottotitolo)))
  )
    e.sottotitolo = 'Non scrivere il sottotitolo in maiuscolo.'
  if ((c.relatore?.trim() ?? '').length < 3) e.relatore = 'Indica il relatore della tesi.'
  for (const [campo, max] of Object.entries(LIMITI) as [keyof typeof LIMITI, number][]) {
    const v = (c[campo] ?? '') as string
    if (v.length > max && !e[campo]) e[campo] = `Al massimo ${max} caratteri.`
  }
  if (serveScuola && !c.scuola) e.scuola = 'Scegli la tua scuola.'
  if (!file) e.file = 'Scegli il PDF della tesi.'
  else if (!/\.pdf$/i.test(file.nome) || (file.tipo && file.tipo !== 'application/pdf'))
    e.file = 'La tesi va caricata in PDF.'
  else if (file.dimensione > MAX_PDF)
    e.file = `Il PDF pesa ${mb(file.dimensione)}: il massimo è ${mb(MAX_PDF)}. Esportalo di nuovo con le immagini a 150 dpi (in Acrobat: “Riduci dimensioni file”).`
  else if (file.dimensione < MIN_PDF)
    e.file = 'Il PDF è quasi vuoto: controlla di aver scelto il file giusto.'
  return e
}

/** I primi byte di un PDF vero. */
export const sembraPdf = (inizio: Uint8Array) =>
  new TextDecoder().decode(inizio.subarray(0, 1024)).includes('%PDF-')

/** Nome del file su Drive: matricola e titolo, senza caratteri strani. */
export function nomeFileConsegna(email: string, titolo: string) {
  const matricola = (email.split('@')[0] ?? 'tesi').replace(/[^\w-]/g, '')
  const parole = titolo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
  return `${matricola}-${parole || 'tesi'}.pdf`
}
