import type { CollectionConfig, DateFieldValidation } from 'payload'

import { nascostaA } from '@/access/pannello'
import { curaPinacoteca, leggiPinacoteca } from '@/access/pinacoteca'
import { slugField } from '@/fields/slug'
import { validaTitolo } from '@/fields/titolo'
import { idYoutube, oggiATorino } from '@/lib/mostre'
import { RADICE_PINACOTECA } from '@/lib/siti'

const giorno = { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } as const

const conDate = (d?: { tipo?: string | null }) => d?.tipo !== 'approfondimento'

/** Serve l'ultimo giorno, non prima dell'inizio: da qui si ricava lo stato della mostra. */
const validaFine: DateFieldValidation = (valore, { data }) => {
  const d = data as { tipo?: string | null; inizio?: string | null }
  if (!conDate(d)) return true
  if (!valore) return 'Indica l’ultimo giorno: serve a segnare la mostra come conclusa.'
  if (d.inizio && oggiATorino(new Date(valore)) < oggiATorino(new Date(d.inizio)))
    return 'L’ultimo giorno viene prima dell’inizio.'
  return true
}

/** Mostre, eventi e approfondimenti del sito della Pinacoteca. */
export const Mostre: CollectionConfig = {
  slug: 'mostre',
  labels: { singular: 'Mostra o evento', plural: 'Mostre ed eventi' },
  typescript: { interface: 'MostraPinacoteca' },
  admin: {
    hidden: nascostaA('mostre'),
    useAsTitle: 'titolo',
    description:
      'Mostre, eventi e approfondimenti del sito della Pinacoteca. “In arrivo”, “In corso” e “Conclusa” si aggiornano da soli con le date.',
    defaultColumns: ['titolo', 'tipo', 'inizio', 'fine', '_status'],
    group: 'Pinacoteca',
    listSearchableFields: ['titolo', 'sommario'],
    preview: (doc) =>
      doc?.slug
        ? `${RADICE_PINACOTECA}/${doc.tipo === 'approfondimento' ? 'approfondimenti' : 'mostre'}/${doc.slug}`
        : null,
  },
  defaultSort: '-fine',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: leggiPinacoteca,
    create: curaPinacoteca,
    update: curaPinacoteca,
    delete: curaPinacoteca,
  },
  fields: [
    {
      name: 'titolo',
      label: 'Titolo',
      type: 'text',
      required: true,
      maxLength: 200,
      validate: validaTitolo,
    },
    {
      name: 'sommario',
      label: 'Sommario',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'Una frase: compare negli elenchi, sotto il titolo e su Google.' },
    },
    {
      name: 'immagine',
      label: 'Foto',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: 'Facoltativa. Solo se avete i diritti per pubblicarla.' },
    },
    { name: 'testo', label: 'Testo', type: 'richText' },
    {
      name: 'video',
      label: 'Video YouTube',
      type: 'array',
      labels: { singular: 'Video', plural: 'Video' },
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'indirizzo',
          label: 'Indirizzo del video',
          type: 'text',
          required: true,
          validate: (v: string | null | undefined) =>
            Boolean(idYoutube(v)) || 'Incolla l’indirizzo di un video di YouTube.',
        },
      ],
    },
    {
      name: 'tipo',
      label: 'Tipo',
      type: 'select',
      required: true,
      defaultValue: 'mostra',
      index: true,
      options: [
        { value: 'mostra', label: 'Mostra' },
        { value: 'evento', label: 'Evento o laboratorio' },
        { value: 'approfondimento', label: 'Approfondimento' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Gli approfondimenti non hanno date e stanno nella pagina Collezione.',
      },
    },
    {
      name: 'inizio',
      label: 'Primo giorno',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: giorno,
        condition: conDate,
        description: 'Vuoto se la mostra è già aperta: si legge “Fino al…”.',
      },
    },
    {
      name: 'fine',
      label: 'Ultimo giorno',
      type: 'date',
      index: true,
      validate: validaFine,
      admin: { position: 'sidebar', date: giorno, condition: conDate },
    },
    {
      name: 'luogo',
      label: 'Luogo',
      type: 'text',
      maxLength: 120,
      admin: {
        position: 'sidebar',
        condition: conDate,
        description: 'Solo se non è l’intera Pinacoteca, es. “Sale 11 e 12”.',
      },
    },
    {
      name: 'sito',
      label: 'Sito della mostra',
      type: 'text',
      admin: { position: 'sidebar', condition: conDate, placeholder: 'https://' },
      validate: (v: string | null | undefined) =>
        !v || /^https:\/\/\S+$/.test(v) || 'Inserisci un indirizzo che inizi con https://',
    },
    slugField('titolo'),
  ],
}
