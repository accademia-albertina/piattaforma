import { filtroElenco, filtroPannello, nascostaA } from '@/access/pannello'
import { creatoDaField } from '@/fields/creatoDa'
import type { Access, CollectionConfig, PayloadRequest } from 'payload'

import { canAccessBackend, ePersonale, hasRole } from '@/access/roles'
import { controllaDimensione, LIMITE_MB } from '@/lib/limiti-upload'
import { altDaNomeFile } from '@/utilities/testoAlternativo'

/**
 * I file si aprono da chiunque con il loro indirizzo; l'elenco completo dalle API (che comprende
 * gli allegati delle bozze) solo dal personale, la Consulta vede i propri. Il dottorando
 * vede i propri e la foto del suo profilo, anche se l'ha caricata la vicedirezione.
 */
const leggiFile: Access = async ({ req, isReadingStaticFile }) => {
  if (isReadingStaticFile === true || req.payloadAPI !== 'REST' || ePersonale(req.user)) return true
  if (!canAccessBackend(req.user)) return false
  const filtro = filtroPannello(req.user, 'media')
  if (!filtro) return true
  const foto = hasRole(req.user, 'dottorando') ? await fotoDelProfilo(req) : null
  return foto ? { or: [filtro, { id: { equals: foto } }] } : filtro
}

async function fotoDelProfilo(req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: 'dottorandi',
    where: { account: { equals: req.user!.id } },
    select: { foto: true },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  })
  return docs[0]?.foto as number | null | undefined
}

const backendUser: Access = ({ req }) => canAccessBackend(req.user)

/** Il docente modifica solo i file che ha caricato lui, la Pinacoteca quelli del museo, la Consulta i propri; gli altri ruoli tutti. */
const modificaFile: Access = ({ req }) =>
  canAccessBackend(req.user) && (filtroPannello(req.user, 'media') ?? true)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'File e immagini' },
  admin: {
    hidden: nascostaA('media'),
    baseFilter: filtroElenco('media'),
    group: 'Contenuti',
    description: `Immagini e documenti usati in avvisi e pagine. Massimo ${LIMITE_MB.immagine} MB per le immagini e ${LIMITE_MB.pdf} MB per i PDF.`,
  },
  access: {
    read: leggiFile,
    create: backendUser,
    update: modificaFile,
    delete: modificaFile,
  },
  fields: [
    creatoDaField(),
    {
      name: 'alt',
      label: 'Testo alternativo',
      type: 'text',
      maxLength: 200,
      admin: {
        description:
          'Si scrive da solo al caricamento: descrive l’immagine per chi usa uno screen reader. Correggilo se serve.',
      },
    },
    {
      // Provenienza dal sito WordPress: serve alla sincronizzazione (src/lib/wp-import/) per
      // riconoscere i file già importati e prendere solo quelli nuovi o modificati.
      type: 'collapsible',
      label: 'Importato dal sito attuale',
      admin: {
        position: 'sidebar',
        initCollapsed: true,
        condition: (data) => Boolean(data?.wpId),
      },
      fields: [
        {
          name: 'wpId',
          label: 'ID WordPress',
          type: 'number',
          unique: true,
          index: true,
          access: { update: () => false },
          admin: { readOnly: true, disableBulkEdit: true },
        },
        {
          name: 'wpUrl',
          label: 'Indirizzo su WordPress',
          type: 'text',
          access: { update: () => false },
          admin: { readOnly: true, disableBulkEdit: true },
        },
        {
          name: 'wpModificato',
          label: 'Ultima modifica su WordPress',
          type: 'text',
          access: { update: () => false },
          admin: { readOnly: true, disableBulkEdit: true },
        },
      ],
    },
  ],
  hooks: {
    beforeOperation: [controllaDimensione],
    beforeChange: [
      // Testo alternativo automatico, ricavato dal nome del file (sempre correggibile)
      ({ data, req, operation }) => {
        if (data.alt?.trim()) return data
        // Aggiornamenti senza file nuovo (es. l'ID Drive salvato dopo il caricamento): alt invariato
        if (operation === 'update' && !req.file && data.alt === undefined) return data
        data.alt = altDaNomeFile(req.file?.name ?? data.filename ?? '')
        return data
      },
    ],
  },
  upload: {
    // Sull'hosting i file vanno su un volume persistente (es. MEDIA_DIR=/data/media).
    ...(process.env.MEDIA_DIR ? { staticDir: process.env.MEDIA_DIR } : {}),
    // Solo immagini e PDF. Con Drive collegato i file vanno nella cartella Drive (src/lib/drive/).
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/svg+xml',
      'application/pdf',
    ],
    // Ottimizzazione automatica: ogni foto diventa WebP con il lato lungo al massimo Full HD
    // (1920 px), mai ingrandita. Via anche i dati EXIF (posizione GPS, fotocamera).
    // PDF e SVG restano come sono.
    resizeOptions: { width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 80 } },
  },
}
