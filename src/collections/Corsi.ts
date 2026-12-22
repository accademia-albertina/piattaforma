import { filtroElenco, nascostaA } from '@/access/pannello'
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import {
  LIVELLI,
  LIVELLO_LABELS,
  annoAccademicoCorrente,
  campoSoloDidattica,
  isAnnoAccademico,
  leggiPubblicati,
  modificaCorso,
  soloDidattica,
} from '@/access/corsi'
import { PERIODI_CORSI } from '@/access/iscrizioni'
import { AMBITI } from '@/lib/offerta-formativa'
import { rowLabel } from '@/fields/rowLabel'
import { slugField } from '@/fields/slug'
import { validaTitolo } from '@/fields/titolo'
import { linkSulSito } from '@/fields/linkSulSito'
import { PERCORSI } from '@/lib/percorsi'

export const SEMESTRI = [
  { value: 'primo', label: 'Primo semestre' },
  { value: 'secondo', label: 'Secondo semestre' },
  { value: 'annuale', label: 'Annuale' },
]

export const GIORNI = [
  { value: 'lunedi', label: 'Lunedì' },
  { value: 'martedi', label: 'Martedì' },
  { value: 'mercoledi', label: 'Mercoledì' },
  { value: 'giovedi', label: 'Giovedì' },
  { value: 'venerdi', label: 'Venerdì' },
  { value: 'sabato', label: 'Sabato' },
]

const ORARIO = /^([01]\d|2[0-3]):[0-5]\d$/
const validaOrario = (value: string | null | undefined) =>
  !value || ORARIO.test(value) || 'Scrivi l’orario come 09:30.'

/**
 * Con i piani di studio compilati, scuole e livelli del corso li seguono: si filtrano e si
 * mostrano nelle pagine pubbliche senza doverli tenere allineati a mano.
 */
export const scuoleELivelliDaiPiani: CollectionBeforeChangeHook = ({ data }) => {
  const piani = Array.isArray(data.piani)
    ? (data.piani as { scuola?: unknown; livello?: unknown }[])
    : []
  if (!piani.length) return data
  const id = (s: unknown) =>
    s && typeof s === 'object' && 'id' in s ? (s as { id: number }).id : s
  const scuole = [...new Set(piani.map((p) => id(p.scuola)).filter((s) => s != null))]
  const livelli = LIVELLI.filter((l) => piani.some((p) => p.livello === l))
  return { ...data, scuole, ...(livelli.length ? { livelli } : {}) }
}

/**
 * Un corso = una materia tenuta da un docente (o in co-docenza) in un anno accademico.
 * La stessa materia con docenti diversi è un corso diverso. Ogni anno si crea (o si duplica) il corso:
 * così resta l'archivio dei programmi.
 */
