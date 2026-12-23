/**
 * Informativa privacy, Cookie policy e Note legali riscritte per la nuova piattaforma (2026-12-22): le
 * pagine importate da WordPress descrivevano servizi che il sito nuovo non ha (curriculum,
 * geolocalizzazione, profili pubblici). Si applica una volta: se la pagina ha già il testo
 * nuovo (o, per la Cookie policy, la tabella dei cookie) non cambia niente, così le modifiche
 * fatte poi nel pannello restano. La sincronizzazione con WordPress non le riconverte
 * (PAGINE_DA_SEED in src/lib/wp-import/contenuti/sincronizza-contenuti.ts).
 */
import type { Payload } from 'payload'

import { blocchiPagina } from '@/lib/wp-import/contenuti/pagine'
import type { Pagina } from '@/payload-types'

import {
  ARCHIVIO_TESI,
  ARCHIVIO_TESI_VECCHIO,
  COOKIE,
  DATA_INFORMATIVE,
  DATA_PRIVACY,
  DURATA_ACCOUNT,
  DURATA_ACCOUNT_VECCHIA,
  EMAIL_PRIVACY,
  NOTE_LEGALI,
  PRIVACY,
} from './testo'

export const PERCORSO_PRIVACY = 'privacy-policy'
export const PERCORSO_COOKIE = 'cookie-policy'
export const PERCORSO_NOTE_LEGALI = 'termini-e-condizioni'

/**
 * Frasi della privacy già pubblicata da aggiornare una volta sola: chi può vedere l’archivio tesi
 * (2026-12-22) e la durata degli account studente (2026-12-23). Se qualcuno le ha riscritte nel
 * pannello non si toccano.
 */
const CORREZIONI_PRIVACY = [
  [ARCHIVIO_TESI_VECCHIO, ARCHIVIO_TESI],
  [DURATA_ACCOUNT_VECCHIA, DURATA_ACCOUNT],
] as const

const CONTESTO = { importazione: true, disableRevalidate: true }

async function pagina(payload: Payload, percorso: string) {
  const { docs } = await payload.find({
    collection: 'pagine',
    where: { percorso: { equals: percorso } },
    depth: 0,
    limit: 1,
    draft: true,
    overrideAccess: true,
  })
  return docs[0]
}

export async function aggiornaInformative(payload: Payload) {
  const privacy = await pagina(payload, PERCORSO_PRIVACY)
  if (privacy && !JSON.stringify(privacy.blocchi ?? []).includes(EMAIL_PRIVACY)) {
    await payload.update({
      collection: 'pagine',
      id: privacy.id,
      data: {
        titolo: PRIVACY.titolo,
        sommario: PRIVACY.sommario,
        blocchi: await blocchiPagina([{ tipo: 'testo', html: PRIVACY.html }], payload.config),
        _status: 'published',
      },
      depth: 0,
      overrideAccess: true,
      context: CONTESTO,
    })
    payload.logger.info('Informativa privacy aggiornata per la nuova piattaforma.')
  } else if (privacy) {
    const json = JSON.stringify(privacy.blocchi ?? [])
    const daCorreggere = CORREZIONI_PRIVACY.filter(([vecchio]) => json.includes(vecchio))
    if (daCorreggere.length) {
      const nuovo = daCorreggere.reduce(
        (testo, [vecchio, corretto]) => testo.split(vecchio).join(corretto),
        json.split(`aggiornamento: ${DATA_INFORMATIVE}`).join(`aggiornamento: ${DATA_PRIVACY}`),
      )
      await payload.update({
        collection: 'pagine',
        id: privacy.id,
        data: {
          blocchi: JSON.parse(nuovo),
          _status: 'published',
        },
        depth: 0,
        overrideAccess: true,
        context: CONTESTO,
      })
      payload.logger.info(
        'Informativa privacy: aggiornati archivio delle tesi o durata degli account.',
      )
    }
  }

  const cookie = await pagina(payload, PERCORSO_COOKIE)
  if (cookie && !(cookie.blocchi ?? []).some((b) => b.blockType === 'tabellaCookie')) {
    const blocchi: Pagina['blocchi'] = [
      ...(await blocchiPagina([{ tipo: 'testo', html: COOKIE.primaDellaTabella }], payload.config)),
      { blockType: 'tabellaCookie', titolo: 'Cookie e servizi usati dal sito' },
      ...(await blocchiPagina([{ tipo: 'testo', html: COOKIE.dopoLaTabella }], payload.config)),
    ]
    await payload.update({
      collection: 'pagine',
      id: cookie.id,
      data: { titolo: COOKIE.titolo, sommario: COOKIE.sommario, blocchi, _status: 'published' },
      depth: 0,
      overrideAccess: true,
      context: CONTESTO,
    })
    payload.logger.info('Cookie policy aggiornata per la nuova piattaforma.')
  }

  const note = await pagina(payload, PERCORSO_NOTE_LEGALI)
  if (note && !JSON.stringify(note.blocchi ?? []).includes(NOTE_LEGALI.marcatore)) {
    await payload.update({
      collection: 'pagine',
      id: note.id,
      data: {
        titolo: NOTE_LEGALI.titolo,
        sommario: NOTE_LEGALI.sommario,
        blocchi: await blocchiPagina([{ tipo: 'testo', html: NOTE_LEGALI.html }], payload.config),
        _status: 'published',
      },
      depth: 0,
      overrideAccess: true,
      context: CONTESTO,
    })
    payload.logger.info('Note legali aggiornate per la nuova piattaforma.')
  }
}
