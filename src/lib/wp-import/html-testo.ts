/**
 * Pulizia dell'HTML importato da WordPress.
 *
 * Una sola passata di `replace` non basta: da `<scr<script>ipt>` togliendo il tag
 * interno resta `<script>`. Qui si ripete finché il testo non cambia più.
 */

/** Ripete la sostituzione finché il risultato non cambia. */
function finoAStabile(s: string, re: RegExp, con = '') {
  let prima: string
  do {
    prima = s
    s = s.replace(re, con)
  } while (s !== prima)
  return s
}

/** Toglie tutti i tag HTML. */
export const togliTag = (s: string) => finoAStabile(s, /<[^>]*>/g)

/** Toglie i commenti HTML. */
export const togliCommenti = (s: string) => finoAStabile(s, /<!--[\s\S]*?-->/g)

const ENTITA: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

/**
 * Decodifica le entità HTML in una sola passata, così `&amp;lt;` diventa `&lt;`
 * e non `<` (niente doppia decodifica).
 */
export function decodificaEntitaHtml(s: string) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (e, c: string) => {
    if (c[0] === '#') {
      const n = c[1] === 'x' || c[1] === 'X' ? parseInt(c.slice(2), 16) : Number(c.slice(1))
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : e
    }
    return ENTITA[c.toLowerCase()] ?? e
  })
}
