import path from 'node:path'

import type { CollectionConfig } from 'payload'

import { nascostaA } from '@/access/pannello'
import { LIVELLI, LIVELLO_LABELS } from '@/access/corsi'
import { eliminaTesi, leggiTesi, modificaTesi } from '@/access/tesi'
import { linkSulSito } from '@/fields/linkSulSito'
import { slugField } from '@/fields/slug'
import { validaTitolo } from '@/fields/titolo'
import { nomiRelatori } from '@/lib/nomi-relatori'
import { PERCORSI } from '@/lib/percorsi'

export const SESSIONI_TESI = [
  { value: 'estiva', label: 'Estiva' },
  { value: 'autunnale', label: 'Autunnale' },
  { value: 'invernale', label: 'Invernale' },
  { value: 'straordinaria', label: 'Straordinaria' },
] as const

export const STATI_TESI = [
  { value: 'approvata', label: 'Verificata' },
  { value: 'da-verificare', label: 'Da verificare' },
] as const

export const nomeSessione = (valore?: string | null) =>
  SESSIONI_TESI.find((s) => s.value === valore)?.label ?? null

/** «2025/2026» o «2025/26»: due anni consecutivi. */
export function validaAnnoAccademico(valore: unknown): true | string {
  if (typeof valore !== 'string' || !valore.trim()) return 'Scrivi l’anno accademico.'
  const m = /^(\d{4})\/(\d{2}|\d{4})$/.exec(valore.trim())
  if (!m) return 'Scrivi l’anno accademico come 2025/2026.'
  const inizio = Number(m[1])
  const fine = Number(m[2])
  // Con due cifre: 2025/26, ma anche 1999/00
  const consecutivi = m[2].length === 2 ? fine === (inizio + 1) % 100 : fine === inizio + 1
  return consecutivi ? true : 'I due anni devono essere consecutivi, es. 2025/2026.'
}

/** Forma unica dell'anno accademico salvato, come nei corsi: «2025/2026». */
export const annoAccademicoCompleto = (valore: string) => {
  const inizio = Number(valore.trim().slice(0, 4))
  return `${inizio}/${inizio + 1}`
}

/**
 * Archivio delle tesi discusse in Accademia, in /studente/tesi/archivio. RISERVATO: lo legge
 * solo chi ha un account sulla piattaforma (src/access/tesi.ts), PDF compresi; non compare
 * nella ricerca interna né nella sitemap. Non è la Vetrina tesi pubblica (rimandata).
 *
 * Ogni tesi è un documento con il suo PDF (facoltativo: alcune tesi sono solo progetti).
 * Con Google Drive collegato i PDF vanno su Drive come gli altri file, ma il sito li serve
 * solo a chi ha accesso e senza cache condivisa.
 */
