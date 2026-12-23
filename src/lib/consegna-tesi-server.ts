/**
 * Consegna della tesi da “La mia area” (Fede, 2026-12-22): lo studente carica da solo la sua
 * tesi, una volta sola; finisce nell'archivio “Da verificare” e i supervisori la controllano.
 * Chi consegna NON vede l'archivio: riceve solo la ricevuta.
 *
 * Il PDF va su Drive senza passare intero dalla memoria del server (512 MB sull'anteprima):
 * il browser lo manda a blocchi da 8 MB, il server li inoltra alla sessione di caricamento
 * Drive, che resta sul server (il browser non vede mai l'indirizzo di Drive).
 */
import { randomUUID } from 'node:crypto'

import type { Payload } from 'payload'

import { classifyEmail, hasRole } from '@/access/roles'
import type { Tesi, User } from '@/payload-types'
import {
  type CampiConsegna,
  controllaConsegna,
  dataDiscussione,
  MAX_PDF,
  nomeFileConsegna,
  sembraPdf,
} from '@/lib/consegna-tesi'
import { CAMPO_DRIVE } from '@/lib/drive/adattatore'
import { BLOCCO_CARICAMENTO, idCartellaRadice, inviaBlocco } from '@/lib/drive/api'
import { driveCollegato } from '@/lib/drive/connessione'
import { annoESessione, nomeProprio, testoTesi } from '@/lib/tesi-import'
import { nomeFileLibero } from '@/lib/tesi-import-server'

/** Cartella di Drive (dentro DRIVE_ID) dove finiscono le tesi consegnate. */
export const CARTELLA_CONSEGNE = 'Tesi consegnate'
/** Un caricamento lasciato a metà scade dopo 2 ore (la sessione Drive dura una settimana). */
const DURATA = 2 * 3600 * 1000

export class ErroreConsegna extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}

type Caricamento = {
  utente: number
  sessione: string
  totale: number
  ricevuti: number
  nome: string
  campi: Required<Pick<CampiConsegna, 'titolo' | 'relatore'>> &
    Pick<CampiConsegna, 'sottotitolo' | 'correlatore'>
  scuola: number
  livello: 'triennio' | 'biennio'
  scade: number
}

const caricamenti = new Map<string, Caricamento>()

function pulisci(ora = Date.now()) {
  for (const [k, c] of caricamenti) if (c.scade < ora) caricamenti.delete(k)
}

export type StatoConsegna =
  | { tipo: 'non-studente' }
  | { tipo: 'da-consegnare'; ricarica: boolean; serveScuola: boolean }
  | {
      tipo: 'consegnata'
      tesi: Pick<
        Tesi,
        | 'titolo'
        | 'sottotitolo'
        | 'relatore'
        | 'correlatore'
        | 'annoAccademico'
        | 'sessione'
        | 'stato'
        | 'filename'
      > & { consegnataIl?: string | null }
    }

const soloStudente = (user: Pick<User, 'email' | 'roles'> | null | undefined) =>
  Boolean(user && hasRole(user, 'studente') && classifyEmail(user.email)?.kind === 'studente')

