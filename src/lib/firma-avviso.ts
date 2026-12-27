import { hasRole, type Role } from '@/access/roles'
import type { Avviso, Docente } from '@/payload-types'

import { percorsoDocente } from './percorsi'

/**
 * Firma degli avvisi (Fede, 27/12/2026): chi scrive l'avviso, in vista sul sito. È automatica,
 * da autore e ruolo. Un docente con
 * titolo, nome e link al profilo; per tutti gli altri il nome dell'ufficio, mai della persona.
 * È distinta da `autore`, che è l'account del pannello e serve ai permessi.
 */
export const FIRME = [
  'docente',
  'direzione',
  'vicedirezione',
  'segreteria',
  'uffici',
  'erasmus',
  'biblioteca',
  'redazione',
  'consulta',
] as const
export type Firma = (typeof FIRME)[number]

export const FIRMA_LABELS: Record<Firma, string> = {
  docente: 'Docente',
  direzione: 'Direzione',
  vicedirezione: 'Vicedirezione',
  segreteria: 'Segreteria didattica',
  uffici: 'Ufficio amministrativo',
  erasmus: 'Ufficio Erasmus',
  biblioteca: 'Biblioteca',
  redazione: 'Redazione',
  consulta: 'Consulta degli Studenti',
}

export const TITOLI_DOCENTE = { prof: 'Prof.', profssa: 'Prof.ssa' } as const

/** Ruolo di chi scrive → ufficio che firma. L'admin non è un ufficio: il suo avviso resta senza. */
const UFFICIO_PER_RUOLO: [Role, Firma][] = [
  ['vicedirezione', 'vicedirezione'],
  ['segreteria', 'segreteria'],
  ['erasmus', 'erasmus'],
  ['amministrativo', 'uffici'],
  ['biblioteca', 'biblioteca'],
  ['redazione', 'redazione'],
  ['consulta', 'consulta'],
]

type MaybeUser = Parameters<typeof hasRole>[0]

/** Uffici di cui l'utente fa parte: con più ruoli firma il primo, ma lavora sugli avvisi di tutti. */
export const uffici = (user: MaybeUser): Firma[] =>
  UFFICIO_PER_RUOLO.filter(([ruolo]) => hasRole(user, ruolo)).map(([, firma]) => firma)

export const firmaUfficio = (user: MaybeUser): Firma | null => uffici(user)[0] ?? null

export type FirmaMostrata = { nome: string; href?: string; persona: boolean }

type DocenteFirma = Pick<Docente, 'nomeCompleto' | 'titolo' | 'slug'>

/** Campi del docente che servono alla firma, per `populate` nelle query degli avvisi. */
export const CAMPI_DOCENTE_FIRMA = { nomeCompleto: true, titolo: true, slug: true } as const

/** Firma da mostrare sul sito; null se manca o se il profilo del docente non c'è più. */
export function firmaAvviso(a: Pick<Avviso, 'firma' | 'firmaDocente'>): FirmaMostrata | null {
  if (!a.firma) return null
  if (a.firma !== 'docente') return { nome: FIRMA_LABELS[a.firma], persona: false }
  const d = a.firmaDocente as DocenteFirma | number | null | undefined
  if (!d || typeof d !== 'object' || !d.nomeCompleto) return null
  return {
    nome: [d.titolo ? TITOLI_DOCENTE[d.titolo] : '', d.nomeCompleto].filter(Boolean).join(' '),
    href: d.slug ? percorsoDocente(d.slug) : undefined,
    persona: true,
  }
}
