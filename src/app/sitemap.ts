import type { MetadataRoute } from 'next'

import { vociSitemap } from '@/lib/sitemap'

// Dal database a ogni richiesta: un avviso appena pubblicato c'è subito
export const dynamic = 'force-dynamic'

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return vociSitemap()
}
