import type { Access } from 'payload'

import { hasRole, type Role } from '@/access/roles'

/**
 * Archivio tesi: riservato a chi ha un account sulla piattaforma (studenti, docenti, personale),
 * mai pubblico. Lo curano segreteria didattica e biblioteca, con vicedirezione e admin.
 */
export const RUOLI_ARCHIVIO_TESI: Role[] = ['admin', 'vicedirezione', 'segreteria', 'biblioteca']

type MaybeUser = Parameters<typeof hasRole>[0]

export const curaArchivioTesi = (user: MaybeUser) => hasRole(user, ...RUOLI_ARCHIVIO_TESI)

/**
 * Lettura (schede e PDF): serve un account. Chi cura l'archivio vede anche le tesi nascoste;
 * gli altri solo quelle visibili. Senza accesso: niente, nemmeno dall'API o da un link diretto
 * al PDF (Payload applica questa regola anche a /api/tesi/file/…).
 */
export const leggiTesi: Access = ({ req }) => {
  if (!req.user) return false
  if (curaArchivioTesi(req.user)) return true
  return { visibile: { equals: true } }
}

export const modificaTesi: Access = ({ req }) => curaArchivioTesi(req.user)

/** Eliminare una tesi dall'archivio spetta solo agli admin. */
export const eliminaTesi: Access = ({ req }) => hasRole(req.user, 'admin')
