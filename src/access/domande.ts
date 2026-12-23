import type { Access, Where } from 'payload'

import { canAccessBackend, hasRole } from './roles'

/** Le domande frequenti le curano la segreteria, la redazione e la vicedirezione (oltre agli admin). */
export const curaDomande: Access = ({ req }) =>
  hasRole(req.user, 'admin', 'vicedirezione', 'redazione', 'segreteria')

/** Il pubblico vede solo le domande pubblicate; chi lavora nel pannello anche le bozze. */
export const leggiDomande: Access = ({ req }) => {
  if (canAccessBackend(req.user)) return true
  return { _status: { equals: 'published' } } satisfies Where
}
