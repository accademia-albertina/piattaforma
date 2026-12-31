import type { PayloadRequest } from 'payload'

import { canAccessBackend, ROLE_LABELS, type Role } from '@/access/roles'
import { spedisci, type Messaggio } from '@/lib/email'
import type { User } from '@/payload-types'

const sito = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Email a chi era in attesa: un amministratore gli ha assegnato il primo ruolo. */
export function messaggioAbilitazione(
  utente: Pick<User, 'email' | 'nome' | 'cognome' | 'roles'>,
): Messaggio | null {
  const ruoli = (utente.roles ?? []) as Role[]
  if (!utente.email || !ruoli.length) return null
  const nominativo = [utente.nome, utente.cognome].filter(Boolean).join(' ').trim()
  const pannello = canAccessBackend(utente)
  return {
    to: utente.email,
    subject: 'Il tuo account è abilitato',
    contenuto: {
      occhiello: 'Area riservata',
      titolo: 'Il tuo account è abilitato',
      saluto: nominativo ? `Gentile ${nominativo},` : 'Buongiorno,',
      paragrafi: [
        pannello
          ? 'il tuo account sul sito dell’Accademia Albertina è stato abilitato: ora puoi entrare nel pannello.'
          : 'il tuo account sul sito dell’Accademia Albertina è stato abilitato: ora puoi entrare nella tua area.',
      ],
      dettagli: [
        { etichetta: 'Account', valore: utente.email },
        {
          etichetta: ruoli.length > 1 ? 'Ruoli' : 'Ruolo',
          valore: ruoli.map((r) => ROLE_LABELS[r]).join(', '),
        },
      ],
      pulsante: pannello
        ? { testo: 'Vai al pannello', url: `${sito()}/admin` }
        : { testo: 'Vai a La mia area', url: `${sito()}/la-mia-area` },
      note: [
        'Entra con “Accedi con Google” e questo stesso indirizzo.',
        ...(pannello
          ? [`Nella guida trovi le istruzioni per il tuo ruolo: ${sito()}/admin/guida`]
          : []),
      ],
    },
  }
}

/**
 * Avvisa solo al passaggio da nessun ruolo ad almeno uno, deciso da una persona dal pannello.
 * Studenti e docenti in elenco si abilitano da soli mentre entrano: a loro non serve. Gli
 * account di prova hanno indirizzi finti.
 */
export function avvisaAbilitazione(req: PayloadRequest, utente: User, prima?: User) {
  if (!req.user || !prima || prima.roles?.length || !utente.roles?.length) return
  if (utente.accountDiProva) return
  spedisci(req, messaggioAbilitazione(utente))
}
