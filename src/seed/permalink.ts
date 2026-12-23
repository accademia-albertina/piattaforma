/**
 * Indirizzi uniformati per sezione (Fede 2026-12-22): i link già salvati nel database che
 * puntano ai vecchi indirizzi (/corsi/…, /scuole/…, /prenotazioni-segreteria…) passano ai
 * nuovi (/didattica/corsi/…). I redirect permanenti funzionano comunque, ma così menu,
 * pulsanti e testi portano subito alla pagina giusta e il menu evidenzia la sezione.
 *
 * Tocca solo i link (campi `url`/`href`, link di Lexical, href nei testi HTML), non il testo
 * visibile. Non segna i contenuti come modificati nel pannello e non scrive nel registro.
 * Si può rilanciare: se non c’è nulla da fare, esce.
 */
import type { CollectionSlug, GlobalSlug, Payload } from 'payload'

import { isTourEsterno, PERCORSI, percorsoAggiornato } from '@/lib/percorsi'
import { SENZA_REGISTRO } from '@/lib/registro/costanti'

const CAMPI_LINK = new Set(['url', 'href'])
const RE_HREF = /(href=["'])(\/[^"']*)(["'])/g

/** Restituisce il valore con i link aggiornati e quanti ne ha cambiati. Funzione pura. */
export function aggiornaLink(valore: unknown): { valore: unknown; cambiati: number } {
  let cambiati = 0
  const visita = (v: unknown, chiave?: string): unknown => {
    if (typeof v === 'string') {
      if (chiave && CAMPI_LINK.has(chiave)) {
        const nuovo = percorsoAggiornato(v)
        if (nuovo) {
          cambiati++
          return nuovo
        }
        return v
      }
      // HTML salvato come testo (blocchi importati, piani di studio)
      if (v.includes('href=')) {
        return v.replace(RE_HREF, (tutto, a: string, url: string, b: string) => {
          const nuovo = percorsoAggiornato(url)
          if (!nuovo) return tutto
          cambiati++
          return `${a}${nuovo}${b}`
        })
      }
      return v
    }
    if (Array.isArray(v)) return v.map((x) => visita(x))
    if (v && typeof v === 'object') {
      // Il tour ora è una pagina del sito: il link diventa interno, non più in una nuova scheda
      const l = v as { tipo?: unknown; url?: unknown }
      if (l.tipo === 'esterno' && typeof l.url === 'string' && isTourEsterno(l.url)) {
        cambiati++
        return { ...v, tipo: 'percorso', url: PERCORSI.virtualTour }
      }
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, visita(x, k)]))
    }
    return v
  }
  const nuovo = visita(valore)
  return { valore: nuovo, cambiati }
}

const CONTESTO = { importazione: true, [SENZA_REGISTRO]: true }
const ESCLUSI = new Set(['id', 'createdAt', 'updatedAt', '_status', 'slug'])

/** Solo i campi cambiati, per non riscrivere tutto il documento. */
function differenze(prima: Record<string, unknown>) {
  const data: Record<string, unknown> = {}
  let cambiati = 0
  for (const [k, v] of Object.entries(prima)) {
    if (ESCLUSI.has(k)) continue
    const r = aggiornaLink(v)
    if (r.cambiati) {
      data[k] = r.valore
      cambiati += r.cambiati
    }
  }
  return { data, cambiati }
}

const COLLEZIONI: { slug: CollectionSlug; bozze: boolean }[] = [
  { slug: 'pagine', bozze: true },
  { slug: 'avvisi', bozze: true },
  { slug: 'corsi', bozze: true },
  { slug: 'calendari', bozze: true },
  { slug: 'scuole', bozze: false },
  { slug: 'docenti', bozze: false },
  { slug: 'dottorandi', bozze: false },
  { slug: 'pubblicazioni', bozze: false },
]
const GLOBALI: GlobalSlug[] = ['navigazione', 'home']

export async function aggiornaPermalink(payload: Payload) {
  let totale = 0
  for (const slug of GLOBALI) {
    const g = (await payload.findGlobal({
      slug,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
    const { data, cambiati } = differenze(g)
    if (!cambiati) continue
    await payload.updateGlobal({ slug, data, depth: 0, overrideAccess: true, context: CONTESTO })
    totale += cambiati
  }
  for (const { slug, bozze } of COLLEZIONI) {
    const { docs } = await payload.find({
      collection: slug,
      pagination: false,
      depth: 0,
      draft: bozze,
      overrideAccess: true,
    })
    for (const doc of docs as unknown as Record<string, unknown>[]) {
      const { data, cambiati } = differenze(doc)
      if (!cambiati) continue
      await payload.update({
        collection: slug,
        id: doc.id as number,
        data,
        depth: 0,
        overrideAccess: true,
        draft: bozze && doc._status === 'draft',
        context: CONTESTO,
      })
      totale += cambiati
    }
  }
  if (totale) payload.logger.info(`Indirizzi per sezione: ${totale} link aggiornati.`)
}
