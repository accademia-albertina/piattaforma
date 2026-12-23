import { leggiApprofondimenti, leggiCollezione, leggiEventi } from '@/lib/pinacoteca'

import { urlPinacoteca } from '../sito'

export const dynamic = 'force-dynamic'

/** Sitemap del dominio della Pinacoteca: le pagine fisse si aggiungono qui, le altre vengono dal pannello. */
const PAGINE = [
  '/',
  '/visita',
  '/mostre',
  '/collezione',
  '/cartoni-gaudenziani',
  '/scuole-e-famiglie',
  '/la-pinacoteca',
]

export async function GET() {
  const [eventi, collezione, approfondimenti] = await Promise.all([
    leggiEventi(),
    leggiCollezione(),
    leggiApprofondimenti(),
  ])
  const voci = [
    ...PAGINE,
    ...eventi.map((e) => `/mostre/${e.slug}`),
    ...collezione.map((s) => `/collezione/${s.slug}`),
    ...approfondimenti.map((a) => `/approfondimenti/${a.slug}`),
  ]
    .map((p) => `<url><loc>${urlPinacoteca()}${p}</loc></url>`)
    .join('')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${voci}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
