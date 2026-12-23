import type { CollectionConfig } from 'payload'

import { nascostaA } from '@/access/pannello'
import { curaPinacoteca, leggiPinacoteca } from '@/access/pinacoteca'
import { rowLabel } from '@/fields/rowLabel'
import { slugField } from '@/fields/slug'
import { RADICE_PINACOTECA } from '@/lib/siti'

/** Collezione della Pinacoteca: una scheda per autore, con uno o più dipinti. */
export const Opere: CollectionConfig = {
  slug: 'opere',
  labels: { singular: 'Opera', plural: 'Opere' },
  typescript: { interface: 'Opera' },
  admin: {
    hidden: nascostaA('opere'),
    useAsTitle: 'autore',
    description: 'La collezione sul sito della Pinacoteca: una scheda per autore.',
    defaultColumns: ['autore', 'vita', 'inHome', 'ordine', '_status'],
    group: 'Pinacoteca',
    listSearchableFields: ['autore', 'dipinti.titolo', 'dipinti.inventario'],
    preview: (doc) => (doc?.slug ? `${RADICE_PINACOTECA}/collezione/${doc.slug}` : null),
  },
  defaultSort: 'ordine',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: leggiPinacoteca,
    create: curaPinacoteca,
    update: curaPinacoteca,
    delete: curaPinacoteca,
  },
  fields: [
    { name: 'autore', label: 'Autore', type: 'text', required: true, maxLength: 160 },
    {
      name: 'vita',
      label: 'Luoghi e date',
      type: 'text',
      maxLength: 160,
      admin: { description: 'Es. “Firenze, 1406 – Spoleto, 1469”.' },
    },
    {
      name: 'dipinti',
      label: 'Dipinti',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Dipinto', plural: 'Dipinti' },
      admin: {
        ...rowLabel('titolo', 'Dipinto'),
        description: 'Il primo è quello mostrato nell’elenco della collezione.',
      },
      fields: [
        { name: 'titolo', label: 'Titolo', type: 'text', required: true, maxLength: 200 },
        {
          type: 'row',
          fields: [
            {
              name: 'tecnica',
              label: 'Tecnica e misure',
              type: 'text',
              required: true,
              maxLength: 200,
              admin: { width: '70%', placeholder: 'Olio su tela, cm 95 × 162' },
            },
            {
              name: 'inventario',
              label: 'Inventario',
              type: 'text',
              maxLength: 40,
              admin: { width: '30%' },
            },
          ],
        },
        {
          name: 'immagine',
          label: 'Riproduzione',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image' } },
          admin: {
            description:
              'Il dipinto intero, non ritagliato. Il testo alternativo si scrive nella scheda del file. Se la riproduzione non è libera lascia vuoto: resta la scheda con il testo.',
          },
        },
      ],
    },
    { name: 'testo', label: 'Testo', type: 'richText' },
    { name: 'provenienza', label: 'Provenienza', type: 'text', maxLength: 300 },
    {
      name: 'inHome',
      label: 'Mostra in home',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Tra i capolavori: se ne vedono al massimo quattro.',
      },
    },
    {
      name: 'ordine',
      label: 'Posizione',
      type: 'number',
      defaultValue: 1000,
      index: true,
      admin: { position: 'sidebar', description: 'I numeri più bassi vengono prima.' },
    },
    slugField('autore'),
  ],
}
