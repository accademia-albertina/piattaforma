/**
 * Indirizzi delle pagine con un percorso proprio (non in Pagine). Regola di Fede (2026-12-22):
 * l’indirizzo segue la sezione del menu, quindi tutto ciò che sta sotto Didattica comincia con
 * /didattica/, le schede singole comprese (/didattica/corsi/<slug>).
 *
 * Nessuna dipendenza: lo usano anche next.config.ts (redirect) e i seed. Per un link interno
 * usa sempre questi costruttori, non stringhe scritte a mano.
 */

export const PERCORSI = {
  scuole: '/didattica/scuole',
  corsi: '/didattica/corsi',
  docenti: '/didattica/docenti',
  calendari: '/didattica/calendari',
  esami: '/didattica/esami',
  prenotaSegreteria: '/studente/segreteria-didattica/prenota',
  disdiciSegreteria: '/studente/segreteria-didattica/prenota/disdici',
  /** Riservato a chi ha un account: niente motori di ricerca né ricerca interna. */
  archivioTesi: '/studente/tesi/archivio',
  /** Consegna della tesi da parte dello studente (una volta sola). */
  consegnaTesi: '/studente/tesi/consegna',
  avvisi: '/avvisi',
  albo: '/albo',
  trasparenza: '/amministrazione-trasparente',
  dottorandi: '/dottorati/albertina/dottorandi',
  albertinaPress: '/accademia/albertina-press',
  /** Il tour a 360° di tour.albertina-academy.it, incorporato nel sito. */
  virtualTour: '/accademia/virtual-tour',
  domande: '/domande-frequenti',
  contatti: '/contatti',
  segnalaProblema: '/contatti/segnala-un-problema',
  /** Fuori dal menu: link in fondo al footer, come il Design System. */
  statoSito: '/stato',
  /** Fuori dal menu: link in fondo al footer. Stesso indirizzo della pagina del sito WordPress. */
  crediti: '/crediti',
  presentazione: '/crediti/presentazione',
} as const

export const percorsoScuola = (slug: string | null | undefined) =>
  `${PERCORSI.scuole}/${slug ?? ''}`
export const percorsoCorso = (slug: string | null | undefined) => `${PERCORSI.corsi}/${slug ?? ''}`
export const percorsoDocente = (slug: string | null | undefined) =>
  `${PERCORSI.docenti}/${slug ?? ''}`
export const percorsoCalendario = (slug: string | null | undefined) =>
  `${PERCORSI.calendari}/${slug ?? ''}`
export const percorsoTesi = (slug: string | null | undefined) =>
  `${PERCORSI.archivioTesi}/${slug ?? ''}`
export const percorsoAvviso = (slug: string | null | undefined) =>
  `${PERCORSI.avvisi}/${slug ?? ''}`

export const percorsoDomanda = (slug: string | null | undefined) =>
  `${PERCORSI.domande}#${slug ?? ''}`

/** “Segnala un problema” con la pagina di provenienza (e il tipo) già compilati. */
export const percorsoSegnala = (da?: string | null, tipo?: string) => {
  const q = new URLSearchParams()
  if (da) q.set('da', da)
  if (tipo) q.set('tipo', tipo)
  const s = q.toString()
  return s ? `${PERCORSI.segnalaProblema}?${s}` : PERCORSI.segnalaProblema
}

/**
 * Vecchi indirizzi della piattaforma → nuovi (prefissi: valgono anche per le schede sotto).
 * Servono ai redirect permanenti e alla correzione dei link già salvati nel database.
 */
export const SPOSTAMENTI: readonly (readonly [vecchio: string, nuovo: string])[] = [
  ['/scuole', PERCORSI.scuole],
  ['/corsi', PERCORSI.corsi],
  ['/docenti', PERCORSI.docenti],
  ['/calendari', PERCORSI.calendari],
  ['/esami', PERCORSI.esami],
  ['/prenotazioni-segreteria', PERCORSI.prenotaSegreteria],
]

/** Pagine del sito attuale spostate o con un indirizzo vecchio ancora linkato (next.config.ts). */
export const REDIRECT_PERMANENTI: Record<string, string> = {
  '/didattica/orario-lezioni': PERCORSI.calendari,
  '/orario-lezioni': PERCORSI.calendari,
  '/calendario': PERCORSI.calendari,
  // Pagine del sito attuale spostate o con un indirizzo vecchio ancora linkato
  '/troubleshooting': '/assistenza',
  '/faq': PERCORSI.domande,
  '/outgoing': '/erasmus/mobilita-studenti',
  '/incoming': '/erasmus/incoming-students',
  '/docenti-e-staff': '/erasmus/mobilita-docenti-staff',
  '/bandi-erasmus': '/erasmus/bandi',
  '/erasmus/bandi-erasmus': '/erasmus/bandi',
  '/studente/trasferimenti': '/didattica/trasferimenti',
  '/didattica/ammissioni-e-iscrizioni': '/didattica/ammissioni',
  '/didattica/segreteria': '/studente/segreteria-didattica',
  '/privacy': '/privacy-policy',
  '/cookie': '/cookie-policy',
  '/note-legali': '/termini-e-condizioni',
  // Sezione dell’Albo con un nome diverso su WordPress
  '/albo/bandi-di-gara-e-avvisi': '/albo/bandi-di-gara',
}

/** Piani di studio oscurata (Fede 2026-11-18): i piani sono nelle pagine delle scuole. */
export const REDIRECT_TEMPORANEI: Record<string, string> = {
  '/didattica/piani-di-studio': PERCORSI.scuole,
}

/** Indirizzi che rimandano altrove: non vanno nella sitemap. */
export const REINDIRIZZATI: ReadonlySet<string> = new Set([
  ...Object.keys(REDIRECT_PERMANENTI),
  ...Object.keys(REDIRECT_TEMPORANEI),
])

/** Indirizzo del tour a 360°, su un hosting a parte: i suoi file non pesano sulla piattaforma. */
export const URL_TOUR = 'https://tour.albertina-academy.it/'

/** Vero per la pagina iniziale del tour esterno (non per i link a un punto preciso del tour). */
export const isTourEsterno = (url: string) =>
  /^https?:\/\/tour\.albertina-academy\.it\/?$/.test(url.trim())

/** Dove porta l’invito al tour: alla pagina del sito, o all’indirizzo scelto nel pannello se diverso. */
export const hrefTour = (url: string) => (isTourEsterno(url) ? PERCORSI.virtualTour : url)

/**
 * Indirizzo aggiornato di un link interno relativo (con eventuali ?query e #ancora), o null se
 * non è un vecchio indirizzo. I link assoluti a albertina-academy.it sono indirizzi di
 * WordPress: li traduce src/lib/redirect-wp. Fa eccezione il tour, che ora ha una pagina sul sito.
 */
export function percorsoAggiornato(url: string): string | null {
  if (isTourEsterno(url)) return PERCORSI.virtualTour
  const m = /^(\/[^?#]*)([?#].*)?$/.exec(url.trim())
  if (!m) return null
  const [, percorso, resto = ''] = m
  const p = percorso.replace(/\/+$/, '') || '/'
  for (const [vecchio, nuovo] of SPOSTAMENTI) {
    if (p === vecchio || p.startsWith(`${vecchio}/`)) {
      return `${nuovo}${p.slice(vecchio.length)}${resto}`
    }
  }
  return null
}
