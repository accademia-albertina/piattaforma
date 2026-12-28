import { filtroElenco, filtroPannello, nascostaA } from '@/access/pannello'
import type {
  Access,
  CollectionBeforeValidateHook,
  CollectionConfig,
  RelationshipFieldSingleValidation,
  Where,
} from 'payload'

import { relationship } from 'payload/shared'

import type { Avviso } from '@/payload-types'

import {
  CATEGORIA_AMMISSIONI,
  CATEGORIA_LABELS,
  CATEGORIE_AVVISI,
  categorieConsentite,
  categorieNonConsentite,
  gestisceTutteLeAmmissioni,
  puoScrivereAvvisi,
  scuoleCoordinate,
} from '@/access/avvisi'
import { BACKEND_ROLES, ePersonale, hasRole, isAdmin } from '@/access/roles'
import { rowLabel } from '@/fields/rowLabel'
import { slugField } from '@/fields/slug'
import { campiProvenienzaWp, segnaModificaNelPannello } from '@/fields/provenienzaWp'
import { validaTitolo } from '@/fields/titolo'
import { linkSulSito } from '@/fields/linkSulSito'
import { FIRMA_LABELS, FIRME, firmaUfficio, uffici } from '@/lib/firma-avviso'

/** Il pubblico vede solo gli avvisi pubblicati, il personale anche le bozze, la Consulta le proprie. */
const read: Access = ({ req }) => {
  if (ePersonale(req.user)) return true
  const pubblicati: Where = { _status: { equals: 'published' } }
  const suoi = hasRole(req.user, 'consulta') ? filtroPannello(req.user, 'avvisi') : null
  return suoi ? { or: [pubblicati, suoi] } : pubblicati
}

/** Versioni precedenti: il personale tutte, la Consulta solo quelle dei propri avvisi. */
const readVersions: Access = ({ req }) => {
  if (ePersonale(req.user)) return true
  if (!hasRole(req.user, 'consulta')) return false
  const suoi: Where[] = [
    { 'version.autore': { equals: req.user!.id } },
    { 'version.firma': { equals: 'consulta' } },
  ]
  return { or: suoi }
}

/**
 * Solo l'admin modifica o elimina gli avvisi altrui (Fede, 27/12/2026). Gli altri solo i propri:
 * il docente quelli che ha scritto, chi lavora in un ufficio anche quelli firmati dall'ufficio.
 * E solo se tutte le categorie rientrano tra quelle del proprio ruolo.
 */
const updateOrDelete: Access = ({ req }) => {
  if (!req.user) return false
  if (isAdmin(req.user)) return true
  if (!puoScrivereAvvisi(req.user)) return false
  const categorie: Where = { categorie: { not_in: categorieNonConsentite(req.user) } }
  const propri: Where[] = [{ autore: { equals: req.user.id } }]
  const suoiUffici = uffici(req.user)
  if (suoiUffici.length) propri.push({ firma: { in: suoiUffici } })
  // Il coordinatore subentra negli avvisi di ammissione della sua scuola
  const scuole = scuoleCoordinate(req.user)
  if (scuole.length)
    propri.push({
      and: [{ categorie: { contains: CATEGORIA_AMMISSIONI } }, { scuole: { in: scuole } }],
    })
  return { and: [categorie, { or: propri }] }
}

/**
 * Avvisi di ammissione: categoria esclusiva, sempre con una scuola. Il coordinatore scrive solo
 * per la sua scuola, che si imposta da sola; admin e vicedirezione scelgono la scuola.
 */
const regoleAmmissioni: CollectionBeforeValidateHook<Avviso> = ({ data, req }) => {
  if (!data?.categorie?.includes(CATEGORIA_AMMISSIONI)) return data
  if (!req.user || gestisceTutteLeAmmissioni(req.user)) return data
  const mie = scuoleCoordinate(req.user)
  const scelte = (data.scuole ?? [])
    .map((s) => (typeof s === 'object' && s ? s.id : s))
    .filter((id) => mie.includes(id as number))
  // Con una sola scuola coordinata non c'è niente da scegliere
  data.scuole = scelte.length > 0 ? scelte : mie.length === 1 ? [mie[0]] : scelte
  return data
}

const idDi = (v: Avviso['autore'] | undefined) => (typeof v === 'object' && v ? v.id : v)

/**
 * Firma automatica (Fede, 27/12/2026): si decide alla creazione da chi scrive e dal suo ruolo, poi
 * non cambia, chiunque modifichi l'avviso. Solo l'admin può attribuire l'avviso a un'altra persona
 * (campo `autore`), e allora firma quella. Nel pannello non c'è un campo e un valore inviato alle
 * API si ignora. L'importazione da WordPress (senza utente) la imposta dall'autore originale.
 */
