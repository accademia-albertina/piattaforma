/**
 * Indirizzo nuovo di Isidata (2026-12-23): i server servizi2 e servizi13 sono sostituiti da
 * servizi1. Corregge i link già salvati nel menu, nelle pagine e nelle domande frequenti; le
 * pagine non risultano modificate nel pannello. Si può rilanciare.
 */
import type { Payload } from 'payload'

import { LINK_ISIDATA } from '@/lib/isidata'

const CONTESTO = { importazione: true, disableRevalidate: true }

const VECCHIO =
  /(?:https?:\/\/)?(?:www\.)?servizi(?:2|13)\.isidata\.net(?:\/(?:[\w./-]*[\w/-])?)?/gi

/** Sostituisce i vecchi indirizzi, in link e testi, dentro qualsiasi valore (blocchi, Lexical). */
export function aggiornaIndirizzoIsidata<T>(valore: T): T {
  if (typeof valore === 'string') return valore.replace(VECCHIO, LINK_ISIDATA) as T
  if (Array.isArray(valore)) return valore.map((v) => aggiornaIndirizzoIsidata(v)) as T
  if (!valore || typeof valore !== 'object' || valore instanceof Date) return valore
  return Object.fromEntries(
    Object.entries(valore).map(([k, v]) => [k, aggiornaIndirizzoIsidata(v)]),
  ) as T
}

const diverso = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b)

export async function aggiornaLinkIsidata(payload: Payload) {
  let n = 0
  const comuni = { depth: 0, overrideAccess: true, context: CONTESTO } as const

  const menu = await payload.findGlobal({ slug: 'navigazione', depth: 0, overrideAccess: true })
  const { id: _id, createdAt: _c, updatedAt: _u, ...voci } = menu
  const nuoveVoci = aggiornaIndirizzoIsidata(voci)
  if (diverso(voci, nuoveVoci)) {
    await payload.updateGlobal({ slug: 'navigazione', data: nuoveVoci, ...comuni })
    n++
  }

  const cerca = { depth: 0, pagination: false, draft: true, overrideAccess: true } as const
  for (const p of (await payload.find({ collection: 'pagine', ...cerca })).docs) {
    const blocchi = aggiornaIndirizzoIsidata(p.blocchi)
    if (!diverso(p.blocchi, blocchi)) continue
    const draft = p._status === 'draft'
    await payload.update({ collection: 'pagine', id: p.id, data: { blocchi }, draft, ...comuni })
    n++
  }
  for (const d of (await payload.find({ collection: 'domande', ...cerca })).docs) {
    const risposta = aggiornaIndirizzoIsidata(d.risposta)
    if (!diverso(d.risposta, risposta)) continue
    const draft = d._status === 'draft'
    await payload.update({ collection: 'domande', id: d.id, data: { risposta }, draft, ...comuni })
    n++
  }
  if (n) payload.logger.info(`Isidata: indirizzo aggiornato in ${n} contenuti.`)
}
