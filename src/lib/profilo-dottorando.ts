import type { CollectionBeforeChangeHook, Payload, PayloadRequest, Where } from 'payload'

import type { User } from '@/payload-types'

/**
 * Collega l'account con ruolo Dottorando al profilo con la stessa email, se è ancora libero.
 * Non crea profili: ciclo, curriculum e supervisor li conosce solo la vicedirezione.
 */
export async function collegaProfiloDottorando(
  payload: Payload,
  utente: User,
  req?: PayloadRequest,
) {
  if (!utente.roles?.includes('dottorando')) return
  const profilo = (where: Where) =>
    payload.find({
      collection: 'dottorandi',
      where,
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
  if ((await profilo({ account: { equals: utente.id } })).docs[0]) return
  const { docs } = await profilo({
    and: [{ email: { equals: utente.email.toLowerCase() } }, { account: { exists: false } }],
  })
  if (!docs[0]) return
  await payload.update({
    collection: 'dottorandi',
    id: docs[0].id,
    data: { account: utente.id },
    overrideAccess: true,
    req,
  })
}

/** Il caso inverso: il profilo arriva (o riceve l'email) quando l'account esiste già. */
export const collegaAccountDottorando: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  const email = data.email ?? originalDoc?.email
  // `account` scritto a mano, anche svuotato, vince sempre
  if (!email || originalDoc?.account || data.account || email === originalDoc?.email) return data
  const { docs } = await req.payload.find({
    collection: 'users',
    where: {
      and: [{ email: { equals: email.toLowerCase() } }, { roles: { in: ['dottorando'] } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const utente = docs[0]
  if (!utente) return data
  const { totalDocs } = await req.payload.count({
    collection: 'dottorandi',
    where: { account: { equals: utente.id } },
    overrideAccess: true,
    req,
  })
  if (totalDocs === 0) data.account = utente.id
  return data
}
