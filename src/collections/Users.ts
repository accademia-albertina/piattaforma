import { nascostaA } from '@/access/pannello'
import { APIError, type Access, type CollectionConfig, type FieldAccess } from 'payload'

import { endpointsGoogle } from '@/auth/endpoints'
import { ssoAttivo } from '@/auth/google'
import {
  ROLES,
  ROLE_LABELS,
  canAccessBackend,
  ePersonale,
  defaultRolesForEmail,
  hasRole,
  isAdmin,
  puoUsareLaPassword,
} from '@/access/roles'
import { archivioTesiAperto } from '@/access/tesi'
import { accessoScaduto } from '@/lib/account-studenti-server'
import { avvisaAbilitazione } from '@/lib/email-account'
import { assicuraProfiloDocente } from '@/lib/profilo-docente'
import { collegaProfiloDottorando } from '@/lib/profilo-dottorando'
import type { User } from '@/payload-types'

const adminOnly: Access = ({ req }) => isAdmin(req.user)

/** Admin vede tutti, gli altri solo se stessi. */
const adminOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (isAdmin(req.user)) return true
  return { id: { equals: req.user.id } }
}

const adminOnlyField: FieldAccess = ({ req }) => isAdmin(req.user)

/** Nome e cognome finiscono negli elenchi dei docenti: lo studente non li cambia da solo. */
const campoPersonale: FieldAccess = ({ req }) => ePersonale(req.user)

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utente', plural: 'Utenti' },
  admin: {
    hidden: nascostaA('users'),
    useAsTitle: 'email',
    description: 'Chi entra nel pannello e con quali ruoli.',
    defaultColumns: ['email', 'nome', 'cognome', 'roles'],
    group: 'Sistema',
  },
  // Accesso con Google Workspace (src/auth): /api/users/google. Email e password restano per
  // gli account di servizio e finché le credenziali Google non sono configurate.
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // Una richiesta di nuova password ogni 5 minuti per account
    forgotPassword: { minRequestInterval: 5 * 60 * 1000 },
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  endpoints: endpointsGoogle,
  access: {
    admin: ({ req }) => canAccessBackend(req.user),
    create: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: adminOnly,
    unlock: adminOnly,
  },
  hooks: {
    // Chi entra solo con Google non riceve l'email per la password: non gli servirebbe. La
    // risposta resta uguale, per non dire quali account esistono.
    beforeOperation: [
      async ({ args, operation, req }) => {
        if (operation !== 'forgotPassword' || !ssoAttivo()) return args
        const email = (args as { data?: { email?: unknown } }).data?.email
        const { docs } = await req.payload.find({
          collection: 'users',
          where: {
            email: {
              equals: String(email ?? '')
                .trim()
                .toLowerCase(),
            },
          },
          limit: 1,
          depth: 0,
          overrideAccess: true,
          req,
        })
        return puoUsareLaPassword(docs[0]) ? args : { ...args, disableEmail: true }
      },
    ],
    // Con Google configurato, la password vale solo per gli admin (accesso di emergenza) e per
    // gli account di prova. L'accesso con Google non passa da qui: apre la sessione direttamente
    // (src/auth/sessione.ts).
    beforeLogin: [
      async ({ user, req }) => {
        if (ssoAttivo() && !puoUsareLaPassword(user)) {
          throw new APIError(
            'Usa “Accedi con Google” con il tuo account @albertina.academy.',
            403,
            { motivo: 'solo-google' }, // con data il messaggio arriva al modulo di accesso
            true,
          )
        }
        // Vale solo se la scadenza è accesa in “Account degli studenti”
        if (await accessoScaduto(req.payload, user as User, req)) {
          throw new APIError(
            'Il tuo accesso è scaduto. Se studi ancora in Accademia scrivi alla segreteria didattica.',
            403,
            { motivo: 'account-scaduto' },
            true,
          )
        }
        return user
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        // Il primo utente creato (bootstrap) è amministratore.
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) {
          data.roles = ['admin']
        } else if (data.email && !data.roles?.length) {
          data.roles = defaultRolesForEmail(data.email)
        }
        return data
      },
    ],
    // Account cancellato (es. studente dopo la tesi): via anche il suo profilo di studio
    beforeDelete: [
      async ({ id, req }) => {
        await req.payload.delete({
          collection: 'profili-studio',
          where: { studente: { equals: id } },
          req,
          overrideAccess: true,
        })
      },
    ],
    // Ruolo Docente assegnato (o account creato già docente): profilo pubblico garantito.
    // Il dottorando viene collegato al suo profilo, se c'è: a crearlo è la vicedirezione.
    // Chi era in attesa riceve un'email quando gli viene dato il primo ruolo.
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const era = (previousDoc as User | undefined)?.roles?.includes('docente')
        // Solo quando il ruolo lo assegna una persona (pannello o API): import e script restano fuori
        if (req.user && doc.roles?.includes('docente') && !era) {
          await assicuraProfiloDocente(req.payload, doc as User, req)
        }
        if (req.user && doc.roles?.includes('dottorando')) {
          await collegaProfiloDottorando(req.payload, doc as User, req)
        }
        if (operation === 'update') avvisaAbilitazione(req, doc as User, previousDoc as User)
        return doc
      },
    ],
  },
  fields: [
    {
      // Occhio sulla password; con Google attivo il pulsante «Cambia password» resta solo
      // dove la password serve davvero (admin e account di prova)
      name: 'gestionePassword',
      type: 'ui',
      admin: {
        components: {
          Field: {
            path: '/components/admin/GestionePassword',
            clientProps: { soloGoogle: ssoAttivo() },
          },
        },
      },
    },
    {
      // Dall'email dipendono matricola, livello e collegamento con Google: la cambia solo un admin.
      // Il resto del campo (obbligatorio, unico) lo mette Payload.
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      access: { update: adminOnlyField },
    },
    { name: 'nome', type: 'text', access: { update: campoPersonale } },
    { name: 'cognome', type: 'text', access: { update: campoPersonale } },
    {
      name: 'roles',
      label: 'Ruoli',
      type: 'select',
      hasMany: true,
      saveToJWT: true,
      options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
      access: {
        create: adminOnlyField,
        update: adminOnlyField,
      },
      admin: {
        description:
          'Solo un amministratore può assegnare o togliere ruoli. Al primo ruolo la persona riceve un’email che la avvisa.',
      },
    },
    {
      name: 'supervisoreTesi',
      label: 'Supervisore dell’archivio tesi',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: adminOnlyField,
        update: adminOnlyField,
      },
      admin: {
        position: 'sidebar',
        description: 'Vede e cura l’archivio tesi. Per ora l’archivio è riservato ai supervisori.',
      },
    },
    {
      // Non salvato: dice al menu del sito se mostrare «Archivio tesi» a questo utente
      // (supervisore, oppure archivio aperto a tutti gli account)
      name: 'vedeArchivioTesi',
      type: 'checkbox',
      virtual: true,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
      hooks: {
        afterRead: [
          async ({ data, req }) =>
            Boolean(data?.supervisoreTesi) ||
            (Boolean(data?.id) && (await archivioTesiAperto(req.payload))),
        ],
      },
    },
    {
      name: 'accountDiProva',
      label: 'Account di prova',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: adminOnlyField,
        read: adminOnlyField,
        update: adminOnlyField,
      },
      admin: {
        position: 'sidebar',
        description:
          'Entra con email e password invece che con Google, per vedere il sito come uno studente o un docente. Solo per account finti.',
      },
    },
    {
      name: 'accessoFinoAl',
      label: 'Accesso fino al',
      type: 'date',
      access: {
        create: adminOnlyField,
        read: adminOnlyField,
        update: adminOnlyField,
      },
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.roles?.includes('studente')),
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description:
          'Proroga per questo studente: vale al posto della scadenza calcolata dall’anno di immatricolazione. Vuoto: regola normale.',
      },
    },
    {
      // Non salvato: si ricalcola a ogni accesso, così se la vicedirezione cambia il
      // coordinatore di una scuola il permesso sugli avvisi di ammissione passa da solo.
      name: 'scuoleCoordinate',
      type: 'number',
      hasMany: true,
      virtual: true,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
      hooks: {
        afterRead: [
          async ({ data, req }) => {
            if (!data?.id || !hasRole(data as { roles?: string[] }, 'docente')) return []
            // Solo per chi sta entrando (req.user non c'è ancora) o legge sé stesso:
            // gli elenchi degli utenti non pagano una query per riga.
            if (req.user && req.user.id !== data.id) return []
            const { docs } = await req.payload.find({
              collection: 'scuole',
              where: { 'coordinatoreScuola.account': { equals: data.id } },
              depth: 0,
              limit: 20,
              pagination: false,
              overrideAccess: true,
              select: {},
            })
            return docs.map((d) => d.id)
          },
        ],
      },
    },
  ],
}
