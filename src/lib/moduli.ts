/**
 * Regole comuni ai moduli pubblici del sito: “Richiedi informazioni” (pagina Contatti) e
 * “Segnala un problema”. Niente servizi esterni né captcha: un campo nascosto che solo i
 * programmi compilano, un tempo minimo di compilazione e un limite di invii per indirizzo IP,
 * tenuto in memoria (l'IP non si salva da nessuna parte).
 */

export const EMAIL_VALIDA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Lunghezze massime dei campi di testo. */
export const MAX = { nome: 120, email: 200, oggetto: 160, messaggio: 4000, pagina: 500 } as const

/** Nome del campo trappola: nascosto a chi usa il sito, i programmi di spam lo riempiono. */
export const CAMPO_TRAPPOLA = 'sitoWeb'

/** Sotto questi millisecondi dall'apertura del modulo l'invio è di un programma, non di una persona. */
export const TEMPO_MINIMO_MS = 3000

/** Invii accettati da uno stesso indirizzo IP in un'ora, per ciascun modulo. */
export const INVII_PER_ORA = 5

/** Uffici del modulo “Richiedi informazioni” finché l'admin non li cambia nel pannello. */
export const UFFICI_PREDEFINITI: { nome: string; email: string }[] = [
  { nome: 'Segreteria didattica', email: 'didattica@albertina.academy' },
  { nome: 'Ufficio protocollo', email: 'protocollo@albertina.academy' },
  { nome: 'Ufficio Erasmus', email: 'erasmus@albertina.academy' },
  { nome: 'Biblioteca', email: 'biblioteca@albertina.academy' },
  { nome: 'Consulta degli studenti', email: 'consulta@albertina.academy' },
  { nome: 'Ufficio personale', email: 'personale@albertina.academy' },
  { nome: 'Ufficio acquisti', email: 'acquisti@albertina.academy' },
  { nome: 'Ufficio logistica, manutenzione e sicurezza', email: 'logistica@albertina.academy' },
]

/** Chi riceve le segnalazioni finché l'admin non lo cambia nel pannello. */
export const EMAIL_SEGNALAZIONI_PREDEFINITA = 'new@albertina.academy'
/** Le segnalazioni di accessibilità vanno anche al Responsabile per la Transizione Digitale (AgID). */
export const EMAIL_ACCESSIBILITA_PREDEFINITA = 'rtd@albertina.academy'

export const TIPI_SEGNALAZIONE = [
  { value: 'contenuto', label: 'Un testo o un’informazione sbagliata' },
  { value: 'link', label: 'Un link o un file che non si apre' },
  { value: 'accessibilita', label: 'Un problema di accessibilità' },
  { value: 'tecnico', label: 'Il sito non funziona come dovrebbe' },
  { value: 'altro', label: 'Altro' },
] as const
export type TipoSegnalazione = (typeof TIPI_SEGNALAZIONE)[number]['value']
export const etichettaTipo = (v: string | null | undefined) =>
  TIPI_SEGNALAZIONE.find((t) => t.value === v)?.label ?? 'Altro'

export const STATI_SEGNALAZIONE = [
  { value: 'nuova', label: 'Da guardare' },
  { value: 'in-lavorazione', label: 'In lavorazione' },
  { value: 'risolta', label: 'Risolta' },
  { value: 'scartata', label: 'Non è un problema' },
] as const
export type StatoSegnalazione = (typeof STATI_SEGNALAZIONE)[number]['value']
export const STATI_CHIUSI: StatoSegnalazione[] = ['risolta', 'scartata']

/** Mesi di conservazione di una segnalazione chiusa: poi si cancella da sola con lo screenshot. */
export const MESI_CONSERVAZIONE_SEGNALAZIONI = 12

/** Screenshot allegato a una segnalazione. */
export const SCREENSHOT = {
  maxMb: 5,
  tipi: ['image/png', 'image/jpeg', 'image/webp'],
} as const

/** Link all'informativa sui moduli (sezione comune nella privacy policy). */
export const INFORMATIVA_MODULI = '/privacy-policy#moduli-di-contatto'

