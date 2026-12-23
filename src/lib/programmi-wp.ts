import { lexicalToText } from '@/utilities/lexicalText'

/**
 * Programmi dei corsi presi dal sito WordPress attuale (campi ACF del post type "corso").
 *
 * WordPress salva i testi dell'editor senza i <p>: gli a capo diventano paragrafi solo quando la
 * pagina viene mostrata (funzione wpautop). La prima importazione dei corsi (ottobre 2026) teneva
 * solo il testo fino al primo tag, perciò molti programmi erano troncati.
 */

const BLOCCHI =
  '(?:table|thead|tfoot|caption|col|colgroup|tbody|tr|td|th|div|dl|dd|dt|ul|ol|li|pre|form|map|area|blockquote|address|style|p|h[1-6]|hr|fieldset|legend|section|article|aside|hgroup|header|footer|nav|figure|figcaption|details|menu|summary)'

/**
 * Versione ridotta di wpautop() di WordPress: le righe vuote separano i paragrafi, un a capo
 * semplice diventa <br />. I blocchi HTML già presenti (elenchi, titoli, tabelle) restano.
 */
export function wpautop(testo: string): string {
  if (!testo.trim()) return ''
  // I <pre> si tengono da parte: dentro gli a capo valgono come sono
  const pre: string[] = []
  let t = testo.replace(/\r\n?/g, '\n').replace(/<pre[\s>][\s\S]*?<\/pre>/gi, (m) => {
    pre.push(m)
    return `<pre wp-pre-tag-${pre.length - 1}></pre>`
  })
  t += '\n'
  t = t.replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
  t = t.replace(new RegExp(`(<${BLOCCHI}[\\s/>])`, 'gi'), '\n\n$1')
  t = t.replace(new RegExp(`(</${BLOCCHI}>)`, 'gi'), '$1\n\n')
  t = t.replace(/<hr\s*?\/?>/gi, '<hr />\n\n')
  // Gli a capo dentro i tag (attributi su più righe) non sono paragrafi
  t = t.replace(/<[^>]*>/g, (tag) => tag.replace(/\s*\n\s*/g, ' '))
  t = t.replace(/\n\n+/g, '\n\n')

  t = t
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p) => `<p>${p.trim()}</p>\n`)
    .join('')

  t = t.replace(/<p>\s*<\/p>/g, '')
  t = t.replace(/<p>([^<]+)<\/(div|address|form)>/gi, '<p>$1</p></$2>')
  t = t.replace(new RegExp(`<p>\\s*(</?${BLOCCHI}[^>]*>)\\s*</p>`, 'gi'), '$1')
  t = t.replace(/<p>(<li.+?)<\/p>/gi, '$1')
  t = t.replace(/<p><blockquote([^>]*)>/gi, '<blockquote$1><p>')
  t = t.replace(/<\/blockquote><\/p>/gi, '</p></blockquote>')
  t = t.replace(new RegExp(`<p>\\s*(</?${BLOCCHI}[^>]*>)`, 'gi'), '$1')
  t = t.replace(new RegExp(`(</?${BLOCCHI}[^>]*>)\\s*</p>`, 'gi'), '$1')
  // A capo semplice → <br />
  t = t.replace(/(<br \/>)?\s*\n/g, (m, br) => (br ? m : '<br />\n'))
  t = t.replace(new RegExp(`(</?${BLOCCHI}[^>]*>)\\s*<br />`, 'gi'), '$1')
  t = t.replace(/<br \/>(\s*<\/?(?:p|li|div|dl|dd|dt|th|pre|td|ul|ol)[^>]*>)/gi, '$1')
  t = t.replace(/\n<\/p>$/g, '</p>')
  t = t.replace(/<pre wp-pre-tag-(\d+)><\/pre>/g, (_, i) => pre[Number(i)] ?? '')
  return t.trim()
}

/** "si"/"no" dei campi ACF → sì/no; vuoto = non indicato. */
export const siNo = (v: string | null | undefined): boolean | null =>
  v === 'si' ? true : v === 'no' ? false : null

/**
 * Stesso testo in due campi formattati (Lexical), senza badare a spazi e formattazione: serve a
 * capire se un programma è ancora quello importato o se qualcuno l'ha cambiato nel pannello.
 */
export function stessoTesto(a: unknown, b: unknown): boolean {
  return testoPiatto(a) === testoPiatto(b)
}

function testoPiatto(v: unknown): string {
  return lexicalToText(v, Number.MAX_SAFE_INTEGER).replace(/\s+/g, '')
}
