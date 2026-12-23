import { cache } from 'react'

import { payloadClient } from './payload'
import { componiArticolo, componiScheda, componiVisita, type Evento } from './pinacoteca-dati'

export { euro, type Visita } from './pinacoteca-dati'

/** Contenuti del sito della Pinacoteca dal pannello: solo quelli pubblicati. */

export const leggiVisita = cache(async () => {
  const payload = await payloadClient()
  return componiVisita(
    await payload.findGlobal({ slug: 'orari-pinacoteca', depth: 0, overrideAccess: false }),
  )
})

export const leggiCollezione = cache(async () => {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'opere',
    where: { _status: { equals: 'published' } },
    sort: ['ordine', 'autore'],
    pagination: false,
    depth: 1,
    overrideAccess: false,
  })
  return docs.map(componiScheda).filter((s) => s.opere.length > 0)
})

const leggiArticoli = cache(async () => {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'mostre',
    where: { _status: { equals: 'published' } },
    sort: '-createdAt',
    pagination: false,
    depth: 1,
    overrideAccess: false,
  })
  return docs.map(componiArticolo)
})

export const leggiEventi = async () =>
  (await leggiArticoli()).filter(
    (a): a is Evento => a.tipo !== 'approfondimento' && Boolean(a.fine),
  )

export const leggiApprofondimenti = async () =>
  (await leggiArticoli()).filter((a) => a.tipo === 'approfondimento')
