// @vitest-environment node
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { Pagina } from '@/payload-types'
import { aggiornaPaginaTesi } from '@/seed/pagina-tesi'

// La pagina vera, com'è stata importata da WordPress
const importate = JSON.parse(
  gunzipSync(readFileSync('src/seed/pagine-wp.json.gz')).toString(),
) as unknown
const elenco = (
  Array.isArray(importate) ? importate : (importate as { pagine: unknown[] }).pagine
) as { wpId: string | number; blocchi: Pagina['blocchi'] }[]
const originale = elenco.find((p) => String(p.wpId) === '972')!

describe('Pagina Tesi: dal vecchio form alla consegna online', () => {
  let payload: Payload
  let id: number

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'pagine', where: { wpId: { equals: '972' } } })
    const doc = await payload.create({
      collection: 'pagine',
      data: {
        titolo: 'Prova tesi',
        slug: 'prova-pagina-tesi',
        wpId: '972',
        blocchi: originale.blocchi,
        _status: 'published',
      },
      overrideAccess: true,
      context: { importazione: true },
    })
    id = doc.id
  }, 60_000)

  afterAll(async () => {
    await payload.delete({ collection: 'pagine', where: { id: { equals: id } } })
  })

  it('toglie gli avvisi del form e aggiunge istruzioni e link, una volta sola', async () => {
    const leggi = () => payload.findByID({ collection: 'pagine', id, depth: 0 })
    await aggiornaPaginaTesi(payload)
    const dopo = await leggi()
    const s = JSON.stringify(dopo.blocchi)
    expect(s).not.toMatch(/Form in manutenzione|Form tesi|form di upload|Nota bene/)
    expect(s).toContain('/studente/tesi/consegna')
    expect(s).toContain('Come si consegna')
    // Il resto rimane
    expect(s).toContain('TASSA DIPLOMA')
    expect(s).toContain('Regolamento Tesi')
    expect(dopo.blocchi).toHaveLength(originale.blocchi!.length + 1)

    await aggiornaPaginaTesi(payload)
    expect((await leggi()).updatedAt).toBe(dopo.updatedAt)
  })
})