export const Tesi: CollectionConfig = {
  slug: 'tesi',
  labels: { singular: 'Tesi', plural: 'Archivio tesi' },
  typescript: { interface: 'Tesi' },
  admin: {
    hidden: nascostaA('tesi'),
    useAsTitle: 'titolo',
    group: 'Didattica',
    description:
      'Tesi discusse in Accademia, con il PDF. Le vede solo chi ha un account sulla piattaforma (studenti, docenti, personale), in /studente/tesi/archivio: non sono pubbliche.',
    defaultColumns: ['titolo', 'autore', 'scuola', 'annoAccademico', 'stato', 'visibile'],
    listSearchableFields: ['titolo', 'autore', 'relatore', 'paroleChiave'],
  },
  defaultSort: '-annoAccademico',
  access: {
    read: leggiTesi,
    create: modificaTesi,
    update: modificaTesi,
    delete: eliminaTesi,
  },
  hooks: {
    beforeChange: [
      // Relatori sempre come nome e cognome, senza «Prof»: vale per il pannello,
      // l'importazione e le consegne degli studenti
      async ({ data, originalDoc, req }) => {
        const campi = (['relatore', 'correlatore'] as const).filter(
          (c) => data[c] && data[c] !== originalDoc?.[c],
        )
        if (!campi.length) return data
        const { docs } = await req.payload.find({
          collection: 'docenti',
          pagination: false,
          depth: 0,
          overrideAccess: true,
          select: { nome: true, cognome: true, nomeCompleto: true },
          req,
        })
        for (const c of campi) data[c] = nomiRelatori(data[c], docs)
        return data
      },
    ],
  },
  upload: {
    // Fuori dalla cartella dei file pubblici (MEDIA_DIR): stesso disco, cartella a parte.
    ...(process.env.MEDIA_DIR
      ? { staticDir: path.join(path.dirname(process.env.MEDIA_DIR), 'tesi') }
      : {}),
    mimeTypes: ['application/pdf'],
    filesRequiredOnCreate: false,
    // Mai in una cache condivisa (proxy, CDN) né nei motori di ricerca
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      headers.set('X-Robots-Tag', 'noindex, nofollow')
      return headers
    },
  },
  fields: [
    linkSulSito(`${PERCORSI.archivioTesi}/`),
    {
      name: 'titolo',
      label: 'Titolo della tesi',
      type: 'text',
      required: true,
      maxLength: 300,
      validate: validaTitolo,
    },
    {
      name: 'sottotitolo',
      label: 'Sottotitolo',
      type: 'text',
      maxLength: 300,
      validate: validaTitolo,
    },
    {
      name: 'autore',
      label: 'Studente',
      type: 'text',
      required: true,
      maxLength: 120,
      admin: { description: 'Nome e cognome di chi ha discusso la tesi.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'scuola',
          label: 'Scuola',
          type: 'relationship',
          relationTo: 'scuole',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'livello',
          label: 'Livello',
          type: 'select',
          required: true,
          options: LIVELLI.map((l) => ({ value: l, label: LIVELLO_LABELS[l] })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'annoAccademico',
          label: 'Anno accademico',
          type: 'text',
          required: true,
          index: true,
          maxLength: 9,
          validate: validaAnnoAccademico,
          hooks: {
            beforeChange: [
              ({ value }) => (typeof value === 'string' ? annoAccademicoCompleto(value) : value),
            ],
          },
          admin: { width: '50%', placeholder: '2025/2026' },
        },
        {
          name: 'sessione',
          label: 'Sessione di laurea',
          type: 'select',
          options: SESSIONI_TESI.map((s) => ({ ...s })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'relatore',
          label: 'Relatore',
          type: 'text',
          maxLength: 120,
          admin: {
            width: '50%',
            description: 'Nome e cognome, senza “Prof.”: al salvataggio il sito lo toglie da solo.',
          },
        },
        {
          name: 'correlatore',
          label: 'Correlatore',
          type: 'text',
          maxLength: 200,
          admin: { width: '50%', description: 'Se più di uno, separali con una virgola.' },
        },
      ],
    },
    {
      name: 'abstract',
      label: 'Abstract',
      type: 'textarea',
      maxLength: 5000,
      admin: { description: 'Breve presentazione della tesi. Una riga vuota separa i paragrafi.' },
    },
    {
      name: 'paroleChiave',
      label: 'Parole chiave',
      type: 'text',
      maxLength: 300,
      admin: { description: 'Separate da una virgola: aiutano a trovare la tesi nell’archivio.' },
    },
    {
      name: 'visibile',
      label: 'Visibile nell’archivio',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Togli la spunta per nasconderla (es. in attesa del consenso): resta solo nel pannello.',
      },
    },
    {
      name: 'stato',
      label: 'Verifica',
      type: 'select',
      defaultValue: 'approvata',
      index: true,
      options: STATI_TESI.map((s) => ({ ...s })),
      admin: {
        position: 'sidebar',
        description:
          'Le tesi consegnate dagli studenti arrivano “Da verificare”: controlla dati e PDF, poi scegli “Verificata”.',
      },
    },
    {
      // Consegna dello studente da “La mia area” (src/lib/consegna-tesi-server.ts)
      type: 'collapsible',
      label: 'Consegnata dallo studente',
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.consegna?.studente),
      },
      fields: [
        {
          name: 'consegna',
          type: 'group',
          label: false,
          fields: [
            {
              name: 'studente',
              label: 'Account dello studente',
              type: 'relationship',
              relationTo: 'users',
              unique: true,
              index: true,
              access: { update: () => false },
              admin: { readOnly: true, disableBulkEdit: true },
            },
            {
              name: 'consegnataIl',
              label: 'Consegnata il',
              type: 'date',
              access: { update: () => false },
              admin: {
                readOnly: true,
                disableBulkEdit: true,
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy, HH:mm' },
              },
            },
            {
              name: 'ricaricaConsentita',
              label: 'Consenti un nuovo caricamento',
              type: 'checkbox',
              admin: {
                description:
                  'Lo studente potrà caricare di nuovo la tesi una volta: il nuovo PDF sostituisce questo, che finisce nel cestino di Drive.',
              },
            },
          ],
        },
      ],
    },
    slugField('titolo'),
    {
      // Tesi importate dal form del sito WordPress (src/lib/tesi-import.ts): l'invio d'origine
      // e il PDF lasciato nella cartella Drive delle tesi, dove l'ha messo il form.
      type: 'collapsible',
      label: 'Importata dal sito attuale',
      admin: {
        position: 'sidebar',
        initCollapsed: true,
        condition: (data) => Boolean(data?.wpId),
      },
      fields: [
        {
          name: 'wpId',
          label: 'ID dell’invio su WordPress',
          type: 'number',
          unique: true,
          index: true,
          access: { update: () => false },
          admin: { readOnly: true, disableBulkEdit: true },
        },
        {
          name: 'driveOriginale',
          label: 'PDF nella cartella Drive delle tesi',
          type: 'checkbox',
          access: { update: () => false },
          admin: {
            readOnly: true,
            disableBulkEdit: true,
            description:
              'Il PDF resta dov’era: eliminando la tesi dal pannello il file su Drive non si tocca.',
          },
        },
      ],
    },
  ],
}
