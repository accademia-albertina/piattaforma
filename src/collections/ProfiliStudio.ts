import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

import { LIVELLI, LIVELLO_LABELS, annoAccademicoCorrente } from '@/access/corsi'
import { datiStudente, gestisceIscrizioni } from '@/access/iscrizioni'
import { nascostaA } from '@/access/pannello'
import { hasRole } from '@/access/roles'
import { erroreUtente } from '@/lib/errori'
import { isAnnoAccademico } from '@/lib/piano-studi'
import { indirizziDellaScuola } from '@/lib/piano-studi-server'
import type { ProfiloStudio, User } from '@/payload-types'

const rifiuta = (messaggio: string, status = 400): never => {
  throw erroreUtente(messaggio, status)
}

const idDi = (v: unknown) =>
  (v && typeof v === 'object' ? (v as { id: number }).id : v) as number | null | undefined

/** Uffici: tutti i profili; studente: il proprio. */
const leggiProfili: Access = ({ req }) => {
  if (!req.user) return false
  if (gestisceIscrizioni(req.user)) return true
  if (hasRole(req.user, 'studente')) return { studente: { equals: req.user.id } } satisfies Where
  return false
}

const creaProfilo: Access = ({ req }) =>
  gestisceIscrizioni(req.user) || hasRole(req.user, 'studente')

const soloUffici: FieldAccess = ({ req }) => gestisceIscrizioni(req.user)

/**
 * Profilo di studio dello studente: da qui si calcola il suo piano (src/lib/piano-studi).
 * Lo compila lo studente al primo accesso da “La mia area”; può correggerlo finché non ha
 * iscrizioni. Dopo lo cambia la segreteria, che può anche autorizzare corsi fuori piano.
 * In futuro chi crea gli account potrà compilarlo prima (“Compilato dalla segreteria”).
 */
