/**
 * Scadenza e cancellazione degli account studente (regole in account-studenti.ts).
 *   GET  /api/account-studenti/elenco    → chi si può cancellare e chi ha l'accesso scaduto
 *   POST /api/account-studenti/cancella  → { ids } cancella solo gli account approvati
 * Solo admin. Nessuna cancellazione parte da sola e nessuna email agli studenti.
 */
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Endpoint,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { isAdmin } from '@/access/roles'
import type { User } from '@/payload-types'

import {
  cancellabileDal,
  scadenzaAccesso,
  soloStudente,
  type DaCancellare,
  type ElencoAccount,
} from './account-studenti'
import { conta, registraOperazione } from './registro'
import { SENZA_REGISTRO } from './registro/costanti'

const idDi = (v: unknown) =>
  (v && typeof v === 'object' ? (v as { id: number }).id : v) as number | null | undefined

const nomeDi = (u: User) => [u.nome, u.cognome].filter(Boolean).join(' ')

const ISCRIZIONI = ['iscrizioni-corsi', 'iscrizioni-esami'] as const

const impostazioni = (payload: Payload, req?: PayloadRequest) =>
  payload.findGlobal({ slug: 'account-studenti', depth: 0, overrideAccess: true, req })

/** Vero se la scadenza è accesa e l'accesso di questo studente è finito. */
export async function accessoScaduto(
  payload: Payload,
  utente: User,
  req?: PayloadRequest,
  adesso = new Date(),
): Promise<boolean> {
  if (!soloStudente(utente)) return false
  if (!(await impostazioni(payload, req)).scadenzaAttiva) return false
  const { docs } = await payload.find({
    collection: 'profili-studio',
    where: { studente: { equals: utente.id } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const scadenza = scadenzaAccesso(utente, docs[0]?.immatricolazione)
  return scadenza !== null && scadenza <= adesso
}

export async function elencoAccount(payload: Payload, adesso = new Date()): Promise<ElencoAccount> {
  const [regole, { docs: tesi }, { docs: utenti }, { docs: profili }] = await Promise.all([
    impostazioni(payload),
    payload.find({
      collection: 'tesi',
      where: { 'consegna.studente': { exists: true }, stato: { equals: 'approvata' } },
      select: { titolo: true, consegna: true },
      pagination: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'users',
      where: { roles: { contains: 'studente' } },
      sort: 'email',
      pagination: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'profili-studio',
      select: { studente: true, immatricolazione: true },
      pagination: false,
      depth: 0,
      overrideAccess: true,
    }),
  ])
  const tesiDi = new Map(tesi.map((t) => [idDi(t.consegna?.studente), t]))
  const annoDi = new Map(profili.map((p) => [idDi(p.studente), p.immatricolazione]))

  const elenco: ElencoAccount = {
    scadenzaAttiva: Boolean(regole.scadenzaAttiva),
    cancellazioneAttiva: Boolean(regole.cancellazioneAttiva),
    daCancellare: [],
    scaduti: [],
    senzaProfilo: 0,
  }
  for (const u of utenti as User[]) {
    if (!soloStudente(u)) continue
    const t = tesiDi.get(u.id)
    const consegnataIl = t?.consegna?.consegnataIl
    // Con una proroga ancora valida, o un nuovo caricamento concesso, l'account serve ancora
    const prorogato = Boolean(u.accessoFinoAl && scadenzaAccesso(u)! > adesso)
    if (
      t &&
      consegnataIl &&
      !t.consegna?.ricaricaConsentita &&
      !prorogato &&
      cancellabileDal(consegnataIl) <= adesso
    ) {
      let iscrizioni = 0
      for (const collection of ISCRIZIONI) {
        const { totalDocs } = await payload.count({
          collection,
          where: { studente: { equals: u.id } },
          overrideAccess: true,
        })
        iscrizioni += totalDocs
      }
      elenco.daCancellare.push({
        id: u.id,
        email: u.email,
        nome: nomeDi(u),
        tesi: t.titolo,
        consegnataIl,
        iscrizioni,
      })
      continue
    }
    if (!annoDi.has(u.id) && !u.accessoFinoAl) elenco.senzaProfilo += 1
    const scadenza = scadenzaAccesso(u, annoDi.get(u.id))
    if (scadenza && scadenza <= adesso)
      elenco.scaduti.push({
        id: u.id,
        email: u.email,
        nome: nomeDi(u),
        scadenza: scadenza.toISOString(),
      })
  }
  return elenco
}

/** Un account alla volta, tutto o niente: iscrizioni, profilo di studio (hook di Users), utente. */
async function cancellaUno(payload: Payload, admin: User, account: DaCancellare) {
  const req = await createLocalReq(
    {
      user: { ...admin, collection: 'users' },
      // Una voce sola nel registro per tutta l'operazione; mai email ai docenti o agli studenti
      context: { senzaEmail: true, [SENZA_REGISTRO]: true },
    },
    payload,
  )
  const mia = await initTransaction(req)
  try {
    for (const collection of ISCRIZIONI) {
      const { errors } = await payload.delete({
        collection,
        where: { studente: { equals: account.id } },
        depth: 0,
        overrideAccess: true,
        req,
      })
      if (errors.length) throw new Error(errors[0].message)
    }
    await payload.delete({
      collection: 'users',
      id: account.id,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (mia) await commitTransaction(req)
  } catch (e) {
    await killTransaction(req)
    throw e
  }
}

/**
 * Cancella gli account approvati. L'elenco si ricalcola qui: un id che non è (o non è più) tra
 * quelli cancellabili viene saltato. La tesi resta nell'archivio, senza il legame con l'account.
 */
export async function cancellaAccount(
  payload: Payload,
  admin: User,
  ids: number[],
  adesso = new Date(),
) {
  const elenco = await elencoAccount(payload, adesso)
  if (!elenco.cancellazioneAttiva) return null
  const approvati = elenco.daCancellare.filter((a) => ids.includes(a.id))
  let cancellati = 0
  for (const account of approvati) {
    try {
      await cancellaUno(payload, admin, account)
      cancellati += 1
    } catch (e) {
      payload.logger.error(`Account ${account.id} non cancellato: ${(e as Error).message}`)
    }
  }
  const saltati = new Set(ids).size - cancellati
  if (cancellati)
    await registraOperazione(payload, admin, {
      azione: 'eliminato',
      collezione: 'users',
      sezione: 'Account degli studenti',
      titolo: 'Account di studenti che hanno consegnato la tesi',
      dettagli: `${conta(cancellati, 'account cancellato', 'account cancellati')}${saltati ? `, ${saltati} non cancellati` : ''}`,
    })
  return { cancellati, saltati }
}

const risposta = (corpo: unknown, status = 200) =>
  Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } })

const soloAdmin = () =>
  risposta({ message: 'Solo un amministratore può gestire gli account degli studenti.' }, 403)

export const endpointsAccountStudenti: Endpoint[] = [
  {
    path: '/account-studenti/elenco',
    method: 'get',
    handler: async (req) =>
      isAdmin(req.user) ? risposta(await elencoAccount(req.payload)) : soloAdmin(),
  },
  {
    path: '/account-studenti/cancella',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req.user)) return soloAdmin()
      const corpo = (await req.json?.().catch(() => null)) as { ids?: unknown } | null
      const ids = corpo?.ids
      if (!Array.isArray(ids) || !ids.length || !ids.every((i) => Number.isInteger(i)))
        return risposta({ message: 'Scegli almeno un account.' }, 400)
      const esito = await cancellaAccount(req.payload, req.user as User, ids as number[])
      return esito
        ? risposta(esito)
        : risposta({ message: 'La cancellazione è spenta: accendila e salva.' }, 409)
    },
  },
]
