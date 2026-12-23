import type { MetadataRoute } from 'next'
import type { CollectionSlug, Where } from 'payload'

import { SEZIONI_ALBO } from './albo'
import { payloadClient } from './payload'
import {
  PERCORSI,
  REINDIRIZZATI,
  percorsoAggiornato,
  percorsoAvviso,
  percorsoCalendario,
  percorsoCorso,
  percorsoDocente,
  percorsoScuola,
} from './percorsi'
import { urlAssoluto } from './seo'

/** Pagine con un percorso proprio nel codice (le altre vengono dalla collezione Pagine). */
const FISSE: string[] = [
  '/',
  PERCORSI.scuole,
  PERCORSI.corsi,
  PERCORSI.docenti,
  PERCORSI.calendari,
  PERCORSI.esami,
  PERCORSI.prenotaSegreteria,
  PERCORSI.domande,
  PERCORSI.avvisi,
  PERCORSI.albo,
  ...SEZIONI_ALBO.map((s) => `${PERCORSI.albo}/${s}`),
  PERCORSI.trasparenza,
  PERCORSI.dottorandi,
  PERCORSI.albertinaPress,
  PERCORSI.virtualTour,
  PERCORSI.crediti,
  PERCORSI.presentazione,
  '/design-system',
]

type Schede = {
  collection: CollectionSlug
  campo: 'slug' | 'percorso'
  indirizzo: (valore: string) => string
  where?: Where
}

const ATTIVI: Where = { attivo: { equals: true } }

const SCHEDE: Schede[] = [
  { collection: 'pagine', campo: 'percorso', indirizzo: (p) => `/${p}` },
  { collection: 'scuole', campo: 'slug', indirizzo: percorsoScuola },
  { collection: 'corsi', campo: 'slug', indirizzo: percorsoCorso },
  // Docenti e dottorandi non più attivi: la scheda resta raggiungibile, ma non si propone a Google
  { collection: 'docenti', campo: 'slug', indirizzo: percorsoDocente, where: ATTIVI },
  {
    collection: 'dottorandi',
    campo: 'slug',
    indirizzo: (s) => `${PERCORSI.dottorandi}/${s}`,
    where: ATTIVI,
  },
  { collection: 'calendari', campo: 'slug', indirizzo: percorsoCalendario },
  {
    collection: 'pubblicazioni',
    campo: 'slug',
    indirizzo: (s) => `${PERCORSI.albertinaPress}/${s}`,
  },
  { collection: 'trasparenza', campo: 'slug', indirizzo: (s) => `${PERCORSI.trasparenza}/${s}` },
  { collection: 'avvisi', campo: 'slug', indirizzo: percorsoAvviso },
]

const reindirizzato = (percorso: string) =>
  REINDIRIZZATI.has(percorso) || percorsoAggiornato(percorso) !== null

/**
 * Tutte le pagine pubbliche con la data dell'ultima modifica. Si legge con i permessi di un
 * visitatore: bozze e archivio tesi restano fuori. Una collezione alla
 * volta e con due soli campi, per non pesare sul server.
 */
export async function vociSitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await payloadClient()
  const voci = new Map<string, MetadataRoute.Sitemap[number]>(
    FISSE.map((p) => [p, { url: urlAssoluto(p) }]),
  )
  for (const { collection, campo, indirizzo, where } of SCHEDE) {
    const { docs } = await payload.find({
      collection,
      where,
      select: { [campo]: true, updatedAt: true },
      depth: 0,
      pagination: false,
      overrideAccess: false,
    } as Parameters<typeof payload.find>[0])
    for (const doc of docs as unknown as Record<string, string | null | undefined>[]) {
      const valore = doc[campo]
      if (!valore) continue
      const percorso = indirizzo(valore)
      if (reindirizzato(percorso)) continue
      voci.set(percorso, {
        url: urlAssoluto(percorso),
        ...(doc.updatedAt ? { lastModified: doc.updatedAt } : {}),
      })
    }
  }
  return [...voci.values()]
}
