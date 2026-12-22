/**
 * Importazione delle tesi consegnate sul sito WordPress (vedi tesi-import.ts): legge la
 * cartella Drive delle tesi (sottocartella o scorciatoia «Tesi» dentro DRIVE_ID), abbina i PDF
 * alle righe del CSV e crea le schede. Il PDF non si copia: la scheda punta al file su Drive
 * (driveFileId) e il sito lo serve come gli altri, solo a chi ha accesso. Si può rilanciare:
 * gli invii già importati (wpId) si saltano.
 */
import type { Payload } from 'payload'

import { CAMPO_DRIVE } from '@/lib/drive/adattatore'
import { idCartellaRadice, type VoceDrive } from '@/lib/drive/api'
import { driveCollegato } from '@/lib/drive/connessione'
import { conta, registraOperazione, type Utente } from '@/lib/registro'
import { OPERAZIONI, SENZA_REGISTRO } from '@/lib/registro/costanti'
import { inFrase } from '@/utilities/maiuscole'

import {
  abbinaPdf,
  annoESessione,
  livelloDa,
  nomeProprio,
  righeTesiWp,
  trovaScuola,
  ultimiInvii,
  type RigaTesiWp,
} from './tesi-import'

export const NOME_CARTELLA_TESI = 'Tesi'

export type EsitoImportTesi = {
  righe: number
  importate: number
  giaPresenti: number
  senzaPdf: string[]
  scartate: string[]
  pdfNonAbbinati: string[]
}

export type StatoImportTesi = EsitoImportTesi & { errore?: string; finitoIl: string }

/** Esito dell'ultima importazione (in memoria), mostrato in /admin/integrazioni. */
let ultimo: StatoImportTesi | null = null
export const statoImportTesi = () => ultimo
export function salvaStatoImportTesi(esito: EsitoImportTesi | null, errore?: string) {
  ultimo = {
    ...(esito ?? {
      righe: 0,
      importate: 0,
      giaPresenti: 0,
      senzaPdf: [],
      scartate: [],
      pdfNonAbbinati: [],
    }),
    ...(errore ? { errore } : {}),
    finitoIl: new Date().toISOString(),
  }
}

const descrivi = (r: RigaTesiWp) => `${r.nome || 'Senza nome'} – ${r.titolo || 'senza titolo'}`

/** Nome di file unico nella collezione (l'indice su filename è unico). */
async function nomeFileLibero(payload: Payload, nome: string) {
  const pulito = nome.replace(/[/\\]/g, '-').trim() || 'tesi.pdf'
  const [base, est] = /^(.*?)(\.pdf)?$/i.exec(pulito)!.slice(1)
  for (let n = 1; n < 100; n++) {
    const candidato = n === 1 ? `${base}${est ?? '.pdf'}` : `${base}-${n}${est ?? '.pdf'}`
    const { totalDocs } = await payload.count({
      collection: 'tesi',
      where: { filename: { equals: candidato } },
      overrideAccess: true,
    })
    if (totalDocs === 0) return candidato
  }
  return `${base}-${Date.now()}.pdf`
}

/** Elenco dei file della cartella delle tesi su Drive. */
export async function fileCartellaTesi(payload: Payload): Promise<VoceDrive[]> {
  const drive = await driveCollegato(payload)
  if (!drive) throw new Error('Google Drive non è collegato.')
  const cartella = await drive.trovaCartella(NOME_CARTELLA_TESI, idCartellaRadice())
  if (!cartella)
    throw new Error(
      `Nella cartella Drive del sito non c’è la cartella «${NOME_CARTELLA_TESI}» (o la sua scorciatoia).`,
    )
  return drive.elenca(cartella)
}

export async function importaTesiWp(
  payload: Payload,
  csv: string,
  utente: Utente | null,
  elencoFile: (payload: Payload) => Promise<VoceDrive[]> = fileCartellaTesi,
): Promise<EsitoImportTesi> {
  const righe = ultimiInvii(righeTesiWp(csv))
  const file = await elencoFile(payload)
  const { abbinate, senzaPdf, pdfAvanzati } = abbinaPdf(righe, file)
  const { docs: scuole } = await payload.find({
    collection: 'scuole',
    limit: 50,
    depth: 0,
    overrideAccess: true,
    select: { nome: true },
  })

  const esito: EsitoImportTesi = {
    righe: righe.length,
    importate: 0,
    giaPresenti: 0,
    senzaPdf: senzaPdf.map(descrivi),
    scartate: [],
    pdfNonAbbinati: pdfAvanzati.map((f) => f.name),
  }

  for (const { riga, file: pdf } of abbinate) {
    const gia = await payload.count({
      collection: 'tesi',
      where: { or: [{ wpId: { equals: riga.wpId } }, { [CAMPO_DRIVE]: { equals: pdf.id } }] },
      overrideAccess: true,
    })
    if (gia.totalDocs > 0) {
      esito.giaPresenti++
      continue
    }
    const scuola = trovaScuola(riga.scuola, scuole)
    const livello = livelloDa(riga.livello)
    const periodo = annoESessione(riga.data)
    if (!scuola || !livello || !periodo || !riga.titolo || !riga.nome) {
      const motivo = !scuola
        ? `scuola «${riga.scuola}» non riconosciuta`
        : !livello
          ? `livello «${riga.livello}» non riconosciuto`
          : !periodo
            ? 'data non valida'
            : 'titolo o nome mancante'
      esito.scartate.push(`${descrivi(riga)} (${motivo})`)
      continue
    }
    try {
      const doc = await payload.create({
        collection: 'tesi',
        data: {
          titolo: inFrase(riga.titolo).slice(0, 300),
          sottotitolo: riga.sottotitolo ? inFrase(riga.sottotitolo).slice(0, 300) : undefined,
          autore: nomeProprio(riga.nome).slice(0, 120),
          scuola: scuola.id,
          livello,
          annoAccademico: periodo.annoAccademico,
          sessione: periodo.sessione,
          relatore: riga.relatore ? nomeProprio(riga.relatore).slice(0, 120) : undefined,
          correlatore: riga.correlatore ? nomeProprio(riga.correlatore).slice(0, 200) : undefined,
          visibile: true,
          wpId: riga.wpId,
          driveOriginale: true,
        },
        overrideAccess: true,
        context: { [SENZA_REGISTRO]: true },
      })
      // Dati del file scritti a parte: il PDF è già su Drive, non c'è nulla da caricare
      await payload.db.updateOne({
        collection: 'tesi',
        id: doc.id,
        data: {
          filename: await nomeFileLibero(payload, pdf.name),
          mimeType: 'application/pdf',
          filesize: pdf.size ? Number(pdf.size) : null,
          [CAMPO_DRIVE]: pdf.id,
        },
      })
      esito.importate++
    } catch (e) {
      esito.scartate.push(`${descrivi(riga)} (${(e as Error).message})`)
    }
  }

  await registraOperazione(payload, utente, {
    collezione: OPERAZIONI.tesiWp.slug,
    sezione: OPERAZIONI.tesiWp.sezione,
    titolo: 'Importazione delle tesi dal sito WordPress',
    azione: 'concluso',
    dettagli: `${conta(esito.importate, 'tesi importata', 'tesi importate')}, ${esito.giaPresenti} già presenti, ${esito.senzaPdf.length} senza PDF, ${conta(esito.scartate.length, 'scartata', 'scartate')}, ${conta(esito.pdfNonAbbinati.length, 'PDF non abbinato', 'PDF non abbinati')}`,
  })
  return esito
}
