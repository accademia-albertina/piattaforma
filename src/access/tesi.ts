import type { Access, Payload, PayloadRequest, Where } from 'payload'

/**
 * Archivio tesi, mai pubblico. Decisione di Fede del 2026-12-22: per ora lo vedono e lo curano
 * solo i supervisori (utenti con «Supervisore dell’archivio tesi», all’inizio Fede e Gerardo).
 * L’impostazione «Archivio tesi» del pannello (globale archivio-tesi, solo admin) può riaprire
 * la consultazione a tutti gli account: allora gli altri vedono le tesi visibili.
 */
type MaybeUser = { supervisoreTesi?: boolean | null } | null | undefined

export const supervisoreTesi = (user: MaybeUser | unknown) =>
  Boolean((user as MaybeUser)?.supervisoreTesi)

/** true se l’archivio è aperto a chiunque abbia un account. */
export async function archivioTesiAperto(payload: Payload): Promise<boolean> {
  try {
    const g = await payload.findGlobal({ slug: 'archivio-tesi', depth: 0, overrideAccess: true })
    return g.consultazione === 'account'
  } catch {
    return false
  }
}

/** Chi può aprire le pagine dell’archivio (elenco e schede). */
export async function puoConsultareArchivio(payload: Payload, user: MaybeUser | unknown) {
  if (!user) return false
  return supervisoreTesi(user) || (await archivioTesiAperto(payload))
}

/**
 * Lettura (schede e PDF). Senza accesso: niente, nemmeno dall’API o da un link diretto al PDF
 * (Payload applica questa regola anche a /api/tesi/file/…).
 */
export const leggiTesi: Access = async ({ req }: { req: PayloadRequest }) => {
  if (!req.user) return false
  if (supervisoreTesi(req.user)) return true
  // Le consegne ancora da verificare restano ai supervisori
  if (await archivioTesiAperto(req.payload)) {
    const verificate: Where = {
      and: [{ visibile: { equals: true } }, { stato: { not_equals: 'da-verificare' } }],
    }
    return verificate
  }
  return false
}

export const modificaTesi: Access = ({ req }) => supervisoreTesi(req.user)

export const eliminaTesi: Access = ({ req }) => supervisoreTesi(req.user)
