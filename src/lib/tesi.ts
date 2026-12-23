/**
 * Archivio tesi riservato (/studente/tesi/archivio): filtri dall'URL e letture dal database.
 * Ogni lettura passa l'utente collegato con overrideAccess: false, così valgono sempre le
 * regole di src/access/tesi.ts (senza account: nessuna tesi).
 */
import type { Payload, Where } from 'payload'

import { LIVELLI, type Livello } from '@/access/corsi'
import { SESSIONI_TESI } from '@/collections/Tesi'
import type { User } from '@/payload-types'

import { PERCORSI } from './percorsi'

export const TESI_PER_PAGINA = 20

export type FiltriTesi = {
  q?: string
  scuola?: string
  livello?: Livello
  /** Anno accademico come nell'URL: 2025-2026 */
  anno?: string
  sessione?: SessioneTesi
  pagina: number
}

export type SessioneTesi = (typeof SESSIONI_TESI)[number]['value']
const SESSIONI = SESSIONI_TESI.map((s) => s.value) as readonly string[]

const primo = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Legge i filtri dall'URL scartando i valori non validi. */
export function parseFiltriTesi(params: Record<string, string | string[] | undefined>): FiltriTesi {
  const q = primo(params.q)?.trim().slice(0, 80)
  const scuola = primo(params.scuola)?.trim()
  const livello = primo(params.livello)
  const anno = primo(params.anno)?.trim()
  const sessione = primo(params.sessione)
  const pagina = Number.parseInt(primo(params.pagina) ?? '1', 10)
  return {
    q: q || undefined,
    scuola: scuola && /^[a-z0-9-]{1,80}$/.test(scuola) ? scuola : undefined,
    livello: LIVELLI.includes(livello as Livello) ? (livello as Livello) : undefined,
    anno: anno && /^\d{4}-\d{4}$/.test(anno) ? anno : undefined,
    sessione: sessione && SESSIONI.includes(sessione) ? (sessione as SessioneTesi) : undefined,
    pagina: Number.isFinite(pagina) && pagina > 0 ? Math.min(pagina, 500) : 1,
  }
}

export function hrefArchivio(filtri: Partial<FiltriTesi>): string {
  const p = new URLSearchParams()
  if (filtri.q) p.set('q', filtri.q)
  if (filtri.scuola) p.set('scuola', filtri.scuola)
  if (filtri.livello) p.set('livello', filtri.livello)
  if (filtri.anno) p.set('anno', filtri.anno)
  if (filtri.sessione) p.set('sessione', filtri.sessione)
  if (filtri.pagina && filtri.pagina > 1) p.set('pagina', String(filtri.pagina))
  const s = p.toString()
  return `${PERCORSI.archivioTesi}${s ? `?${s}` : ''}`
}

/** Condizione di ricerca: ogni parola in almeno uno dei campi testuali. */
function condizioneTesto(q: string): Where[] {
  return q
    .split(/\s+/)
    .filter((p) => p.length > 1)
    .slice(0, 6)
    .map((parola): Where => ({
      or: [
        { titolo: { like: parola } },
        { autore: { like: parola } },
        { relatore: { like: parola } },
        { correlatore: { like: parola } },
        { paroleChiave: { like: parola } },
        { sottotitolo: { like: parola } },
      ] satisfies Where[],
    }))
}

export async function trovaTesi(
  payload: Payload,
  user: User,
  filtri: FiltriTesi,
  scuole: { id: number; slug?: string | null }[],
) {
  const and: Where[] = []
  if (filtri.q) and.push(...condizioneTesto(filtri.q))
  if (filtri.scuola) {
    // Scuola sconosciuta: nessun risultato invece di ignorare il filtro
    and.push({ scuola: { equals: scuole.find((s) => s.slug === filtri.scuola)?.id ?? -1 } })
  }
  if (filtri.livello) and.push({ livello: { equals: filtri.livello } })
  if (filtri.anno) and.push({ annoAccademico: { equals: filtri.anno.replace('-', '/') } })
  if (filtri.sessione) and.push({ sessione: { equals: filtri.sessione } })
  return payload.find({
    collection: 'tesi',
    where: and.length ? { and } : undefined,
    sort: ['-annoAccademico', 'autore'],
    limit: TESI_PER_PAGINA,
    page: filtri.pagina,
    depth: 1,
    user,
    overrideAccess: false,
    select: {
      titolo: true,
      sottotitolo: true,
      slug: true,
      autore: true,
      scuola: true,
      livello: true,
      annoAccademico: true,
      sessione: true,
      relatore: true,
      filename: true,
    },
  })
}

/** Anni accademici presenti nell'archivio (per il filtro), dal più recente. */
export async function anniArchivio(payload: Payload, user: User): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'tesi',
    pagination: false,
    depth: 0,
    user,
    overrideAccess: false,
    select: { annoAccademico: true },
  })
  return [...new Set(docs.map((d) => d.annoAccademico).filter(Boolean))].sort().reverse()
}

export async function trovaUnaTesi(payload: Payload, user: User, slug: string) {
  const { docs } = await payload.find({
    collection: 'tesi',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    user,
    overrideAccess: false,
  })
  return docs[0] ?? null
}
