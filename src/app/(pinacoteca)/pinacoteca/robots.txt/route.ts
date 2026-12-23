import { urlPinacoteca } from '../sito'

export const dynamic = 'force-dynamic'

/** robots.txt del dominio della Pinacoteca. */
export function GET() {
  return new Response(`User-Agent: *\nAllow: /\n\nSitemap: ${urlPinacoteca()}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
