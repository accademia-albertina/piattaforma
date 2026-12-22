import type { GlobalConfig, PayloadRequest, TextFieldSingleValidation } from 'payload'

import { nascostaA, vedeSezione } from '@/access/pannello'
import { rowLabel } from '@/fields/rowLabel'
import { spedisci } from '@/lib/email'
import { messaggioRichiesta } from '@/lib/email-moduli'
import {
  EMAIL_ACCESSIBILITA_PREDEFINITA,
  EMAIL_SEGNALAZIONI_PREDEFINITA,
  EMAIL_VALIDA,
  MAX,
  UFFICI_PREDEFINITI,
  consentiInvio,
  indirizzi,
  ipDi,
  pulisci,
  riga,
  sembraSpam,
} from '@/lib/moduli'

const email: TextFieldSingleValidation = (v) =>
  !v || EMAIL_VALIDA.test(v.trim()) ? true : 'Scrivi un indirizzo email valido.'

const elencoEmail: TextFieldSingleValidation = (v) =>
  !v || indirizzi(v).length > 0 ? true : 'Scrivi almeno un indirizzo email valido.'

export type ImpostazioniModuli = {
  uffici: { id: string; nome: string; email: string }[]
  segnalazioni: string[]
  accessibilita: string[]
}

/**
 * Impostazioni lette dai moduli. Con il globale mai salvato valgono i predefiniti, così i
 * moduli funzionano dal primo giorno.
 */
export async function leggiModuli(
  payload: PayloadRequest['payload'],
  req?: PayloadRequest,
): Promise<ImpostazioniModuli> {
  const g = await payload.findGlobal({
    slug: 'moduli-contatto',
    depth: 0,
    overrideAccess: true,
    req,
  })
  const uffici = (g.uffici ?? [])
    .filter((u) => u.nome?.trim() && EMAIL_VALIDA.test(u.email?.trim() ?? ''))
    // L'id è il nome: stabile anche quando il globale non è mai stato salvato (le righe
    // predefinite non hanno un id fisso) e dopo un riordino fatto nel pannello
    .map((u) => ({ id: u.nome.trim(), nome: u.nome.trim(), email: u.email.trim() }))
  const segnalazioni = indirizzi(g.emailSegnalazioni)
  return {
    uffici: uffici.length
      ? uffici
      : UFFICI_PREDEFINITI.map((u) => ({ ...u, id: u.nome })),
    segnalazioni: g.emailSegnalazioni ? segnalazioni : [EMAIL_SEGNALAZIONI_PREDEFINITA],
    accessibilita: g.emailAccessibilita
      ? indirizzi(g.emailAccessibilita)
      : [EMAIL_ACCESSIBILITA_PREDEFINITA],
  }
}

const json = (dati: unknown, status = 200) => Response.json(dati, { status })
const errore = (message: string, status = 400) => json({ errors: [{ message }] }, status)

/**
 * Uffici a cui si scrive dal modulo “Richiedi informazioni” (pagina Contatti) e a chi arrivano
 * le segnalazioni. Solo admin.
 */
export const ModuliContatto: GlobalConfig = {
  slug: 'moduli-contatto',
  label: 'Moduli di contatto',
  admin: {
    hidden: nascostaA('moduli-contatto'),
    group: 'Impostazioni',
    description:
      'Gli uffici del modulo “Richiedi informazioni” della pagina Contatti e chi riceve le segnalazioni dei problemi del sito.',
  },
  access: {
    read: ({ req }) => vedeSezione(req.user, 'moduli-contatto'),
    update: ({ req }) => vedeSezione(req.user, 'moduli-contatto'),
  },
  endpoints: [
    {
      // Modulo “Richiedi informazioni”: niente si salva, parte un'email all'ufficio scelto
      // (resta solo nel registro “Email inviate”, 30 giorni).
      path: '/invia',
      method: 'post',
      handler: async (req) => {
        const corpo = ((await req.json?.().catch(() => ({}))) ?? {}) as Record<string, unknown>
        if (sembraSpam(corpo)) return json({ ok: true })
        if (!consentiInvio('contatti', ipDi(req.headers))) {
          return errore(
            'Hai già inviato diversi messaggi nell’ultima ora. Riprova più tardi o scrivi direttamente all’ufficio.',
            429,
          )
        }
        const nome = riga(corpo.nome, MAX.nome)
        const mail = riga(corpo.email, MAX.email).toLowerCase()
        const oggetto = riga(corpo.oggetto, MAX.oggetto)
        const messaggio = pulisci(corpo.messaggio, MAX.messaggio)
        if (!nome || !mail || !oggetto || !messaggio) {
          return errore('Compila tutti i campi: nome, email, oggetto e messaggio.')
        }
        if (!EMAIL_VALIDA.test(mail)) return errore('L’indirizzo email non è valido.')
        const { uffici } = await leggiModuli(req.payload, req)
        const ufficio = uffici.find((u) => u.id === riga(corpo.ufficio, MAX.nome))
        if (!ufficio) return errore('Scegli l’ufficio a cui scrivere.')
        spedisci(req, messaggioRichiesta({ ufficio, nome, email: mail, oggetto, messaggio }))
        return json({ ok: true, ufficio: ufficio.nome })
      },
    },
  ],
  fields: [
    {
      name: 'uffici',
      label: 'Uffici del modulo “Richiedi informazioni”',
      labels: { singular: 'Ufficio', plural: 'Uffici' },
      type: 'array',
      defaultValue: UFFICI_PREDEFINITI,
      admin: {
        ...rowLabel('nome', 'Ufficio'),
        description:
          'Chi scrive dalla pagina Contatti sceglie uno di questi uffici: il messaggio arriva alla sua email, e rispondendo si risponde a chi ha scritto. Vuoto = elenco predefinito.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'nome',
              label: 'Ufficio',
              type: 'text',
              required: true,
              maxLength: 80,
              admin: { width: '50%' },
            },
            {
              name: 'email',
              label: 'Email',
              type: 'text',
              required: true,
              validate: email,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'emailSegnalazioni',
      label: 'Chi riceve le segnalazioni',
      type: 'text',
      defaultValue: EMAIL_SEGNALAZIONI_PREDEFINITA,
      validate: elencoEmail,
      admin: {
        description:
          'Uno o più indirizzi separati da virgola. Ricevono un’email a ogni segnalazione; l’elenco completo è in Segnalazioni.',
      },
    },
    {
      name: 'emailAccessibilita',
      label: 'Chi riceve anche le segnalazioni di accessibilità',
      type: 'text',
      defaultValue: EMAIL_ACCESSIBILITA_PREDEFINITA,
      validate: elencoEmail,
      admin: {
        description:
          'Per le linee guida AgID le segnalazioni di accessibilità arrivano al Responsabile per la Transizione Digitale.',
      },
    },
  ],
}
