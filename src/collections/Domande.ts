import type { CollectionConfig } from 'payload'

import { curaDomande, leggiDomande } from '@/access/domande'
import { nascostaA } from '@/access/pannello'
import { slugField } from '@/fields/slug'
import { svuotaIndiceRicerca } from '@/lib/ricerca-cache'

/** Argomenti della pagina Domande frequenti, nell'ordine in cui compaiono. */
export const ARGOMENTI_DOMANDE = [
  { value: 'ammissioni', label: 'Ammissioni e iscrizioni' },
  { value: 'tasse', label: 'Tasse e borse di studio' },
  { value: 'lezioni-esami', label: 'Lezioni ed esami' },
  { value: 'tesi', label: 'Tesi' },
  { value: 'segreteria', label: 'Segreteria e documenti' },
  { value: 'servizi', label: 'Servizi e opportunità' },
  { value: 'sito', label: 'Accesso al sito' },
] as const

export type ArgomentoDomanda = (typeof ARGOMENTI_DOMANDE)[number]['value']

/**
 * Domande frequenti, in /domande-frequenti. La ricerca del sito le legge per intero: a una
 * domanda scritta per esteso risponde con il testo di queste schede.
 */
export const Domande: CollectionConfig = {
  slug: 'domande',
  labels: { singular: 'Domanda frequente', plural: 'Domande frequenti' },
  typescript: { interface: 'Domanda' },
  admin: {
    hidden: nascostaA('domande'),
    useAsTitle: 'domanda',
    description:
      'Domande e risposte della pagina /domande-frequenti. Compaiono anche nella ricerca del sito, con la risposta già pronta.',
    defaultColumns: ['domanda', 'argomento', 'updatedAt', '_status'],
    group: 'Contenuti',
    listSearchableFields: ['domanda', 'altreParole'],
    preview: (doc) => (doc?.slug ? `/domande-frequenti#${doc.slug}` : null),
  },
  defaultSort: 'ordine',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: leggiDomande,
    create: curaDomande,
    update: curaDomande,
    delete: curaDomande,
  },
  hooks: {
    afterChange: [svuotaIndiceRicerca],
    afterDelete: [svuotaIndiceRicerca],
  },
  fields: [
    {
      name: 'domanda',
      label: 'Domanda',
      type: 'text',
      required: true,
      maxLength: 160,
      admin: {
        description: 'Come la farebbe uno studente, es. “Quando scadono le tasse?”.',
      },
    },
    {
      name: 'risposta',
      label: 'Risposta',
      type: 'richText',
      required: true,
      admin: {
        description:
          'Breve, con la risposta nella prima frase e il link alla pagina completa. Se una data vale per un solo anno accademico, scrivi quale.',
      },
    },
    {
      name: 'altreParole',
      label: 'Altri modi di chiederlo',
      type: 'textarea',
      maxLength: 400,
      admin: {
        description:
          'Non si vede sul sito: aiuta la ricerca. Parole che uno studente userebbe al posto delle tue, es. “retta, bollettino, scadenza rate”.',
      },
    },
    {
      name: 'argomento',
      label: 'Argomento',
      type: 'select',
      required: true,
      index: true,
      options: [...ARGOMENTI_DOMANDE],
      admin: { position: 'sidebar' },
    },
    {
      name: 'ordine',
      label: 'Posizione',
      type: 'number',
      defaultValue: 100,
      admin: {
        position: 'sidebar',
        description: 'Nel suo argomento: i numeri più bassi vengono prima.',
      },
    },
    slugField('domanda'),
  ],
}
