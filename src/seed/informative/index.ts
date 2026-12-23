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
  EMAIL_PRIVACY,
  NOTE_LEGALI,
  PRIVACY,
} from './testo'

export const PERCORSO_PRIVACY = 'privacy-policy'
export const PERCORSO_COOKIE = 'cookie-policy'
export const PERCORSO_NOTE_LEGALI = 'termini-e-condizioni'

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
    // Correzione una tantum: l’archivio tesi non è più aperto a tutti gli account (2026-12-22)
    const json = JSON.stringify(privacy.blocchi ?? [])
    if (json.includes(ARCHIVIO_TESI_VECCHIO)) {
      await payload.update({
        collection: 'pagine',
        id: privacy.id,
        data: {
          blocchi: JSON.parse(json.split(ARCHIVIO_TESI_VECCHIO).join(ARCHIVIO_TESI)),
          _status: 'published',
        },
        depth: 0,
        overrideAccess: true,
        context: CONTESTO,
      })
      payload.logger.info('Informativa privacy: corretto il paragrafo sull’archivio delle tesi.')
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
