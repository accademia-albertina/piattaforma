/**
 * Link verso altri siti: si aprono in una nuova scheda (roadmap, voce 19), con
 * `rel="noopener noreferrer"` e un avviso per chi usa un lettore di schermo (WCAG G201).
 * Restano nella stessa scheda i link del sito, anche scritti per intero, e quelli al vecchio
 * sito WordPress, che al lancio rimanda qui con i redirect.
 */

/** Domini che sono "il sito" (oltre all'indirizzo in NEXT_PUBLIC_SERVER_URL). */
const DOMINI_DEL_SITO = [
  'albertina.academy',
  'albertina-academy.it',
  'albertina-anteprima.onrender.com',
]

const delSito = (host: string) => {
  const h = host.toLowerCase().replace(/^www\./, '')
  return DOMINI_DEL_SITO.includes(h)
}

/** L'indirizzo porta a un altro sito (http/https, anche senza protocollo: //esempio.it/…)? */
export function linkEsterno(href: string | null | undefined): boolean {
  if (!href || !/^(?:https?:)?\/\//i.test(href)) return false
  try {
    const url = new URL(href.startsWith('//') ? `https:${href}` : href)
    if (delSito(url.hostname)) return false
    const sito = process.env.NEXT_PUBLIC_SERVER_URL
    if (sito && url.host === new URL(sito).host) return false
    return true
  } catch {
    return false
  }
}

/** Attributi del tag <a> per un link a un altro sito. */
export const ATTRIBUTI_ESTERNO = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Testo per i lettori di schermo, da mettere in fondo all'etichetta del link. */
export const AVVISO_NUOVA_SCHEDA = ' (si apre in una nuova scheda)'
