/**
 * Cosa vede ogni ruolo nel pannello (menu laterale e dashboard).
 * Regola: si vede solo ciò che si può modificare. Tabella approvata da Fede il 2026-11-06
 * (documento "Pannello: cosa vede ogni ruolo"). L'admin vede sempre tutto.
 */
import type { Where } from 'payload'

import { UFFICI_PAGINE } from './pagine'
import { supervisoreTesi } from './tesi'
import { hasRole, isAdmin, type Role } from './roles'

type MaybeUser =
  ({ roles?: (Role | string)[] | null; id?: number | string } & object) | null | undefined

export const SEZIONI_PANNELLO = [
  'pagine',
  'avvisi',
  'domande',
  'pubblicazioni',
  'opere',
  'mostre',
  'orari-pinacoteca',
  'media',
  'corsi',
  'docenti',
  'dottorandi',
  'tesi',
  'archivio-tesi',
  'calendari',
  'finestre-iscrizione',
  'iscrizioni-corsi',
  'appelli',
  'iscrizioni-esami',
  'profili-studio',
  'regole-iscrizioni',
  'prenotazioni-segreteria',
  'sportello-segreteria',
  'scuole',
  'albo',
  'trasparenza',
  'users',
  'account-studenti',
  'registro-attivita',
  'integrazioni',
  'navigazione',
  'home',
  'email-inviate',
  'segnalazioni',
  'moduli-contatto',
  'changelog',
] as const
export type SezionePannello = (typeof SEZIONI_PANNELLO)[number]

const UFFICI: Role[] = ['segreteria', 'amministrativo', 'erasmus', 'biblioteca']

/** Ruoli (oltre all'admin) che vedono ogni sezione. */
export const VISIBILITA: Record<SezionePannello, Role[]> = {
  pagine: ['vicedirezione', 'redazione', ...UFFICI, 'consulta'],
  avvisi: ['vicedirezione', 'redazione', ...UFFICI, 'consulta', 'docente'],
  domande: ['vicedirezione', 'redazione', 'segreteria'],
  pubblicazioni: ['redazione', 'biblioteca'],
  // Sito della Pinacoteca (2026-12-23): chi ha il ruolo Pinacoteca vede solo queste e i suoi file
  opere: ['redazione', 'pinacoteca'],
  mostre: ['redazione', 'pinacoteca'],
  'orari-pinacoteca': ['redazione', 'pinacoteca'],
  media: ['vicedirezione', 'redazione', ...UFFICI, 'pinacoteca', 'consulta', 'docente'],
  corsi: ['vicedirezione', 'docente'],
  docenti: ['vicedirezione', 'docente'],
  // Il dottorando vede solo il proprio profilo (Fede, 2026-12-28); la foto la carica da lì
  dottorandi: ['vicedirezione', 'dottorando'],
  // Archivio tesi (2026-12-22): solo i supervisori, a prescindere dal ruolo (vedi vedeSezione)
  tesi: [],
  'archivio-tesi': [],
  calendari: ['vicedirezione', 'segreteria'],
  'finestre-iscrizione': ['vicedirezione', 'segreteria'],
  'iscrizioni-corsi': ['vicedirezione', 'segreteria', 'docente'],
  appelli: ['vicedirezione', 'segreteria', 'docente'],
  'iscrizioni-esami': ['vicedirezione', 'segreteria', 'docente'],
  'profili-studio': ['vicedirezione', 'segreteria'],
  'regole-iscrizioni': [],
  'prenotazioni-segreteria': ['segreteria'],
  'sportello-segreteria': ['segreteria'],
  scuole: ['vicedirezione'],
  albo: ['vicedirezione', 'amministrativo'],
  trasparenza: ['vicedirezione', 'amministrativo'],
  users: [],
  'account-studenti': [],
  'registro-attivita': [],
  integrazioni: [],
  navigazione: [],
  home: [],
  'email-inviate': [],
  segnalazioni: [],
  'moduli-contatto': [],
  changelog: ['vicedirezione', 'redazione', ...UFFICI, 'pinacoteca', 'consulta', 'docente'],
}

