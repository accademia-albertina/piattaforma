// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { aggiornaPagineWp } from '@/lib/wp-import/contenuti/sincronizza-contenuti'
import { VERSIONE_PAGINE } from '@/lib/wp-import/contenuti/pagine'
import type { Pagina } from '@/payload-types'

let payload: Payload

// Finto WordPress con tre pagine: Accademia cambiata, Organigramma uguale, Manifesto cambiato
// (ma il suo testo viene dal seed del manifesto).
const PAGINE = [
  { id: 1975, percorso: 'accademia', vecchia: '2025-04-05T16:39:58', nuova: '2026-12-20T10:00:00' },
  {
    id: 3498,
    percorso: 'accademia/organigramma',
    vecchia: '2026-09-11T08:36:24',
    nuova: '2026-09-11T08:36:24',
  },
  { id: 1973, percorso: 'didattica', vecchia: '2025-07-08T07:16:06', nuova: '2025-07-08T07:16:06' },
  {
    id: 3569,
    percorso: 'didattica/manifesto-degli-studi',
    vecchia: '2025-02-06T20:18:49',
    nuova: '2026-12-21T19:21:49',
  },
]

const json = (dati: unknown) =>
  new Response(JSON.stringify(dati), {
    headers: { 'content-type': 'application/json', 'x-wp-totalpages': '1' },
  })

async function fintoWp(input: RequestInfo | URL) {
  const url = new URL(String(input))
  const p = url.pathname.replace('/wp-json/wp/v2/', '')
  if (p === 'pages')
    return json(
      PAGINE.map((x) => ({
        id: x.id,
        modified_gmt: x.nuova,
        link: `https://albertina-academy.it/${x.percorso}/`,
        title: { rendered: x.percorso.split('/').pop() },
      })),
    )
  const m = /^pages\/(\d+)$/.exec(p)
  if (m) {
    const x = PAGINE.find((y) => y.id === Number(m[1]))!
    return json({
      id: x.id,
      modified_gmt: x.nuova,
      link: `https://albertina-academy.it/${x.percorso}/`,
      slug: x.percorso.split('/').pop(),
      title: { rendered: x.percorso },
      content: { rendered: '<h2>Titolo</h2><p>Testo nuovo da WordPress.</p>' },
    })
  }
  if (p === 'media') return json([])
  return new Response('no', { status: 404 })
}

const testo = (t: string) =>
  ({
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: null,
          textFormat: 0,
          textStyle: '',
          children: [
            { type: 'text', text: t, format: 0, mode: 'normal', style: '', detail: 0, version: 1 },
          ],
        },
      ],
    },
  }) as never

const perPercorso = async (percorso: string) =>
  (
    await payload.find({
      collection: 'pagine',
      where: { percorso: { equals: percorso } },
      depth: 0,
      limit: 1,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0] as Pagina

const testoDi = (p: Pagina) => JSON.stringify(p.blocchi)

describe('Riallineamento delle pagine istituzionali a WordPress', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'pagine', where: {}, overrideAccess: true })
    const ids: Record<string, number> = {}
    for (const x of PAGINE) {
      const parti = x.percorso.split('/')
      const doc = await payload.create({
        collection: 'pagine',
        data: {
          titolo: parti.at(-1)!,
          slug: parti.at(-1)!,
          genitore: parti.length > 1 ? ids[parti[0]] : null,
          blocchi: [{ blockType: 'testo', testo: testo(`Testo vecchio di ${x.percorso}`) }],
          _status: 'published',
        },
        overrideAccess: true,
        context: { importazione: true },
      })
      await payload.update({
        collection: 'pagine',
        id: doc.id,
        data: { wpId: String(x.id), wpImpronta: `p5:${x.vecchia}`, wpModificato: x.vecchia },
        overrideAccess: true,
        context: { importazione: true },
      })
      ids[x.percorso] = doc.id
    }
  }, 60_000)

  afterAll(async () => {
    await payload.delete({ collection: 'pagine', where: {}, overrideAccess: true })
  })

  it('riconverte solo le pagine cambiate su WordPress', async () => {
    await aggiornaPagineWp(payload, { fetch: fintoWp as typeof fetch })

    const accademia = await perPercorso('accademia')
    expect(accademia.wpImpronta).toBe(`${VERSIONE_PAGINE}:2026-12-20T10:00:00`)
    expect(testoDi(accademia)).toContain('Testo nuovo da WordPress')

    // Uguale su WordPress: nuova impronta, testo invariato
    const organigramma = await perPercorso('accademia/organigramma')
    expect(organigramma.wpImpronta).toBe(`${VERSIONE_PAGINE}:2026-09-11T08:36:24`)
    expect(testoDi(organigramma)).toContain('Testo vecchio di accademia/organigramma')

    // Cambiata su WordPress, ma il testo viene dal seed del manifesto: non si riconverte
    const manifesto = await perPercorso('didattica/manifesto-degli-studi')
    expect(manifesto.wpImpronta).toBe(`${VERSIONE_PAGINE}:2026-12-21T19:21:49`)
    expect(testoDi(manifesto)).toContain('Testo vecchio di didattica/manifesto-degli-studi')
    expect(manifesto.modificatoNelPannello).toBe(false)
  })

  it('con la versione già applicata non riparte', async () => {
    const prima = await perPercorso('accademia')
    await aggiornaPagineWp(payload, { fetch: fintoWp as typeof fetch })
    expect((await perPercorso('accademia')).updatedAt).toBe(prima.updatedAt)
  })
})