const firmaAutomatica: CollectionBeforeValidateHook<Avviso> = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  if (!data || !req.user) return data
  const scelto = isAdmin(req.user) ? idDi(data.autore) : undefined
  if (operation === 'update' && (!scelto || scelto === idDi(originalDoc?.autore))) {
    data.firma = originalDoc?.firma ?? null
    data.firmaDocente = originalDoc?.firmaDocente ?? null
    return data
  }
  const autore =
    scelto && scelto !== req.user.id
      ? await req.payload.findByID({ collection: 'users', id: scelto, depth: 0, req })
      : req.user
  data.firma = firmaUfficio(autore)
  data.firmaDocente = null
  if (!hasRole(autore, 'docente')) return data
  const { docs } = await req.payload.find({
    collection: 'docenti',
    where: { account: { equals: autore.id } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    select: { nomeCompleto: true },
    req,
  })
  if (docs[0]) {
    data.firma = 'docente'
    data.firmaDocente = docs[0].id
  }
  return data
}

const validaScuole: RelationshipFieldSingleValidation = (value, { data, req }) => {
  const categorie = (data as Partial<Avviso>)?.categorie ?? []
  if (!categorie.includes(CATEGORIA_AMMISSIONI)) return true
  const ids = ((value as unknown[] | null | undefined) ?? []).map((s) =>
    typeof s === 'object' && s ? (s as { id: number }).id : (s as number),
  )
  if (ids.length === 0) return 'Gli avvisi di ammissione devono indicare la scuola.'
  if (!req.user || gestisceTutteLeAmmissioni(req.user)) return true
  const mie = scuoleCoordinate(req.user)
  return ids.every((id) => mie.includes(id))
    ? true
    : 'Puoi pubblicare avvisi di ammissione solo per la scuola che coordini.'
}