export const vedeSezione = (user: MaybeUser, sezione: SezionePannello) =>
  sezione === 'tesi'
    ? supervisoreTesi(user)
    : isAdmin(user) || hasRole(user, ...VISIBILITA[sezione])

/** Per `admin.hidden` di collezioni e globali. */
export const nascostaA =
  (sezione: SezionePannello) =>
  ({ user }: { user: unknown }) =>
    !vedeSezione(user as MaybeUser, sezione)

/** Chi vede tutti gli elementi di una sezione, non solo i propri. */
const VEDE_TUTTO: Partial<Record<SezionePannello, Role[]>> = {
  pagine: ['vicedirezione', 'redazione'],
  avvisi: ['vicedirezione', 'redazione', ...UFFICI],
  media: ['vicedirezione', 'redazione', ...UFFICI],
  corsi: ['vicedirezione'],
  docenti: ['vicedirezione'],
  dottorandi: ['vicedirezione'],
  'iscrizioni-corsi': ['vicedirezione', 'segreteria'],
  appelli: ['vicedirezione', 'segreteria'],
  'iscrizioni-esami': ['vicedirezione', 'segreteria'],
}

/**
 * Filtro degli elenchi del pannello: "Suoi" per il docente, "Affidate" per gli uffici.
 * null = nessun filtro. Non cambia chi può leggere i contenuti pubblici.
 */
export function filtroPannello(user: MaybeUser, sezione: SezionePannello): Where | null {
  if (!user || isAdmin(user)) return null
  const tutti = VEDE_TUTTO[sezione]
  if (!tutti || hasRole(user, ...tutti)) return null
  switch (sezione) {
    case 'pagine': {
      const uffici = UFFICI_PAGINE.filter((u) => hasRole(user, u))
      return { ufficiEditori: { in: uffici } }
    }
    case 'avvisi': {
      const autore: Where = { autore: { equals: user.id } }
      // La Consulta lavora insieme sui propri avvisi, mai su quelli degli uffici
      const suoi: Where = hasRole(user, 'consulta')
        ? { or: [autore, { firma: { equals: 'consulta' } }] }
        : autore
      // Il coordinatore vede anche gli avvisi di ammissione della sua scuola scritti da altri
      // (es. dal coordinatore precedente o dalla vicedirezione)
      const scuole = (user as { scuoleCoordinate?: number[] | null }).scuoleCoordinate ?? []
      if (!hasRole(user, 'docente') || scuole.length === 0) return suoi
      return {
        or: [
          suoi,
          {
            and: [{ categorie: { contains: 'ammissioni' } }, { scuole: { in: scuole } }],
          },
        ],
      }
    }
    case 'media': {
      const suoi: Where = { creatoDa: { equals: user.id } }
      // Chi cura la Pinacoteca lavora sugli stessi file: quelli importati e quelli dei colleghi
      const altri: Where[] = []
      if (hasRole(user, 'pinacoteca'))
        altri.push(
          { filename: { like: 'pinacoteca-' } },
          { 'creatoDa.roles': { in: ['pinacoteca'] } },
        )
      if (hasRole(user, 'consulta')) altri.push({ 'creatoDa.roles': { in: ['consulta'] } })
      return altri.length ? { or: [suoi, ...altri] } : suoi
    }
    case 'corsi':
      return hasRole(user, 'docente') ? { 'docenti.account': { equals: user.id } } : null
    case 'iscrizioni-corsi':
    case 'appelli':
      return { 'corso.docenti.account': { equals: user.id } }
    case 'iscrizioni-esami':
      return { 'appello.corso.docenti.account': { equals: user.id } }
    case 'docenti':
    case 'dottorandi':
      return { account: { equals: user.id } }
    default:
      return null
  }
}

/** Per `admin.baseFilter`: applica il filtro nell'elenco e nei collegamenti del pannello. */
export const filtroElenco =
  (sezione: SezionePannello) =>
  ({ req }: { req: { user?: unknown } }) =>
    filtroPannello(req.user as MaybeUser, sezione)

/** Chi vede tutte le ultime modifiche in dashboard; gli altri solo le proprie. */
export const vedeTutteLeModifiche = (user: MaybeUser) =>
  hasRole(user, 'admin', 'vicedirezione', 'redazione')
