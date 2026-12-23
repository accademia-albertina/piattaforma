import { urlPinacoteca } from '../sito'

export const dynamic = 'force-dynamic'

/** Sitemap del dominio della Pinacoteca: ogni pagina nuova va aggiunta qui. */
const PAGINE = ['/']

export function GET() {
  const voci = PAGINE.map((p) => `<url><loc>${urlPinacoteca()}${p}</loc></url>`).join('')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${voci}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
