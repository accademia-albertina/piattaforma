/**
 * Accessibilità (2026-12-22): crea la pagina “Dichiarazione di accessibilità” (il link nel footer
 * portava a una pagina inesistente) e riscrive “Segnalazioni di accessibilità”, importata da
 * WordPress, che rimandava a un “modulo sottostante” rimasto sul vecchio sito. Si applica una
 * volta: se la pagina esiste già con il testo nuovo non cambia niente, così le modifiche fatte
 * poi nel pannello restano. La sincronizzazione con WordPress non la riconverte (PAGINE_DA_SEED).
 */
import type { Payload } from 'payload'

import { PERCORSI } from '@/lib/percorsi'
import { blocchiPagina } from '@/lib/wp-import/contenuti/pagine'

import { DICHIARAZIONE, PERCORSO_DICHIARAZIONE, PERCORSO_SEGNALAZIONI, SEGNALAZIONI } from './testo'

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

export async function aggiornaAccessibilita(payload: Payload) {
  if (!(await pagina(payload, PERCORSO_DICHIARAZIONE))) {
    await payload.create({
      collection: 'pagine',
      data: {
        titolo: DICHIARAZIONE.titolo,
        slug: PERCORSO_DICHIARAZIONE,
        sommario: DICHIARAZIONE.sommario,
        blocchi: await blocchiPagina([{ tipo: 'testo', html: DICHIARAZIONE.html }], payload.config),
        _status: 'published',
      },
      depth: 0,
      overrideAccess: true,
      context: CONTESTO,
    })
    payload.logger.info('Pagina “Dichiarazione di accessibilità” creata.')
  }

  const segnalazioni = await pagina(payload, PERCORSO_SEGNALAZIONI)
  if (
    segnalazioni &&
    !JSON.stringify(segnalazioni.blocchi ?? []).includes(PERCORSI.segnalaProblema)
  ) {
    await payload.update({
      collection: 'pagine',
      id: segnalazioni.id,
      data: {
        titolo: SEGNALAZIONI.titolo,
        sommario: SEGNALAZIONI.sommario,
        blocchi: await blocchiPagina([{ tipo: 'testo', html: SEGNALAZIONI.html }], payload.config),
        _status: 'published',
      },
      depth: 0,
      overrideAccess: true,
      context: CONTESTO,
    })
    payload.logger.info(
      'Pagina “Segnalazioni di accessibilità” collegata al modulo di segnalazione.',
    )
  }
}
