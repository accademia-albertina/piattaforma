/**
 * Elenco dei cookie e degli strumenti del sito, per categoria. È la fonte della tabella nella
 * Cookie policy (blocco “Tabella dei cookie”) e del pannello delle preferenze: se aggiungi un
 * cookie o un servizio esterno, aggiungilo qui (e, se chiede consenso, alza VERSIONE_CONSENSO).
 */
import {
  COOKIE_CONSENSO,
  GIORNI_CONSENSO,
  type CategoriaFacoltativa,
  type ServiziStatistica,
} from './regole'

export type VoceCookie = {
  nome: string
  fornitore: string
  finalita: string
  durata: string
}

export type Categoria = {
  id: 'necessari' | CategoriaFacoltativa
  titolo: string
  descrizione: string
  /** true = sempre attiva, non si può rifiutare. */
  obbligatoria: boolean
  voci: VoceCookie[]
  /** Informative dei fornitori terzi. */
  informative?: { nome: string; url: string }[]
}

const ACCADEMIA = 'Accademia Albertina (prima parte)'

// Stessi nomi di src/auth/google.ts e src/lib/drive/api.ts (moduli solo server: il test
// tests/unit/consenso.test.ts controlla che coincidano).
export const COOKIE_STATO = 'albertina-sso'
export const COOKIE_STATO_DRIVE = 'albertina-drive'

export const NECESSARI: Categoria = {
  id: 'necessari',
  titolo: 'Necessari',
  descrizione:
    'Fanno funzionare il sito: l’accesso con l’account dell’Accademia e il ricordo delle tue scelte sui cookie. Non tracciano la navigazione e non si possono disattivare.',
  obbligatoria: true,
  voci: [
    {
      nome: 'payload-token',
      fornitore: ACCADEMIA,
      finalita: 'Mantiene l’accesso dopo il login con Google (solo per chi accede).',
      durata: '8 ore',
    },
    {
      nome: COOKIE_STATO,
      fornitore: ACCADEMIA,
      finalita: 'Protegge il passaggio da Google durante l’accesso.',
      durata: '10 minuti',
    },
    {
      nome: COOKIE_CONSENSO,
      fornitore: ACCADEMIA,
      finalita: 'Ricorda le tue scelte sui cookie e la data in cui le hai fatte.',
      durata: `${GIORNI_CONSENSO / 30} mesi`,
    },
    {
      nome: 'payload-theme, payload-lng',
      fornitore: ACCADEMIA,
      finalita: 'Tema chiaro o scuro e lingua del pannello di gestione (solo personale).',
      durata: '1 anno',
    },
    {
      nome: COOKIE_STATO_DRIVE,
      fornitore: ACCADEMIA,
      finalita: 'Protegge il collegamento a Google Drive (solo amministratori).',
      durata: '10 minuti',
    },
  ],
}

export const ESTERNI: Categoria = {
  id: 'esterni',
  titolo: 'Mappe e video',
  descrizione:
    'Mappe di Google Maps e video di YouTube incorporati nelle pagine. Si caricano solo quando li apri o se scegli di mostrarli sempre: da quel momento Google può leggere e scrivere cookie e ricevere il tuo indirizzo IP.',
  obbligatoria: false,
  voci: [
    {
      nome: 'NID, AEC, SOCS e altri',
      fornitore: 'Google (Google Maps)',
      finalita: 'Funzionamento della mappa, preferenze e sicurezza; Google li usa anche per i propri scopi.',
      durata: 'fino a 13 mesi',
    },
    {
      nome: 'Archiviazione locale di YouTube',
      fornitore: 'Google (YouTube, modalità privacy avanzata)',
      finalita: 'Riproduzione del video dopo il clic su “Guarda il video”.',
      durata: 'decisa da Google',
    },
  ],
  informative: [
    { nome: 'Informativa privacy di Google', url: 'https://policies.google.com/privacy?hl=it' },
    {
      nome: 'Come Google usa i cookie',
      url: 'https://policies.google.com/technologies/cookies?hl=it',
    },
  ],
}

/** Statistiche: compaiono solo se lo strumento è configurato (NEXT_PUBLIC_GA_ID / _CLARITY_ID). */
export function statistiche(s: ServiziStatistica): Categoria | null {
  const voci: VoceCookie[] = []
  const informative: Categoria['informative'] = []
  if (s.ga) {
    voci.push(
      {
        nome: '_ga, _ga_*',
        fornitore: 'Google (Google Analytics 4)',
        finalita:
          'Conta visite e pagine viste in forma statistica. Niente pubblicità, niente Google Signals.',
        durata: '6 mesi',
      },
    )
    informative.push({
      nome: 'Google Analytics e privacy',
      url: 'https://support.google.com/analytics/answer/6004245?hl=it',
    })
  }
  if (s.clarity) {
    voci.push(
      {
        nome: '_clck',
        fornitore: 'Microsoft (Clarity)',
        finalita: 'Riconosce lo stesso browser tra una visita e l’altra, per le statistiche.',
        durata: '1 anno',
      },
      {
        nome: '_clsk',
        fornitore: 'Microsoft (Clarity)',
        finalita: 'Unisce le pagine viste nella stessa visita, per mappe di calore e registrazioni anonime.',
        durata: '1 giorno',
      },
    )
    informative.push({
      nome: 'Informativa privacy di Microsoft',
      url: 'https://www.microsoft.com/it-it/privacy/privacystatement',
    })
  }
  if (!voci.length) return null
  return {
    id: 'statistiche',
    titolo: 'Statistiche',
    descrizione:
      'Ci dicono quante persone usano il sito e dove si trovano in difficoltà, per migliorarlo. I testi dei moduli non vengono registrati. Si attivano solo con il tuo consenso.',
    obbligatoria: false,
    voci,
    informative,
  }
}

/** Tutte le categorie in uso, nell'ordine in cui si mostrano. */
export function categorie(s: ServiziStatistica): Categoria[] {
  const stat = statistiche(s)
  return [NECESSARI, ESTERNI, ...(stat ? [stat] : [])]
}
