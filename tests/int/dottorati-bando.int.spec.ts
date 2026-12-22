// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { ALLEGATI_XLII, aggiornaBandoDottorati } from '@/seed/dottorati-bando'

import scheda from './fixtures/dottorati-scheda.json'

let payload: Payload
let id: number
const ENV = ['GOOGLE_DRIVE_CLIENT_ID', 'GOOGLE_DRIVE_CLIENT_SECRET', 'DRIVE_ID']
const salvati: Record<string, string | undefined> = {}

const json = (dati: unknown) =>
  new Response(JSON.stringify(dati), { headers: { 'content-type': 'application/json' } })

// Finto WordPress: i file del bando
async function fintoWp(input: RequestInfo | URL) {
  const url = new URL(String(input))
  const m = /\/wp-json\/wp\/v2\/media\/(\d+)$/.exec(url.pathname)
  if (m)
    return json({
      id: Number(m[1]),
      modified_gmt: '2026-12-18T10:00:00',
      source_url: `https://albertina-academy.it/wp-content/uploads/2026/12/prova-bando-${m[1]}.pdf`,
      mime_type: 'application/pdf',
      alt_text: '',
      title: { rendered: `prova-bando-${m[1]}` },
    })
  if (url.pathname.startsWith('/wp-content/uploads/')) return new Response('%PDF-1.4 prova')
  return new Response('no', { status: 404 })
}

const pagina = async () =>
  await payload.findByID({ collection: 'pagine', id, depth: 0, overrideAccess: true })

describe('Bando XLII ciclo nella pagina Dottorati', () => {
  beforeAll(async () => {
    for (const k of ENV) salvati[k] = process.env[k]
    for (const k of ENV) delete process.env[k]
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'pagine', where: { wpId: { equals: '2586' } } })
    const doc = await payload.create({
      collection: 'pagine',
      data: {
        titolo: 'Prova dottorato',
        slug: 'prova-dottorato-bando',
        blocchi: [
          { blockType: 'fisarmonica', voci: [{ titolo: 'Presentazione', testo: scheda as never }] },
        ],
        _status: 'published',
      },
      overrideAccess: true,
      context: { importazione: true },
    })
    id = doc.id
    await payload.update({
      collection: 'pagine',
      id,
      data: { wpId: '2586', modificatoNelPannello: true },
      overrideAccess: true,
      context: { importazione: true },
    })
  }, 60_000)

  afterAll(async () => {
    await payload.delete({ collection: 'pagine', where: { id: { equals: id } } })
    await payload.delete({
      collection: 'media',
      where: { wpId: { in: ALLEGATI_XLII.map(([w]) => w) } },
      overrideAccess: true,
    })
    for (const k of ENV) {
      if (salvati[k] === undefined) delete process.env[k]
      else process.env[k] = salvati[k]
    }
  })

  it('aggiorna scheda e allegati e lascia la pagina presa in carico', async () => {
    await aggiornaBandoDottorati(payload, { fetch: fintoWp as typeof fetch })
    const p = await pagina()
    const s = JSON.stringify(p.blocchi)
    expect(s).toContain('XLII CICLO a.a. 2026/2027')
    expect(s).not.toContain('XLI CICLO a.a. 2025/2026')
    expect(s).toContain('4 (di cui 2 riservati per dipendenti pubblici)')
    expect(s).toContain('1° marzo 2027')
    expect(s).toContain('/api/media/file/prova-bando-46080')
    // il bando del XLI ciclo resta tra gli allegati
    expect(s).toContain('Bando_XLI ciclo Dottorato')
    expect(p.modificatoNelPannello).toBe(true)
  })

  it('una seconda volta non cambia niente', async () => {
    const prima = await pagina()
    await aggiornaBandoDottorati(payload, { fetch: fintoWp as typeof fetch })
    expect((await pagina()).updatedAt).toBe(prima.updatedAt)
  })
})
