import { payloadClient } from '@/lib/payload'

import type { CercaSlug } from './index'

/** Cerca nel database uno degli slug candidati, con i permessi del pubblico. */
export const cercaSlug: CercaSlug = async (collezione, candidati) => {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: collezione,
    where: { slug: { in: candidati } },
    select: { slug: true },
    depth: 0,
    limit: 1,
    overrideAccess: false,
  })
  return (docs[0] as { slug?: string | null } | undefined)?.slug ?? null
}