export const Avvisi: CollectionConfig = {
  slug: 'avvisi',
  labels: { singular: 'Avviso', plural: 'Avvisi' },
  typescript: { interface: 'Avviso' },
  admin: {
    hidden: nascostaA('avvisi'),
    baseFilter: filtroElenco('avvisi'),
    useAsTitle: 'titolo',
    description:
      'Comunicazioni per studenti e docenti, in /avvisi e in homepage. Gli avvisi di Ammissioni vanno nella pagina Ammissioni e in /avvisi, non in homepage.',
    defaultColumns: ['titolo', 'categorie', 'pubblicatoIl', '_status'],
    group: 'Contenuti',
    listSearchableFields: ['titolo', 'sommario'],
  },
  defaultSort: '-pubblicatoIl',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    readVersions,
    read,
    create: ({ req }) => puoScrivereAvvisi(req.user),
    update: updateOrDelete,
    delete: updateOrDelete,
  },
  hooks: {
    beforeValidate: [regoleAmmissioni, firmaAutomatica],
    beforeChange: [segnaModificaNelPannello],
  },
  fields: [
    linkSulSito('/avvisi/'),
    {
      name: 'titolo',
      label: 'Titolo',
      type: 'text',
      required: true,
      maxLength: 160,
      validate: validaTitolo,
    },
    {
      name: 'sommario',
      label: 'Sommario',
      type: 'textarea',
      maxLength: 240,
      admin: {
        description:
          'Una o due frasi mostrate negli elenchi e nei risultati di Google. Se vuoto si usa l’inizio del testo.',
      },
    },
    {
      name: 'categorie',
      label: 'Categorie',
      type: 'select',
      hasMany: true,
      required: true,
      index: true,
      options: CATEGORIE_AVVISI.map((value) => ({ value, label: CATEGORIA_LABELS[value] })),
      // Nel pannello ognuno vede solo le categorie del proprio ruolo…
      filterOptions: ({ options, req }) => {
        const ok = new Set<string>(categorieConsentite(req.user))
        return options.filter((o) => ok.has(typeof o === 'string' ? o : o.value))
      },
      // …e il server rifiuta comunque le altre.
      validate: (value, { req }) => {
        if (!value || (Array.isArray(value) && value.length === 0))
          return 'Scegli almeno una categoria.'
        if (!req.user) return true
        const scelte = value as string[]
        if (scelte.includes(CATEGORIA_AMMISSIONI) && scelte.length > 1)
          return 'Ammissioni non si combina con altre categorie: toglile.'
        if (!req.user) return true
        const ok = new Set<string>(categorieConsentite(req.user))
        const vietate = scelte.filter((v) => !ok.has(v))
        return vietate.length === 0
          ? true
          : `Il tuo ruolo non può pubblicare in: ${vietate.map((v) => CATEGORIA_LABELS[v as keyof typeof CATEGORIA_LABELS] ?? v).join(', ')}.`
      },
      admin: {
        position: 'sidebar',
        description:
          'Ammissioni: solo coordinatori di scuola e vicedirezione. L’avviso compare nella pagina Ammissioni, sotto la sua scuola, e in /avvisi (non in homepage).',
      },
    },
    {
      name: 'scuole',
      label: 'Scuole',
      type: 'relationship',
      relationTo: 'scuole',
      hasMany: true,
      validate: validaScuole as never,
      // Il coordinatore, per gli avvisi di ammissione, vede solo le scuole che coordina
      filterOptions: ({ data, req }) =>
        Array.isArray(data?.categorie) &&
        data.categorie.includes(CATEGORIA_AMMISSIONI) &&
        req.user &&
        !gestisceTutteLeAmmissioni(req.user)
          ? { id: { in: scuoleCoordinate(req.user) } }
          : true,
      admin: {
        position: 'sidebar',
        description:
          'Lascia vuoto se l’avviso riguarda tutta l’Accademia. Per Ammissioni è obbligatoria (per i coordinatori si imposta da sola).',
      },
    },
    {
      // Calcolata da firmaAutomatica: nel pannello non si vede e non si sceglie
      name: 'firma',
      type: 'select',
      options: FIRME.map((value) => ({ value, label: FIRMA_LABELS[value] })),
      admin: { hidden: true, disableBulkEdit: true },
    },
    {
      name: 'firmaDocente',
      type: 'relationship',
      relationTo: 'docenti',
      admin: { hidden: true, disableBulkEdit: true },
    },
    {
      name: 'visibileFinoAl',
      label: 'Visibile fino al',
      type: 'date',
      admin: {
        position: 'sidebar',
        description:
          'Facoltativa. Dopo questo giorno l’avviso sparisce dalla pagina Ammissioni (resta in /avvisi).',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
        condition: (data) =>
          Array.isArray(data?.categorie) && data.categorie.includes(CATEGORIA_AMMISSIONI),
      },
    },
    {
      name: 'pubblicatoIl',
      label: 'Data di pubblicazione',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'd MMM yyyy, HH:mm',
          timeFormat: 'HH:mm',
          overrides: { timeCaption: 'Ora' },
        },
      },
    },
    {
      name: 'immagine',
      label: 'Immagine',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description:
          'Facoltativa. Per gli avvisi In evidenza è lo sfondo dello slider in homepage (formato orizzontale, almeno 1920 px).',
      },
    },
    { name: 'contenuto', label: 'Testo', type: 'richText' },
    {
      name: 'allegati',
      label: 'Allegati',
      type: 'array',
      labels: { singular: 'Allegato', plural: 'Allegati' },
      admin: rowLabel('nome', 'Allegato'),
      fields: [
        {
          name: 'nome',
          label: 'Nome mostrato',
          type: 'text',
          required: true,
          admin: {
            description: 'Descrivi il documento, es. “Calendario esami sessione invernale”.',
          },
        },
        { name: 'file', label: 'File', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    slugField('titolo'),
    {
      name: 'autore',
      label: 'Autore',
      type: 'relationship',
      relationTo: 'users',
      // Gli altri non possono cambiarlo né leggere gli account altrui: per loro non si controlla,
      // altrimenti non salverebbero più un avviso scritto da un collega
      validate: ((value: never, opzioni: never) =>
        isAdmin((opzioni as { req: { user?: never } }).req.user)
          ? relationship(value, opzioni)
          : true) as RelationshipFieldSingleValidation,
      // Solo chi può scrivere avvisi. Il valore già salvato resta valido anche se cambia ruolo
      filterOptions: ({ data }) => {
        const ammessi: Where[] = [
          { roles: { in: BACKEND_ROLES.filter((r) => r !== 'pinacoteca' && r !== 'dottorando') } },
        ]
        const attuale = idDi(data?.autore)
        if (attuale) ammessi.push({ id: { equals: attuale } })
        return { or: ammessi }
      },
      admin: {
        position: 'sidebar',
        // Gli altri non leggono gli account altrui: vedrebbero solo un numero
        condition: (_, __, { user }) => isAdmin(user),
        allowCreate: false,
        allowEdit: false,
        description:
          'Decide la firma sul sito: il docente con il suo nome, gli altri con il nome dell’ufficio. Puoi attribuire l’avviso a un’altra persona.',
      },
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
      hooks: {
        beforeChange: [
          ({ value, operation, req }) => {
            if (operation !== 'create' || !req.user) return value
            return isAdmin(req.user) && value ? value : req.user.id
          },
        ],
      },
    },
    campiProvenienzaWp,
  ],
}
