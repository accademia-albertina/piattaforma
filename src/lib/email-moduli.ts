import type { Messaggio } from '@/lib/email'

import { etichettaTipo, paragrafiDi } from './moduli'

export type RichiestaInformazioni = {
  ufficio: { nome: string; email: string }
  nome: string
  email: string
  oggetto: string
  messaggio: string
}

/**
 * Email all'ufficio scelto nel modulo “Richiedi informazioni”: rispondendo, la risposta va
 * direttamente a chi ha scritto (Reply-To), non a noreply@.
 */
export function messaggioRichiesta(r: RichiestaInformazioni): Messaggio {
  return {
    to: r.ufficio.email,
    replyTo: r.email,
    subject: `Dal sito: ${r.oggetto}`,
    contenuto: {
      occhiello: 'Richiesta dal sito',
      titolo: r.oggetto,
      saluto: `Messaggio per ${r.ufficio.nome}:`,
      paragrafi: paragrafiDi(r.messaggio),
      dettagli: [
        { etichetta: 'Da', valore: r.nome },
        { etichetta: 'Email', valore: r.email },
      ],
      note: [
        'Scritto con il modulo della pagina Contatti del sito. Per rispondere usa “Rispondi”: la risposta va a chi ha scritto.',
      ],
    },
  }
}

export type AvvisoSegnalazione = {
  id: number | string
  tipo: string
  descrizione: string
  pagina?: string | null
  email?: string | null
  conScreenshot: boolean
}

/** Avviso a chi gestisce il sito: una nuova segnalazione da guardare nel pannello. */
export function messaggioSegnalazione(
  s: AvvisoSegnalazione,
  destinatari: string[],
  sito: string,
): Messaggio | null {
  if (!destinatari.length) return null
  const dettagli = [
    { etichetta: 'Tipo', valore: etichettaTipo(s.tipo) },
    ...(s.pagina ? [{ etichetta: 'Pagina', valore: `${sito}${s.pagina}` }] : []),
    ...(s.email ? [{ etichetta: 'Email', valore: s.email }] : []),
    ...(s.conScreenshot ? [{ etichetta: 'Screenshot', valore: 'allegato nel pannello' }] : []),
  ]
  return {
    to: destinatari.join(', '),
    ...(s.email ? { replyTo: s.email } : {}),
    subject: `Segnalazione dal sito: ${etichettaTipo(s.tipo).toLowerCase()}`,
    contenuto: {
      occhiello: 'Segnala un problema',
      titolo: 'Nuova segnalazione',
      saluto: 'Qualcuno ha segnalato un problema sul sito:',
      paragrafi: paragrafiDi(s.descrizione),
      dettagli,
      pulsante: {
        testo: 'Apri nel pannello',
        url: `${sito}/admin/collections/segnalazioni/${s.id}`,
      },
    },
  }
}
