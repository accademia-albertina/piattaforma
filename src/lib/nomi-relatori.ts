/**
 * Relatori e correlatori delle tesi scritti in un modo solo: nome e cognome, senza titoli
 * («Prof Azzari», «Prof. ALDO AZZARI», «Azzari Aldo» → «Aldo Azzari»). Funzioni pure.
 *
 * Il nome si completa solo se il docente è riconoscibile senza dubbi nell'elenco dei docenti;
 * altrimenti si toglie il titolo e il resto rimane com'è stato scritto (es. relatori esterni).
 */
import { nomeProprio, normalizza } from '@/lib/tesi-import'

export type DocenteNoto = {
  nome?: string | null
  cognome?: string | null
  nomeCompleto?: string | null
}

// «Ing.» e «Arch.» solo con il punto: senza potrebbero essere un nome
const TITOLO =
  /^(?:(?:(?:il|la)\s+)?(?:prof(?:\.?\s?ssa|essor(?:e|essa)?)?|dott(?:\.?\s?ssa|or(?:e|essa)?)?|dr(?:\.?\s?ssa)?)(?:\.\s*|\s+)|(?:ing|arch)\.\s*)/i

/** Toglie i titoli all'inizio del nome, anche più d'uno («Prof. Arch. …»). */
export function senzaTitolo(s: string): string {
  let t = s.trim().replace(/\s+/g, ' ')
  for (let dopo = t.replace(TITOLO, ''); dopo && dopo !== t; dopo = t.replace(TITOLO, '')) t = dopo
  return t
}

/** Refusi del vecchio modulo del WordPress, confermati da Fede il 23/12/2026. */
const REFUSI: Record<string, string> = {
  'elena roberto': 'Elena Ribero',
  'marile de stefano': 'Marilena De Stefano',
  'maria de stefano': 'Marilena De Stefano',
}

const parole = (s?: string | null) =>
  normalizza(s ?? '')
    .split(' ')
    .filter(Boolean)
const contiene = (a: string[], b: string[]) => b.every((p) => a.includes(p))

/** Stessa parola, o due lettere vicine scambiate («Gateano» per «Gaetano»). */
function stessaParola(a: string, b: string): boolean {
  if (a === b) return true
  if (a.length !== b.length || a.length < 6) return false
  const i = [...a].findIndex((c, k) => c !== b[k])
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
}

function corrisponde(scritte: string[], d: DocenteNoto): boolean {
  const cognome = parole(d.cognome)
  const nome = parole(d.nome)
  if (!cognome.length || !nome.length) return false
  // Le parole scritte con due lettere scambiate valgono come quelle giuste
  const lette = scritte.map((s) => [...cognome, ...nome].find((p) => stessaParola(s, p)) ?? s)
  if (!contiene(lette, cognome)) return false
  const resto = lette.filter((p) => !cognome.includes(p))
  // Solo il cognome, un nome in meno («Mauro» per «Mauro Afro») o in più («Aldo Tullio»)
  return contiene(nome, resto) || contiene(resto, nome)
}

function unNome(scritto: string, docenti: DocenteNoto[]): string {
  const senza = senzaTitolo(scritto)
  const pulito = REFUSI[normalizza(senza)] ?? senza
  const scritte = parole(pulito)
  if (!scritte.length) return pulito
  const trovati = new Set(
    docenti
      .filter((d) => corrisponde(scritte, d))
      .map((d) => d.nomeCompleto?.trim() || `${d.nome} ${d.cognome}`.trim()),
  )
  // Con due omonimi non si sceglie: resta quello che è stato scritto
  return trovati.size === 1 ? [...trovati][0] : nomeProprio(pulito)
}

/** Il campo intero: più nomi si separano con una virgola. */
export function nomiRelatori(valore: string, docenti: DocenteNoto[]): string {
  return valore
    .split(/[,;]/)
    .map((n) => unNome(n, docenti))
    .filter(Boolean)
    .join(', ')
}
