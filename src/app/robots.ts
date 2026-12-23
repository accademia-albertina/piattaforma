import type { MetadataRoute } from 'next'

import { urlAssoluto } from '@/lib/seo'

/**
 * Regole per i motori di ricerca. Fuori solo pannello e API: i file (PDF e immagini) restano
 * leggibili. Le pagine riservate non sono elencate qui perché hanno già "noindex", che Google
 * vede solo se può aprirle. Amministrazione trasparente deve restare indicizzabile (D.Lgs.
 * 33/2013, art. 9). L'anteprima online è protetta da password e "noindex" in src/proxy.ts.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/media/file/'],
      disallow: ['/admin', '/api/', '/area-riservata'],
    },
    sitemap: urlAssoluto('/sitemap.xml'),
  }
}