export const Corsi: CollectionConfig = {
  slug: 'corsi',
  labels: { singular: 'Corso', plural: 'Corsi' },
  typescript: { interface: 'Corso' },
  admin: {
    hidden: nascostaA('corsi'),
    baseFilter: filtroElenco('corsi'),
    useAsTitle: 'titolo',
    description:
      'Corsi e programmi per anno accademico. Vicedirezione e admin creano i corsi e assegnano i docenti; il docente aggiorna il programma.',
    defaultColumns: ['titolo', 'livelli', 'scuole', 'docenti', 'annoAccademico', '_status'],
    group: 'Didattica',
    listSearchableFields: ['titolo', 'settore'],
  },
  defaultSort: 'titolo',
  hooks: {
    beforeChange: [scuoleELivelliDaiPiani],
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: leggiPubblicati,
    create: soloDidattica,
    update: modificaCorso,
    delete: soloDidattica,
  },
  fields: [
    linkSulSito(`${PERCORSI.corsi}/`),
    {
      name: 'titolo',
      label: 'Titolo',
      type: 'text',
      required: true,
      maxLength: 160,
      access: { update: campoSoloDidattica },
      validate: validaTitolo,
      admin: {
        description:
          'Solo il nome della materia, senza [T] o [B] né la scuola: livello e scuole si scelgono sotto.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Dati del corso',
          description: 'Li gestiscono vicedirezione e admin.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'livelli',
                  label: 'Livello',
                  type: 'select',
                  hasMany: true,
                  required: true,
                  index: true,
                  options: LIVELLI.map((value) => ({ value, label: LIVELLO_LABELS[value] })),
                  access: { update: campoSoloDidattica },
                  admin: { width: '50%' },
                },
                {
                  name: 'annoAccademico',
                  label: 'Anno accademico',
                  type: 'text',
                  required: true,
                  index: true,
                  defaultValue: () => annoAccademicoCorrente(),
                  validate: (value: string | null | undefined) =>
                    isAnnoAccademico(value) || 'Scrivi l’anno come 2026/2027.',
                  access: { update: campoSoloDidattica },
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'docenti',
              label: 'Docenti',
              type: 'relationship',
              relationTo: 'docenti',
              hasMany: true,
              required: true,
              access: { update: campoSoloDidattica },
              admin: { description: 'Più di un docente solo in caso di co-docenza.' },
            },
            {
              name: 'scuole',
              label: 'Scuole',
              type: 'relationship',
              relationTo: 'scuole',
              hasMany: true,
              access: { update: campoSoloDidattica },
              admin: {
                description:
                  'Se compili i piani di studio qui sotto, scuole e livello si aggiornano da soli.',
              },
            },
            {
              name: 'piani',
              label: 'Piani di studio',
              labels: { singular: 'Piano di studio', plural: 'Piani di studio' },
              type: 'array',
              access: { update: campoSoloDidattica },
              admin: {
                description:
                  'In quali piani compare il corso, come nell’offerta formativa della vicedirezione: scuola, anno, ambito, codice e crediti.',
                initCollapsed: true,
                ...rowLabel('denominazione', 'Piano di studio'),
              },
              fields: [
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
                      options: LIVELLI.map((value) => ({ value, label: LIVELLO_LABELS[value] })),
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'indirizzo',
                      label: 'Indirizzo',
                      type: 'text',
                      admin: { width: '50%', description: 'Es. Arte pubblica. Vuoto se unico.' },
                    },
                    {
                      name: 'ordinamento',
                      label: 'Immatricolati dall’A.A.',
                      type: 'text',
                      validate: (value: string | null | undefined) =>
                        !value || isAnnoAccademico(value) || 'Scrivi l’anno come 2021/2022.',
                      admin: {
                        width: '50%',
                        description: 'Solo per un ordinamento precedente ancora attivo.',
                      },
                    },
                  ],
                },
                {
                  name: 'denominazione',
                  label: 'Denominazione nel piano',
                  type: 'text',
                  required: true,
                  admin: { description: 'Con l’annualità, es. Pittura 2.' },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'anno',
                      label: 'Anno di corso',
                      type: 'select',
                      required: true,
                      options: [
                        { value: '1', label: 'Primo' },
                        { value: '2', label: 'Secondo' },
                        { value: '3', label: 'Terzo' },
                        { value: 'scelta', label: 'A scelta' },
                      ],
                      admin: { width: '25%' },
                    },
                    {
                      name: 'ambito',
                      label: 'Ambito',
                      type: 'select',
                      options: AMBITI.map((a) => ({ ...a })),
                      admin: { width: '25%' },
                    },
                    {
                      name: 'codice',
                      label: 'Codice',
                      type: 'text',
                      admin: { width: '20%', description: 'Es. ABAV05.' },
                    },
                    {
                      name: 'cfa',
                      label: 'CFA',
                      type: 'number',
                      min: 1,
                      max: 30,
                      admin: { width: '15%' },
                    },
                    {
                      name: 'ore',
                      label: 'Ore',
                      type: 'number',
                      min: 1,
                      max: 500,
                      admin: { width: '15%' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'crediti',
                  label: 'Crediti (CFA)',
                  type: 'number',
                  min: 1,
                  max: 30,
                  access: { update: campoSoloDidattica },
                  admin: { width: '33%' },
                },
                {
                  name: 'settore',
                  label: 'Settore artistico-disciplinare',
                  type: 'text',
                  access: { update: campoSoloDidattica },
                  admin: { width: '33%', description: 'Es. ABPR19 o il nome del settore.' },
                },
                {
                  name: 'areaDisciplinare',
                  label: 'Area disciplinare',
                  type: 'text',
                  access: { update: campoSoloDidattica },
                  admin: { width: '33%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Programma',
          description: 'Lo aggiorna il docente titolare.',
          fields: [
            { name: 'descrizione', label: 'Obiettivi e contenuti', type: 'richText' },
            { name: 'bibliografia', label: 'Bibliografia', type: 'richText' },
            {
              type: 'row',
              fields: [
                {
                  name: 'esoneri',
                  label: 'Previsti esoneri',
                  type: 'checkbox',
                  admin: { width: '50%' },
                },
                {
                  name: 'revisioni',
                  label: 'Previste revisioni',
                  type: 'checkbox',
                  admin: { width: '50%' },
                },
              ],
            },
            { name: 'altreInformazioni', label: 'Altre informazioni', type: 'richText' },
          ],
        },
        {
          label: 'Orari',
          fields: [
            {
              name: 'orari',
              label: 'Orari delle lezioni',
              type: 'array',
              labels: { singular: 'Orario', plural: 'Orari' },
              admin: {
                ...rowLabel('giorno', 'Orario'),
                description: 'Una riga per ogni giorno di lezione.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'semestre',
                      label: 'Periodo',
                      type: 'select',
                      required: true,
                      options: SEMESTRI,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'giorno',
                      label: 'Giorno',
                      type: 'select',
                      required: true,
                      options: GIORNI,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'dalle',
                      label: 'Dalle',
                      type: 'text',
                      required: true,
                      validate: validaOrario,
                      admin: { width: '15%', placeholder: '09:30' },
                    },
                    {
                      name: 'alle',
                      label: 'Alle',
                      type: 'text',
                      required: true,
                      validate: validaOrario,
                      admin: { width: '15%', placeholder: '12:30' },
                    },
                    {
                      name: 'aula',
                      label: 'Aula',
                      type: 'text',
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Iscritti',
          description:
            'Gli studenti si iscrivono dalla pagina del corso sul sito, nella finestra aperta dalla segreteria.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'periodoIscrizione',
                  label: 'Finestra di iscrizione',
                  type: 'select',
                  defaultValue: 'primo',
                  options: PERIODI_CORSI.map((p) => ({ ...p })),
                  access: { update: campoSoloDidattica },
                  admin: {
                    width: '50%',
                    description:
                      'Semestre in cui si aprono le iscrizioni. I corsi annuali seguono il primo.',
                  },
                },
                {
                  name: 'prorogaIscrizioni',
                  label: 'Prolunga le iscrizioni fino al',
                  type: 'date',
                  admin: {
                    width: '50%',
                    date: {
                      pickerAppearance: 'dayAndTime',
                      displayFormat: 'd MMM yyyy, HH:mm',
                      timeIntervals: 30,
                    },
                    description:
                      'Facoltativo. Vale solo se è dopo la chiusura fissata dalla segreteria; poi premi “Pubblica modifiche”.',
                  },
                },
              ],
            },
            {
              name: 'scaricaIscritti',
              type: 'ui',
              admin: {
                components: {
                  Field: {
                    path: '@/components/admin/ScaricaIscritti',
                    clientProps: { collezione: 'iscrizioni-corsi', riferimento: 'corso' },
                  },
                },
              },
            },
            {
              name: 'iscritti',
              label: 'Studenti iscritti',
              type: 'join',
              collection: 'iscrizioni-corsi',
              on: 'corso',
              defaultSort: 'nominativo',
              defaultLimit: 100,
              admin: {
                allowCreate: false,
                defaultColumns: ['nominativo', 'matricola', 'livello', 'email', 'createdAt'],
              },
            },
          ],
        },
      ],
    },
    slugField((d) => {
      if (typeof d.titolo !== 'string') return undefined
      const livelli = Array.isArray(d.livelli) ? d.livelli.join(' ') : ''
      return [d.titolo, livelli, d.annoAccademico].filter(Boolean).join(' ')
    }),
  ],
}
