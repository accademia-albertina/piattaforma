import {
  addDataAndFileToRequest,
  type CollectionConfig,
  type Field,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { nascostaA, vedeSezione } from '@/access/pannello'
import { linkSulSito } from '@/fields/linkSulSito'
import { leggiModuli } from '@/globals/ModuliContatto'
import { spedisci } from '@/lib/email'
import { messaggioSegnalazione } from '@/lib/email-moduli'
import {
  EMAIL_VALIDA,
  MAX,
  MESI_CONSERVAZIONE_SEGNALAZIONI,
  SCREENSHOT,
  STATI_CHIUSI,
  STATI_SEGNALAZIONE,
  TIPI_SEGNALAZIONE,
  consentiInvio,
  ipDi,
  paginaInterna,
  pulisci,
  riga,
  sembraSpam,
  type StatoSegnalazione,
} from '@/lib/moduli'
import { sito } from '@/lib/sportello'

const vuoto = (v: unknown) => v === undefined || v === null || v === ''

/** Campo in sola lettura nella colonna laterale, nascosto se vuoto. */
function campoLaterale(name: 'nome' | 'email' | 'utente' | 'browser' | 'chiusaIl'): Field {
  const admin = {
    readOnly: true,
    position: 'sidebar' as const,
    condition: (data: Record<string, unknown>) => !vuoto(data?.[name]),
  }
  switch (name) {
    case 'nome':
      return { name, label: 'Nome', type: 'text', access: { update: () => false }, admin }
    case 'email':
      return {
        name,
        label: 'Email per la risposta',
        type: 'email',
        access: { update: () => false },
        admin,
      }
    case 'utente':
      return {
        name,
        label: 'Account',
        type: 'relationship',
        relationTo: 'users',
        access: { update: () => false },
        admin,
      }
    case 'browser':
      return { name, label: 'Browser', type: 'text', access: { update: () => false }, admin }
    case 'chiusaIl':
      return {
        name,
        label: 'Chiusa il',
        type: 'date',
        admin: {
          ...admin,
          date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy, HH:mm' },
        },
      }
  }
}

const gestisce = ({ req }: { req: PayloadRequest }) => vedeSezione(req.user, 'segnalazioni')

const json = (dati: unknown, status = 200) => Response.json(dati, { status })
const errore = (message: string, status = 400) => json({ errors: [{ message }] }, status)

const riassunto = (testo: string) => {
  const t = testo.replace(/\s+/g, ' ').trim()
  return t.length > 80 ? `${t.slice(0, 79)}…` : t
}

let ultimaPulizia = 0

/** Cancella le segnalazioni chiuse da più di 12 mesi, con i loro screenshot. */
export async function puliziaSegnalazioni(payload: Payload, adesso = new Date()) {
  const limite = new Date(adesso)
  limite.setMonth(limite.getMonth() - MESI_CONSERVAZIONE_SEGNALAZIONI)
  const { docs } = await payload.delete({
    collection: 'segnalazioni',
    where: { chiusaIl: { less_than: limite.toISOString() } },
    depth: 0,
    overrideAccess: true,
  })
  ultimaPulizia = adesso.getTime()
  return docs.length
}

type Corpo = Record<string, unknown>

/** Dati del modulo: JSON, oppure multipart quando c'è uno screenshot. */
async function leggiModulo(req: PayloadRequest): Promise<Corpo> {
  if (req.headers.get('content-type')?.includes('multipart/form-data')) {
    await addDataAndFileToRequest(req)
    return (req.data ?? {}) as Corpo
  }
  return ((await req.json?.().catch(() => ({}))) ?? {}) as Corpo
}

/**
 * “Segna­la un problema”: chi visita il sito segnala un errore (testo, link, accessibilità…),
 * gli admin lo vedono qui e lo chiudono. Le chiuse si cancellano da sole dopo 12 mesi.
 */
export const Segnalazioni: CollectionConfig = {
  slug: 'segnalazioni',
  labels: { singular: 'Segnalazione', plural: 'Segnalazioni' },
  typescript: { interface: 'Segnalazione' },
  admin: {
    hidden: nascostaA('segnalazioni'),
    group: 'Sistema',
    useAsTitle: 'riassunto',
    description: `I problemi del sito segnalati dai visitatori con “Segnala un problema”. Le segnalazioni chiuse si cancellano da sole dopo ${MESI_CONSERVAZIONE_SEGNALAZIONI} mesi.`,
    defaultColumns: ['riassunto', 'tipo', 'pagina', 'stato', 'createdAt'],
    listSearchableFields: ['riassunto', 'descrizione', 'pagina', 'email'],
  },
  defaultSort: '-createdAt',
  access: {
    read: gestisce,
    // Si creano solo dal modulo del sito (endpoint /invia), mai a mano dal pannello
    create: () => false,
    update: gestisce,
    delete: gestisce,
  },
  endpoints: [
    {
      path: '/invia',
      method: 'post',
      handler: async (req) => {
        if (!consentiInvio('segnalazioni', ipDi(req.headers))) {
          return errore(
            'Hai già inviato diverse segnalazioni nell’ultima ora. Riprova più tardi.',
            429,
          )
        }
        // Prima di leggere il corpo: il file finisce in memoria
        const multipart = req.headers.get('content-type')?.includes('multipart/form-data')
        const peso = req.headers.get('content-length')
        if (multipart && (!peso || Number(peso) > (SCREENSHOT.maxMb + 1) * 1024 * 1024)) {
          return errore(`Lo screenshot pesa troppo: il massimo è ${SCREENSHOT.maxMb} MB.`, 413)
        }
        const corpo = await leggiModulo(req)
        if (sembraSpam(corpo)) return json({ ok: true })
        const tipo = TIPI_SEGNALAZIONE.find((t) => t.value === corpo.tipo)?.value
        if (!tipo) return errore('Scegli che tipo di problema hai trovato.')
        const descrizione = pulisci(corpo.descrizione, MAX.messaggio)
        if (descrizione.length < 5) return errore('Descrivi il problema in poche parole.')
        const email = riga(corpo.email, MAX.email).toLowerCase()
        if (email && !EMAIL_VALIDA.test(email)) return errore('L’indirizzo email non è valido.')
        const file = req.file
        if (file) {
          if (!(SCREENSHOT.tipi as readonly string[]).includes(file.mimetype)) {
            return errore('Lo screenshot deve essere un’immagine PNG, JPEG o WebP.')
          }
          if (file.size > SCREENSHOT.maxMb * 1024 * 1024) {
            return errore(`Lo screenshot pesa troppo: il massimo è ${SCREENSHOT.maxMb} MB.`, 413)
          }
        }
        const schermata = file
          ? await req.payload.create({
              collection: 'allegati-segnalazioni',
              data: {},
              file,
              overrideAccess: true,
              req,
            })
          : null
        const doc = await req.payload.create({
          collection: 'segnalazioni',
          data: {
            stato: 'nuova',
            tipo,
            descrizione,
            pagina: paginaInterna(corpo.pagina) || undefined,
            nome: riga(corpo.nome, MAX.nome) || undefined,
            email: email || undefined,
            utente: req.user?.collection === 'users' ? req.user.id : undefined,
            schermata: schermata?.id,
            browser: riga(req.headers.get('user-agent'), 300) || undefined,
          },
          overrideAccess: true,
          req,
        })
        const imp = await leggiModuli(req.payload, req)
        const destinatari = [
          ...new Set([...imp.segnalazioni, ...(tipo === 'accessibilita' ? imp.accessibilita : [])]),
        ]
        spedisci(
          req,
          messaggioSegnalazione({ ...doc, conScreenshot: Boolean(schermata) }, destinatari, sito()),
        )
        // Al massimo una volta al giorno: via le segnalazioni chiuse scadute
        if (Date.now() - ultimaPulizia > 24 * 60 * 60 * 1000) {
          void puliziaSegnalazioni(req.payload).catch((e) =>
            req.payload.logger.error(`Pulizia segnalazioni non riuscita: ${(e as Error).message}`),
          )
        }
        return json({ ok: true })
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (typeof data.descrizione === 'string') data.riassunto = riassunto(data.descrizione)
        const stato = (data.stato ?? originalDoc?.stato) as StatoSegnalazione | undefined
        const chiusa = stato ? STATI_CHIUSI.includes(stato) : false
        if (chiusa && !originalDoc?.chiusaIl && !data.chiusaIl)
          data.chiusaIl = new Date().toISOString()
        if (!chiusa) data.chiusaIl = null
        return data
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const id = typeof doc.schermata === 'object' ? doc.schermata?.id : doc.schermata
        if (!id) return
        await req.payload
          .delete({ collection: 'allegati-segnalazioni', id, overrideAccess: true, req })
          .catch(() => undefined)
      },
    ],
  },
  fields: [
    // “Vedi sul sito” apre la pagina segnalata
    linkSulSito('', 'pagina'),
    { name: 'riassunto', type: 'text', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        {
          name: 'stato',
          label: 'Stato',
          type: 'select',
          required: true,
          defaultValue: 'nuova',
          options: STATI_SEGNALAZIONE.map((s) => ({ ...s })),
          admin: { width: '50%', isClearable: false },
        },
        {
          name: 'tipo',
          label: 'Tipo di problema',
          type: 'select',
          required: true,
          options: TIPI_SEGNALAZIONE.map((t) => ({ ...t })),
          access: { update: () => false },
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'descrizione',
      label: 'Cosa è stato segnalato',
      type: 'textarea',
      required: true,
      access: { update: () => false },
      admin: { readOnly: true },
    },
    {
      name: 'pagina',
      label: 'Pagina',
      type: 'text',
      access: { update: () => false },
      admin: { readOnly: true, description: 'Dove si trovava chi ha segnalato.' },
    },
    {
      name: 'schermata',
      label: 'Screenshot',
      type: 'upload',
      relationTo: 'allegati-segnalazioni',
      access: { update: () => false },
      admin: { readOnly: true, condition: (data) => Boolean(data?.schermata) },
    },
    {
      name: 'note',
      label: 'Note interne',
      type: 'textarea',
      admin: { description: 'Cosa si è fatto. Le vede solo chi gestisce il sito.' },
    },
    // Colonna laterale: chi ha segnalato (i campi vuoti non compaiono)
    ...(['nome', 'email', 'utente', 'browser', 'chiusaIl'] as const).map((name) =>
      campoLaterale(name),
    ),
  ],
}
