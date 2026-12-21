/**
 * Corsi allineati all'offerta formativa della vicedirezione (Excel di Gerardo del 12/09/2026,
 * fonte di riferimento per Fede dal 2026-12-21): titoli ufficiali, livelli, scuole, codici e
 * piani di studio; i corsi dell'anno fuori offerta tornano in bozza e i docenti senza
 * insegnamenti non risultano più in servizio.
 *
 * Si applica una volta per anno accademico: se un corso dell'anno ha già i piani di studio non
 * cambia niente, così le modifiche fatte poi nel pannello restano.
 * Nuovo anno: rigenerare il JSON con scripts/offerta-formativa/estrai-offerta.py e cambiare ANNO.
 */
import type { Payload } from 'payload'

import {
  pianoAllineamento,
  type CorsoEsistente,
  type Livello,
  type RigaOfferta,
} from '@/lib/offerta-formativa'

import righe from './offerta-2026-2027.json'

export const ANNO = '2026/2027'

const CONTESTO = { importazione: true, disableRevalidate: true }

export async function allineaOffertaFormativa(payload: Payload) {
  const gia = await payload.count({
    collection: 'corsi',
    where: { and: [{ annoAccademico: { equals: ANNO } }, { 'piani.scuola': { exists: true } }] },
    overrideAccess: true,
  })
  if (gia.totalDocs > 0) return

  const [corsi, docenti, scuole] = await Promise.all([
    payload.find({
      collection: 'corsi',
      where: { annoAccademico: { equals: ANNO } },
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: { titolo: true, docenti: true, livelli: true, _status: true },
    }),
    payload.find({
      collection: 'docenti',
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: { nome: true, cognome: true, nomeCompleto: true, attivo: true },
    }),
    payload.find({
      collection: 'scuole',
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: { slug: true },
    }),
  ])
  if (!corsi.docs.length || !scuole.docs.length) return

  const piano = pianoAllineamento(
    righe as RigaOfferta[],
    corsi.docs.map((c): CorsoEsistente => ({
      id: c.id,
      titolo: c.titolo,
      docenti: (c.docenti ?? []).map((d) => (typeof d === 'object' ? d.id : d)),
      livelli: (c.livelli ?? []) as Livello[],
      _status: c._status,
    })),
    docenti.docs,
    scuole.docs,
  )

  const comune = { depth: 0, overrideAccess: true, context: CONTESTO } as const
  const errori: string[] = []
  const prova = async (cosa: string, fn: () => Promise<unknown>) => {
    try {
      await fn()
    } catch (e) {
      errori.push(`${cosa}: ${(e as Error).message}`)
    }
  }

  for (const { id, dati } of piano.aggiorna) {
    await prova(`corso ${id}`, () =>
      payload.update({
        ...comune,
        collection: 'corsi',
        id,
        data: {
          _status: 'published',
          titolo: dati.titolo,
          docenti: dati.docenti,
          livelli: dati.livelli,
          scuole: dati.scuole,
          piani: dati.piani,
          ...(dati.settore ? { settore: dati.settore } : {}),
          ...(dati.crediti ? { crediti: dati.crediti } : {}),
        },
      }),
    )
  }
  for (const dati of piano.crea) {
    await prova(`nuovo corso ${dati.titolo}`, () =>
      payload.create({
        ...comune,
        collection: 'corsi',
        draft: false,
        data: {
          _status: 'published',
          annoAccademico: ANNO,
          titolo: dati.titolo,
          docenti: dati.docenti,
          livelli: dati.livelli,
          scuole: dati.scuole,
          piani: dati.piani,
          settore: dati.settore,
          crediti: dati.crediti,
        },
      }),
    )
  }
  for (const { id, titolo } of piano.bozza) {
    await prova(`bozza ${titolo}`, () =>
      payload.update({ ...comune, collection: 'corsi', id, data: { _status: 'draft' } }),
    )
  }
  for (const [elenco, attivo] of [
    [piano.docentiInattivi, false],
    [piano.docentiRiattivati, true],
  ] as const) {
    for (const d of elenco) {
      await prova(`docente ${d.nome}`, () =>
        payload.update({ ...comune, collection: 'docenti', id: d.id, data: { attivo } }),
      )
    }
  }

  payload.logger.info(
    `Offerta formativa ${ANNO}: ${piano.aggiorna.length} corsi aggiornati, ${piano.crea.length} creati, ` +
      `${piano.bozza.length} in bozza; docenti non in servizio: ${piano.docentiInattivi.length}; ` +
      `righe senza docente: ${piano.senzaDocente.length}; cognomi non trovati: ${piano.nomiNonTrovati.join(', ') || 'nessuno'}.`,
  )
  for (const e of errori) payload.logger.error(`Offerta formativa: ${e}`)
}
