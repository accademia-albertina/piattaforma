import type { Access, Where } from 'payload'

import { canAccessBackend, hasRole } from './roles'

/** Il sito della Pinacoteca lo cura chi ha il ruolo Pinacoteca, con la redazione (oltre agli admin). */
export const curaPinacoteca: Access = ({ req }) =>
  hasRole(req.user, 'admin', 'redazione', 'pinacoteca')

/** Il pubblico vede solo opere e mostre pubblicate; chi lavora nel pannello anche le bozze. */
export const leggiPinacoteca: Access = ({ req }) => {
  if (canAccessBackend(req.user)) return true
  return { _status: { equals: 'published' } } satisfies Where
}