/** Testo pulito: senza spazi ai lati, senza caratteri di controllo, entro la lunghezza massima. */
export function pulisci(v: unknown, max: number): string {
  if (typeof v !== 'string') return ''
  return v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max)
}

/** Una riga sola (nomi, oggetti): niente a capo, che nelle intestazioni email non vanno. */
export const riga = (v: unknown, max: number) => pulisci(v, max).replace(/\s+/g, ' ')

/** Indirizzo interno del sito (es. /avvisi/x?y), o stringa vuota se è altro. */
export function paginaInterna(v: unknown): string {
  const t = riga(v, MAX.pagina)
  return /^\/(?!\/)[^\s]*$/.test(t) ? t : ''
}

/** Paragrafi di un messaggio scritto a mano: separati dalle righe vuote, a capo singolo tenuto. */
export const paragrafiDi = (testo: string) =>
  testo
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/**
 * Indirizzo IP di chi invia. Render è dietro Cloudflare, che scrive l'indirizzo vero in
 * CF-Connecting-IP; il primo valore di X-Forwarded-For può averlo scritto chi invia, quindi si
 * usa solo dove Cloudflare non c'è. Un IPv6 vale per la sua rete /64, che è di un solo utente.
 */
export function ipDi(headers: Headers): string {
  const cloudflare = headers.get('cf-connecting-ip')?.trim()
  if (cloudflare) return reteDi(cloudflare)
  const inoltrato = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return inoltrato || headers.get('x-real-ip') || 'sconosciuto'
}

/** Prime quattro parti di un IPv6 (rete /64); un IPv4 resta com'è. */
function reteDi(ip: string): string {
  if (!ip.includes(':')) return ip
  const [prima, dopo] = ip.toLowerCase().split('::')
  const inizio = prima ? prima.split(':') : []
  const fine = dopo ? dopo.split(':') : []
  const zeri = ip.includes('::') ? Math.max(0, 8 - inizio.length - fine.length) : 0
  return [...inizio, ...Array(zeri).fill('0'), ...fine].slice(0, 4).join(':')
}

const ORA_MS = 60 * 60 * 1000
const invii = new Map<string, number[]>()

/**
 * true se l'IP può ancora inviare con questo modulo (e conta l'invio), false se ha superato il
 * limite dell'ultima ora. In memoria: un riavvio azzera i conteggi, che va bene per lo spam.
 */
export function consentiInvio(
  modulo: string,
  ip: string,
  adesso = Date.now(),
  massimo = INVII_PER_ORA,
): boolean {
  const chiave = `${modulo}:${ip}`
  const recenti = (invii.get(chiave) ?? []).filter((t) => adesso - t < ORA_MS)
  if (recenti.length >= massimo) {
    invii.set(chiave, recenti)
    return false
  }
  recenti.push(adesso)
  invii.set(chiave, recenti)
  // Pulizia delle chiavi vecchie, perché la mappa non cresca senza fine
  if (invii.size > 5000) {
    for (const [k, v] of invii) if (!v.some((t) => adesso - t < ORA_MS)) invii.delete(k)
  }
  return true
}

/** Solo per i test. */
export const azzeraLimiti = () => invii.clear()

/**
 * true se l'invio sembra di un programma: campo trappola compilato o modulo inviato troppo in
 * fretta. In quel caso si risponde “inviato” senza fare nulla, così il programma non impara.
 */
export function sembraSpam(corpo: Record<string, unknown>, adesso = Date.now()): boolean {
  if (typeof corpo[CAMPO_TRAPPOLA] === 'string' && corpo[CAMPO_TRAPPOLA].trim()) return true
  const aperto = Number(corpo.apertoIl)
  return Number.isFinite(aperto) && aperto > 0 && adesso - aperto < TEMPO_MINIMO_MS
}

/** Indirizzi email da un campo “a, b; c”: solo quelli validi, senza doppioni. */
export function indirizzi(v: string | null | undefined): string[] {
  return [
    ...new Set(
      (v ?? '')
        .split(/[,;\s]+/)
        .map((s) => s.trim().toLowerCase())
        .filter((s) => EMAIL_VALIDA.test(s)),
    ),
  ]
}