async function tesiDelloStudente(payload: Payload, utente: number) {
  const { docs } = await payload.find({
    collection: 'tesi',
    where: { 'consegna.studente': { equals: utente } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

async function profiloScuola(payload: Payload, utente: number) {
  const { docs } = await payload.find({
    collection: 'profili-studio',
    where: { studente: { equals: utente } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const s = docs[0]?.scuola
  return s ? (typeof s === 'object' ? s.id : s) : null
}

/** Cosa mostrare nella pagina “Consegna la tesi”. */
export async function statoConsegna(
  payload: Payload,
  user: (Pick<User, 'id' | 'email' | 'roles'> & Partial<User>) | null | undefined,
): Promise<StatoConsegna> {
  if (!user || !soloStudente(user)) return { tipo: 'non-studente' }
  const tesi = await tesiDelloStudente(payload, user.id)
  // La scuola viene dal profilo di studio o, per un nuovo caricamento, dalla tesi già consegnata
  const serveScuola = !(await profiloScuola(payload, user.id)) && !tesi?.scuola
  if (!tesi) return { tipo: 'da-consegnare', ricarica: false, serveScuola }
  if (tesi.consegna?.ricaricaConsentita)
    return { tipo: 'da-consegnare', ricarica: true, serveScuola }
  return {
    tipo: 'consegnata',
    tesi: {
      titolo: tesi.titolo,
      sottotitolo: tesi.sottotitolo,
      relatore: tesi.relatore,
      correlatore: tesi.correlatore,
      annoAccademico: tesi.annoAccademico,
      sessione: tesi.sessione,
      stato: tesi.stato,
      filename: tesi.filename,
      consegnataIl: tesi.consegna?.consegnataIl,
    },
  }
}

/**
 * Primo passo: ricontrolla i dati sul server, apre la sessione di caricamento su Drive e
 * restituisce il codice con cui il browser manda i blocchi.
 */
export async function avviaConsegna(
  payload: Payload,
  user: (Pick<User, 'id' | 'email' | 'roles'> & Partial<User>) | null | undefined,
  campi: CampiConsegna,
  file: { nome: string; dimensione: number },
  ora = new Date(),
) {
  pulisci()
  const stato = await statoConsegna(payload, user)
  if (stato.tipo === 'non-studente')
    throw new ErroreConsegna('La consegna della tesi è riservata agli studenti.', 403)
  if (stato.tipo === 'consegnata')
    throw new ErroreConsegna('Hai già consegnato la tesi: non puoi caricarla di nuovo.', 409)
  const errori = controllaConsegna(
    campi,
    { ...file, tipo: 'application/pdf' },
    {
      serveScuola: stato.serveScuola,
    },
  )
  const primo = Object.values(errori)[0]
  if (primo) throw new ErroreConsegna(primo)

  const profilo = classifyEmail(user!.email)
  if (profilo?.kind !== 'studente') throw new ErroreConsegna('Account non valido.', 403)
  const precedente = await tesiDelloStudente(payload, user!.id)
  let scuola =
    (await profiloScuola(payload, user!.id)) ??
    (precedente?.scuola
      ? typeof precedente.scuola === 'object'
        ? precedente.scuola.id
        : precedente.scuola
      : null)
  if (!scuola) {
    const s = await payload
      .findByID({ collection: 'scuole', id: Number(campi.scuola), depth: 0, overrideAccess: true })
      .catch(() => null)
    if (!s) throw new ErroreConsegna('Scegli la tua scuola.')
    scuola = s.id
  }

  // Un solo caricamento in corso per studente
  for (const [k, c] of caricamenti) if (c.utente === user!.id) caricamenti.delete(k)

  const drive = await driveCollegato(payload)
  if (!drive)
    throw new ErroreConsegna(
      'Il caricamento delle tesi non è disponibile in questo momento. Riprova più tardi.',
      503,
    )
  const cartella = await drive.cartella(CARTELLA_CONSEGNE, idCartellaRadice())
  const titolo = testoTesi(campi.titolo).slice(0, 300)
  const nome = nomeFileConsegna(user!.email, titolo)
  const sessione = await drive.avviaCaricamento({
    nome,
    mimeType: 'application/pdf',
    totale: file.dimensione,
    padre: cartella,
  })
  const codice = randomUUID()
  caricamenti.set(codice, {
    utente: user!.id,
    sessione,
    totale: file.dimensione,
    ricevuti: 0,
    nome,
    campi: {
      titolo,
      sottotitolo: campi.sottotitolo?.trim()
        ? testoTesi(campi.sottotitolo).slice(0, 300)
        : undefined,
      relatore: nomeProprio(campi.relatore.trim()).slice(0, 120),
      correlatore: campi.correlatore?.trim()
        ? nomeProprio(campi.correlatore.trim()).slice(0, 200)
        : undefined,
    },
    scuola,
    livello: profilo.corso,
    scade: ora.getTime() + DURATA,
  })
  return { codice, blocco: BLOCCO_CARICAMENTO }
}

/**
 * Un blocco del PDF, nell'ordine. All'ultimo blocco crea la tesi nell'archivio (o sostituisce
 * il PDF, se un supervisore ha consentito un nuovo caricamento).
 */
export async function riceviBlocco(
  payload: Payload,
  user: (Pick<User, 'id' | 'email' | 'roles'> & Partial<User>) | null | undefined,
  codice: string,
  inizio: number,
  parte: Uint8Array,
  ora = new Date(),
): Promise<{ fatto: false; ricevuti: number } | { fatto: true }> {
  pulisci(ora.getTime())
  const c = caricamenti.get(codice)
  if (!user || !c || c.utente !== user.id)
    throw new ErroreConsegna('Caricamento scaduto: ricomincia dall’inizio.', 410)
  if (inizio !== c.ricevuti) throw new ErroreConsegna('Blocco fuori ordine.', 409)
  const ultimo = inizio + parte.byteLength >= c.totale
  if (
    parte.byteLength === 0 ||
    inizio + parte.byteLength > c.totale ||
    (!ultimo && parte.byteLength !== BLOCCO_CARICAMENTO) ||
    parte.byteLength > BLOCCO_CARICAMENTO
  )
    throw new ErroreConsegna('Blocco non valido.')
  if (inizio === 0 && !sembraPdf(parte)) {
    caricamenti.delete(codice)
    throw new ErroreConsegna('Il file non è un PDF valido: esportalo di nuovo in PDF e riprova.')
  }

  const id = await inviaBlocco(c.sessione, parte, inizio, c.totale)
  c.ricevuti = inizio + parte.byteLength
  if (!id) {
    if (ultimo) throw new ErroreConsegna('Drive non ha confermato il file: riprova.', 502)
    return { fatto: false, ricevuti: c.ricevuti }
  }
  caricamenti.delete(codice)
  await registraConsegna(payload, user, c, id, ora)
  return { fatto: true }
}

async function registraConsegna(
  payload: Payload,
  user: Pick<User, 'id' | 'email'> & Partial<User>,
  c: Caricamento,
  fileId: string,
  ora: Date,
) {
  const periodo = annoESessione(dataDiscussione(ora))!
  const autore =
    [user.nome, user.cognome]
      .filter((p): p is string => Boolean(p?.trim()))
      .map(nomeProprio)
      .join(' ') || user.email.split('@')[0]
  const dati = {
    ...c.campi,
    sottotitolo: c.campi.sottotitolo ?? null,
    correlatore: c.campi.correlatore ?? null,
    autore: autore.slice(0, 120),
    scuola: c.scuola,
    livello: c.livello,
    annoAccademico: periodo.annoAccademico,
    sessione: periodo.sessione,
    visibile: true,
    stato: 'da-verificare' as const,
  }
  const esistente = await tesiDelloStudente(payload, user.id)
  let id: number
  let vecchioFile: string | null = null
  if (esistente) {
    vecchioFile = (esistente as unknown as Record<string, string | null>)[CAMPO_DRIVE] ?? null
    await payload.update({
      collection: 'tesi',
      id: esistente.id,
      data: { ...dati, consegna: { consegnataIl: ora.toISOString(), ricaricaConsentita: false } },
      overrideAccess: true,
    })
    id = esistente.id
  } else {
    const doc = await payload.create({
      collection: 'tesi',
      data: { ...dati, consegna: { studente: user.id, consegnataIl: ora.toISOString() } },
      overrideAccess: true,
    })
    id = doc.id
  }
  // Dati del file scritti a parte: il PDF è già su Drive (come nell'importazione dal WP)
  await payload.db.updateOne({
    collection: 'tesi',
    id,
    data: {
      filename: await nomeFileLibero(payload, c.nome),
      mimeType: 'application/pdf',
      filesize: c.totale,
      [CAMPO_DRIVE]: fileId,
      driveOriginale: false,
    },
  })
  if (vecchioFile && vecchioFile !== fileId) {
    const drive = await driveCollegato(payload)
    await drive?.cestina(vecchioFile).catch(() => undefined)
  }
  payload.logger.info(`Tesi consegnata da ${user.email} (tesi ${id})`)
}

/** Solo per i test. */
export const _caricamenti = caricamenti
export { MAX_PDF }