export const ProfiliStudio: CollectionConfig = {
  slug: 'profili-studio',
  labels: { singular: 'Profilo di studio', plural: 'Profili di studio' },
  typescript: { interface: 'ProfiloStudio' },
  admin: {
    hidden: nascostaA('profili-studio'),
    useAsTitle: 'email',
    description:
      'Scuola, indirizzo e anno di immatricolazione di ogni studente: decidono a quali corsi può iscriversi. Lo studente lo compila da “La mia area”.',
    defaultColumns: ['email', 'scuola', 'indirizzo', 'immatricolazione', 'esameAScelta'],
    group: 'Iscrizioni ed esami',
    listSearchableFields: ['email', 'matricola'],
  },
  defaultSort: 'email',
  access: {
    read: leggiProfili,
    create: creaProfilo,
    // Lo studente modifica il proprio solo finché non ha iscrizioni: lo controlla l'hook
    update: leggiProfili,
    delete: ({ req }) => gestisceIscrizioni(req.user),
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        // Esame a scelta aggiornato dalle iscrizioni (src/lib/piano-studi-server): niente controlli
        if (req.context?.pianoSistema) return data
        const user = req.user as User | null
        if (!user) return rifiuta('Accedi per continuare.', 401)
        const ufficio = gestisceIscrizioni(user)
        const prima = originalDoc as ProfiloStudio | undefined

        if (!ufficio) {
          if (operation === 'create') data.studente = user.id
          if (prima?.compilatoDallaSegreteria)
            return rifiuta(
              'Il tuo profilo l’ha compilato la segreteria: per cambiarlo scrivile.',
              403,
            )
          if (operation === 'update') {
            const filtro = { studente: { equals: user.id } }
            const [corsi, esami] = await Promise.all([
              req.payload.count({ collection: 'iscrizioni-corsi', where: filtro, req }),
              req.payload.count({ collection: 'iscrizioni-esami', where: filtro, req }),
            ])
            if (corsi.totalDocs + esami.totalDocs > 0)
              return rifiuta(
                'Hai già delle iscrizioni: per cambiare scuola, indirizzo o anno scrivi alla segreteria.',
                403,
              )
          }
        }

        const studenteId = idDi(data.studente ?? prima?.studente)
        if (!studenteId) return rifiuta('Indica lo studente.')
        const studente =
          studenteId === user.id
            ? user
            : await req.payload.findByID({ collection: 'users', id: studenteId, req, depth: 0 })
        const dati = datiStudente(studente.email)
        if (!dati) return rifiuta('Il profilo di studio è solo per gli account 12345t@ o 12345b@.')

        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({
            collection: 'profili-studio',
            where: { studente: { equals: studenteId } },
            req,
            overrideAccess: true,
          })
          if (totalDocs) return rifiuta('Il profilo di studio esiste già.', 409)
        }

        const immatricolazione = (data.immatricolazione ?? prima?.immatricolazione) as string
        if (!isAnnoAccademico(immatricolazione))
          return rifiuta('Scegli l’anno accademico di immatricolazione, ad esempio 2025/2026.')
        if (Number(immatricolazione.slice(0, 4)) > Number(annoAccademicoCorrente().slice(0, 4)))
          return rifiuta('L’anno di immatricolazione non può essere nel futuro.')

        // Indirizzo: obbligatorio se la scuola ne ha per quel livello, e tra quelli dell'offerta
        const scuola = idDi(data.scuola ?? prima?.scuola)
        if (!scuola) return rifiuta('Scegli la scuola.')
        const indirizzo =
          (
            (data.indirizzo === undefined ? prima?.indirizzo : data.indirizzo) as string | null
          )?.trim() || null
        const indirizzi = await indirizziDellaScuola(
          req.payload,
          scuola,
          dati.livello,
          annoAccademicoCorrente(),
          req,
        )
        if (indirizzi.length && !indirizzo) return rifiuta('Scegli l’indirizzo della tua scuola.')
        if (indirizzo && indirizzi.length && !indirizzi.includes(indirizzo))
          return rifiuta('Questo indirizzo non c’è nella tua scuola: sceglilo dall’elenco.')

        data.livello = dati.livello
        data.matricola = dati.matricola
        data.email = studente.email
        data.indirizzo = indirizzi.length ? indirizzo : null
        return data
      },
    ],
  },
  fields: [
    {
      name: 'studente',
      label: 'Account dello studente',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      index: true,
      access: { update: soloUffici },
    },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'Email', type: 'email', admin: { readOnly: true, width: '40%' } },
        {
          name: 'matricola',
          label: 'Matricola',
          type: 'text',
          admin: { readOnly: true, width: '30%' },
        },
        {
          name: 'livello',
          label: 'Livello',
          type: 'select',
          options: LIVELLI.map((value) => ({ value, label: LIVELLO_LABELS[value] })),
          admin: {
            readOnly: true,
            width: '30%',
            description: 'Dall’email: t triennio, b biennio.',
          },
        },
      ],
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
          admin: { width: '40%' },
        },
        {
          name: 'indirizzo',
          label: 'Indirizzo',
          type: 'text',
          admin: {
            width: '30%',
            description: 'Solo se la scuola ha indirizzi, come nell’offerta formativa.',
          },
        },
        {
          name: 'immatricolazione',
          label: 'Anno di immatricolazione',
          type: 'text',
          required: true,
          admin: { width: '30%', placeholder: '2025/2026' },
        },
      ],
    },
    {
      name: 'esameAScelta',
      label: 'Esame a scelta',
      type: 'relationship',
      relationTo: 'corsi',
      access: { update: soloUffici },
      admin: {
        description:
          'Il corso fuori piano scelto dallo studente (uno per livello). Si compila da solo alla prima iscrizione fuori piano e si libera se lo studente la annulla.',
      },
    },
    {
      name: 'deroghe',
      label: 'Corsi autorizzati fuori piano',
      type: 'relationship',
      relationTo: 'corsi',
      hasMany: true,
      access: { create: soloUffici, update: soloUffici },
      admin: {
        description:
          'Corsi che lo studente può seguire anche se non sono nel suo piano, ad esempio un altro docente autorizzato dalla vicedirezione (Manifesto, Art. 20).',
      },
    },
    {
      name: 'compilatoDallaSegreteria',
      label: 'Compilato dalla segreteria',
      type: 'checkbox',
      defaultValue: false,
      access: { create: soloUffici, update: soloUffici },
      admin: {
        position: 'sidebar',
        description: 'Con la spunta lo studente non può più cambiare il profilo da solo.',
      },
    },
    {
      name: 'note',
      label: 'Note della segreteria',
      type: 'textarea',
      access: { read: soloUffici, create: soloUffici, update: soloUffici },
      admin: { position: 'sidebar' },
    },
  ],
}
