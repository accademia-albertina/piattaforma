/**
 * Programmi dei corsi riallineati al sito WordPress attuale (richiesta di Fede, 2026-12-22).
 *
 * La prima importazione (ottobre 2026, corsi-demo.json) teneva solo il testo fino al primo tag
 * HTML: molti programmi erano troncati. programmi-wp.json.gz (scripts/wp/converti-programmi.ts)
 * ha descrizione, bibliografia, altre informazioni, esoneri e revisioni completi, estratti dal WP
 * di produzione il 22/12/2026.
 *
 * Un campo si aggiorna solo se è ancora quello dell'importazione di ottobre (o vuoto): ciò che un
 * docente ha cambiato nel pannello resta. Si salta il corso se il docente non è più lo stesso del
 * WP. A ogni avvio i corsi già allineati non cambiano.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import type { Payload } from 'payload'

import { stessoTesto } from '@/lib/programmi-wp'
import type { Corso } from '@/payload-types'

import originali from './corsi-demo.json'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const CONTESTO = { importazione: true, disableRevalidate: true }

export type ProgrammaWp = {
  corso: number
  wpId: number
  docente: string
  wpModificato: string
  descrizione: Corso['descrizione']
  bibliografia: Corso['bibliografia']
  altreInformazioni: Corso['altreInformazioni']
  esoneri: boolean | null
  revisioni: boolean | null
}

type Originale = (typeof originali.corsi)[number]

const CAMPI_TESTO = [
  ['descrizione', 'descrizione'],
  ['bibliografia', 'bibliografia'],
  ['altreInformazioni', 'altre'],
] as const
const CAMPI_SI_NO = ['esoneri', 'revisioni'] as const

export const programmiWp = (): ProgrammaWp[] =>
  JSON.parse(gunzipSync(readFileSync(path.join(dirname, 'programmi-wp.json.gz'))).toString('utf8'))

/** Campi da aggiornare in un corso: vuoto se è già allineato o se è stato cambiato nel pannello. */
export function modificheProgramma(
  corso: Pick<Corso, 'descrizione' | 'bibliografia' | 'altreInformazioni' | 'esoneri' | 'revisioni'>,
  wp: ProgrammaWp,
  originale: Pick<Originale, 'descrizione' | 'bibliografia' | 'altre' | 'esoneri' | 'revisioni'>,
): Partial<Corso> {
  const dati: Record<string, unknown> = {}
  for (const [campo, campoOriginale] of CAMPI_TESTO) {
    const attuale = corso[campo]
    const nuovo = wp[campo]
    if (stessoTesto(attuale, nuovo)) continue
    if (attuale && !stessoTesto(attuale, originale[campoOriginale])) continue
    dati[campo] = nuovo ?? null
  }
  for (const campo of CAMPI_SI_NO) {
    const attuale = corso[campo] ?? null
    const nuovo = wp[campo]
    if (nuovo === null || attuale === nuovo) continue
    if (attuale !== null && attuale !== (originale[campo] ?? null)) continue
    dati[campo] = nuovo
  }
  return dati as Partial<Corso>
}

type Opzioni = {
  programmi?: ProgrammaWp[]
  /** Valori dell'importazione di ottobre: i corsi della prima importazione hanno id 1…267. */
  originale?: (corso: number) => Parameters<typeof modificheProgramma>[2] | undefined
}

export async function allineaProgrammiWp(payload: Payload, o: Opzioni = {}) {
  const programmi = o.programmi ?? programmiWp()
  const daOriginale = o.originale ?? ((id: number) => originali.corsi[id - 1])
  const { docs } = await payload.find({
    collection: 'corsi',
    where: { id: { in: programmi.map((p) => p.corso) } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
    draft: true,
    select: {
      titolo: true,
      docenti: true,
      descrizione: true,
      bibliografia: true,
      altreInformazioni: true,
      esoneri: true,
      revisioni: true,
      _status: true,
    },
  })
  const corsi = new Map(docs.map((c) => [c.id, c]))

  let aggiornati = 0
  const saltati: string[] = []
  for (const wp of programmi) {
    const corso = corsi.get(wp.corso)
    const originale = daOriginale(wp.corso)
    if (!corso || !originale) continue
    const email = (corso.docenti ?? []).map((d) =>
      typeof d === 'object' ? (d.email ?? '').toLowerCase() : '',
    )
    if (!email.includes(wp.docente)) {
      saltati.push(`${corso.titolo} (#${corso.id}): docente diverso dal WP`)
      continue
    }
    const dati = modificheProgramma(corso, wp, originale)
    if (!Object.keys(dati).length) continue
    try {
      await payload.update({
        collection: 'corsi',
        id: corso.id,
        data: { ...dati, _status: corso._status ?? 'published' },
        depth: 0,
        overrideAccess: true,
        context: CONTESTO,
      })
      aggiornati++
    } catch (e) {
      saltati.push(`${corso.titolo} (#${corso.id}): ${(e as Error).message}`)
    }
  }
  if (aggiornati || saltati.length)
    payload.logger.info(
      `Programmi dal WP: ${aggiornati} corsi aggiornati` +
        (saltati.length ? `; saltati: ${saltati.join('; ')}` : ''),
    )
}
