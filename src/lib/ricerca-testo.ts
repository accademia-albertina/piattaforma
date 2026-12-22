import type { VoceMenu } from './navigazione'

/**
 * Parte "pura" della ricerca interna (nessun accesso al database): si può usare anche nei
 * componenti del browser e nei test.
 */

export const LUNGHEZZA_MINIMA = 2
export const LUNGHEZZA_MASSIMA = 100
export const RISULTATI_PER_PAGINA = 20

export type TipoRisultato =
  | 'pagine'
  | 'corsi'
  | 'docenti'
  | 'scuole'
  | 'avvisi'
  | 'pubblicazioni'
  | 'dottorandi'
  | 'calendari'
  | 'albo'
  | 'trasparenza'

export type Risultato = {
  tipo: TipoRisultato
  titolo: string
  href: string
  /** Riga sotto il titolo (docenti del corso, ruolo, autori…). */
  dettaglio?: string
  /** Data di pubblicazione (avvisi, Albo), ISO. */
  data?: string
}

export type Gruppo = {
  tipo: TipoRisultato
  etichetta: string
  totale: number
  risultati: Risultato[]
}

/**
 * Pulisce il testo cercato: spazi multipli, apostrofi (dritti o tipografici: "dell'incisione"
 * deve trovare "dell’incisione") e caratteri jolly del database diventano separatori.
 */
export function normalizzaRicerca(q: string | null | undefined): string {
  return (q ?? '')
    .slice(0, LUNGHEZZA_MASSIMA)
    .replace(/[’'‘`"“”«»%_\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Radice semplice per singolare e plurale: dalle parole di almeno 6 lettere si toglie la vocale
 * finale, così "calendario" trova "calendari", "docenti" trova "docente", "pittura" "pitture".
 */
export const radice = (parola: string) =>
  parola.length >= 6 && /[aeiouàèéìòù]$/i.test(parola) ? parola.slice(0, -1) : parola

/** Parole cercate (minuscole, almeno 2 lettere, ridotte alla radice). */
export const paroleRicerca = (q: string) =>
  normalizzaRicerca(q)
    .toLowerCase()
    .split(' ')
    .filter((p) => p.length >= LUNGHEZZA_MINIMA)
    .map(radice)

const piega = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * Voci dei menu del sito che contengono tutte le parole cercate: coprono le pagine che non
 * stanno nella collezione Pagine (Corsi, Docenti, Orari e calendari, Albo…).
 */
export function vociMenuTrovate(voci: (VoceMenu & { gruppo?: string })[], q: string): Risultato[] {
  const parole = paroleRicerca(q).map(piega)
  if (parole.length === 0) return []
  const viste = new Set<string>()
  return voci.flatMap((v) => {
    if (v.esterno || !v.href.startsWith('/') || viste.has(v.href)) return []
    const testo = piega(v.label)
    if (!parole.every((p) => testo.includes(p))) return []
    viste.add(v.href)
    return [
      {
        tipo: 'pagine' as const,
        titolo: v.label,
        href: v.href,
        dettaglio: v.gruppo && v.gruppo !== v.label ? v.gruppo : undefined,
      },
    ]
  })
}

/**
 * Pertinenza di un titolo (più basso = più pertinente): 0 titolo uguale alla ricerca,
 * 1 titolo che inizia con la ricerca, 2 titolo con tutte le parole, 3 il resto (parole solo
 * nel sommario, nei docenti…).
 */
export function punteggioPertinenza(titolo: string, q: string): number {
  const frase = piega(normalizzaRicerca(q))
  const t = piega(titolo)
  if (t === frase) return 0
  if (t.startsWith(frase)) return 1
  if (
    paroleRicerca(q)
      .map(piega)
      .every((p) => t.includes(p))
  )
    return 2
  return 3
}

/** Ordine per pertinenza, stabile: a parità resta l'ordine del database. */
export function ordinaPerPertinenza<T extends { titolo: string }>(risultati: T[], q: string): T[] {
  return risultati
    .map((r, i) => ({ r, i, p: punteggioPertinenza(r.titolo, q) }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.r)
}

/** Prende un elemento per gruppo a giro, finché non arriva al massimo. */
export function alternaGruppi<T>(gruppi: T[][], massimo: number): T[] {
  const out: T[] = []
  for (let giro = 0; out.length < massimo; giro++) {
    let aggiunti = 0
    for (const g of gruppi) {
      if (g[giro] === undefined) continue
      out.push(g[giro])
      aggiunti++
      if (out.length === massimo) break
    }
    if (aggiunti === 0) break
  }
  return out
}

/** Divide un testo in parti, segnando quelle che corrispondono alle parole cercate. */
export function evidenzia(testo: string, q: string): { testo: string; trovato: boolean }[] {
  const parole = paroleRicerca(q).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (parole.length === 0 || !testo) return [{ testo, trovato: false }]
  const re = new RegExp(`(${parole.join('|')})`, 'gi')
  return testo
    .split(re)
    .filter(Boolean)
    .map((t) => ({ testo: t, trovato: parole.some((p) => new RegExp(`^${p}$`, 'i').test(t)) }))
}
