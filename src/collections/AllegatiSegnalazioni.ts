import path from 'path'
import type { CollectionConfig } from 'payload'

import { vedeSezione } from '@/access/pannello'
import { SCREENSHOT } from '@/lib/moduli'

/**
 * Screenshot allegati alle segnalazioni. Restano sul disco del server, non su Drive, e li vede
 * solo chi gestisce le segnalazioni: non sono file pubblici come quelli di Media. Si cancellano
 * con la segnalazione.
 */
export const AllegatiSegnalazioni: CollectionConfig = {
  slug: 'allegati-segnalazioni',
  labels: { singular: 'Screenshot', plural: 'Screenshot delle segnalazioni' },
  admin: { hidden: true },
  access: {
    read: ({ req }) => vedeSezione(req.user, 'segnalazioni'),
    // Si creano solo dal modulo del sito (endpoint di Segnalazioni)
    create: () => false,
    update: () => false,
    delete: ({ req }) => vedeSezione(req.user, 'segnalazioni'),
  },
  fields: [],
  upload: {
    staticDir: process.env.MEDIA_DIR
      ? path.join(process.env.MEDIA_DIR, '..', 'segnalazioni')
      : 'allegati-segnalazioni',
    mimeTypes: [...SCREENSHOT.tipi],
    // Come per Media: WebP al massimo Full HD e via i dati EXIF
    resizeOptions: { width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 80 } },
  },
}
