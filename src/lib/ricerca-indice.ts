/**
 * Parte "pura" della ricerca nei testi interi (pagine e domande frequenti): sinonimi, punteggio,
 * estratti e correzione degli errori di battitura. Nessun servizio esterno e nessuna AI.
 */
import { paroleUtili, piega, radice } from './ricerca-testo'

/**
 * Parole che uno studente usa per la stessa cosa. Si confrontano gli inizi di parola:
 * "scad" vale per scade, scadono, scadenza. Con uno spazio in fondo vale la parola intera
 * ("costa " non trova "Costante"). Una parola può stare in più gruppi.
 */
const SINONIMI: string[][] = [
  ['tassa ', 'tasse ', 'retta ', 'rette ', 'contribut', 'rata ', 'rate '],
  [
    'pagar',
    'pagam',
    'pagat',
    'pagan',
    'paga ',
    'pago ',
    'paghiamo ',
    'versa ',
    'versam',
    'versar',
    'bollettin',
    'pagopa',
    'iuv',
  ],
  ['costa ', 'costano ', 'costo ', 'costi ', 'prezz', 'importo ', 'importi ', 'tariff'],
  ['scad', 'termine ', 'termini ', 'entro '],
  ['ammission', 'ammess', 'ingresso', 'entrare '],
  ['iscri', 'immatricol'],
  ['iscri', 'prenot'],
  ['orari', 'calendar', 'apert', 'apre ', 'chius', 'chiude '],
  ['prof ', 'profess', 'docent', 'insegnant'],
  ['corso ', 'corsi ', 'materi', 'insegnament', 'lezion'],
  ['esam', 'appell', 'session'],
  ['laurea ', 'laurear', 'laure', 'tesi ', 'diplom'],
  ['magistral', 'biennio', 'specialistic'],
  ['triennio', 'triennal'],
  ['certificat', 'attestat', 'autocertific'],
  ['segreteri', 'sportell', 'uffici'],
  ['borsa ', 'borse ', 'edisu'],
  ['estero ', 'erasmus', 'mobilit'],
  ['stranier', 'internazional', 'extra ', 'foreign'],
  ['password', 'credenzial'],
  ['acced', 'access', 'login', 'entrare '],
  ['mail', 'email', 'posta ', 'casella '],
  ['rimbors', 'restitu'],
  ['esoner', 'esenz', 'esent'],
  ['mora ', 'more ', 'ritard'],
  ['stage', 'tirocin'],
  ['sospen', 'sospend', 'congel', 'interromp', 'interruz'],
  ['rinunci', 'ritirarsi', 'ritirarmi', 'abbandon', 'lasciare '],
  ['trasferi', 'spostar'],
  ['assenz', 'frequenz', 'frequent', 'presenz'],
  ['disabil', 'handicap', 'invalid'],
  ['dsa', 'disless', 'apprendiment'],
  ['psicolog', 'ascolto'],
  ['sede ', 'sedi ', 'indirizz', 'mappa'],
]

const PLURALI: Record<string, string[]> = { a: ['e'], e: ['a', 'i'], o: ['i'], i: ['o', 'e'] }

/**
 * Singolare e plurale delle parole corte ("aula" e "aule", "voto" e "voti"), come parole
 * intere: quelle da 6 lettere in su le unisce già radice().
 */
const flessioni = (p: string) =>
  p.length === 4 || p.length === 5
    ? (PLURALI[p.slice(-1)] ?? []).map((v) => `${p.slice(0, -1)}${v} `)
    : []

/** Inizi di parola che valgono per la parola cercata: la sua radice e quelli dei sinonimi. */
export function forme(parola: string): { propria: string; altre: string[] } {
  const p = piega(parola)
  const propria = radice(p)
  const altre = [
    ...flessioni(p),
    ...SINONIMI.filter((g) => g.some((s) => `${p} `.startsWith(s))).flat(),
  ]
  return { propria, altre: [...new Set(altre)].filter((s) => s.trim() !== propria) }
}

export type DocumentoIndice = {
  titolo: string
  href: string
  /** Riassunto da mostrare quando la parola è già nel titolo. */
  sommario?: string
  /** Altre parole che contano come il titolo, senza mostrarle. */
  chiavi?: string
  testo: string
}

/** Documento pronto per il confronto: testi piegati una volta sola. */
export type VoceIndice<T extends DocumentoIndice = DocumentoIndice> = T & {
  titoloPiegato: string
  chiaviPiegate: string
  testoPiegato: string
}

/** Separatori uniformi: ogni parola è preceduta da uno spazio, così " prefisso" cerca l'inizio. */
const spazia = (t: string) => ` ${piega(t).replace(/[^\p{L}\p{N}]+/gu, ' ')} `

export const preparaVoce = <T extends DocumentoIndice>(d: T): VoceIndice<T> => ({
  ...d,
  titoloPiegato: spazia(d.titolo),
  chiaviPiegate: spazia(`${d.sommario ?? ''} ${d.chiavi ?? ''}`),
  testoPiegato: spazia(d.testo),
})

const contiene = (testo: string, inizi: string[]) => inizi.some((i) => testo.includes(` ${i}`))

/**
 * Quanto del titolo è coperto dalle parole cercate, da 0 a 1. A parità di parole trovate
 * vince il titolo che parla solo di quello: "come pago le tasse" preferisce "Come si pagano
 * le tasse?" a "Cosa succede se pago in ritardo?".
 */
function copertura(v: VoceIndice, cercate: ReturnType<typeof forme>[]): number {
  const parole = paroleUtili(v.titolo).map((p) => ` ${piega(p)} `)
  if (parole.length === 0) return 0
  const coperte = parole.filter((p) =>
    cercate.some((f) => contiene(p, [f.propria]) || contiene(p, f.altre)),
  )
  return coperte.length / parole.length
}

/** Quanto pesa la copertura del titolo rispetto a una parola trovata nel titolo (10). */
const PESO_COPERTURA = 8

/** Quanto vale una parola trovata: nel titolo, nelle parole chiave, nel testo; meno se sinonimo. */
function pesoParola(v: VoceIndice, f: ReturnType<typeof forme>): number {
  if (contiene(v.titoloPiegato, [f.propria])) return 10
  if (contiene(v.chiaviPiegate, [f.propria])) return 7
  if (contiene(v.titoloPiegato, f.altre)) return 6
  if (contiene(v.chiaviPiegate, f.altre)) return 4
  if (contiene(v.testoPiegato, [f.propria])) return 2
  if (contiene(v.testoPiegato, f.altre)) return 1
  return 0
}

export type Trovato<T extends DocumentoIndice> = {
  voce: VoceIndice<T>
  punti: number
  /** Tutte le parole cercate sono state trovate. */
  completo: boolean
  /** Almeno una parola è nel titolo o tra le parole chiave. */
  inEvidenza: boolean
  /** Tutte le parole cercate sono nel titolo o tra le parole chiave. */
  forte: boolean
}

/**
 * Documenti trovati, dal più pertinente. Servono tutte le parole; se nessun documento le ha
 * tutte, bastano i due terzi (una domanda lunga ha spesso una parola di troppo), purché
 * almeno una sia nel titolo o tra le parole chiave.
 */
export function cercaNellIndice<T extends DocumentoIndice>(
  voci: VoceIndice<T>[],
  q: string,
): Trovato<T>[] {
  const cercate = [...new Set(paroleUtili(q))].map(forme)
  if (cercate.length === 0) return []
  // Le parole rare dicono di più: "alias" conta più di "iscrizione"
  const rarita = cercate.map((f) => {
    const n = voci.filter((v) => pesoParola(v, f) >= 4).length
    return 1 + Math.log((voci.length + 1) / (n + 1))
  })
  const tutti = voci.flatMap((voce, i) => {
    const pesi = cercate.map((f) => pesoParola(voce, f))
    const trovate = pesi.filter((p) => p > 0).length
    if (trovate === 0) return []
    return [
      {
        i,
        trovate,
        inEvidenza: pesi.some((p) => p >= 4),
        voce,
        punti:
          pesi.reduce((s, p, k) => s + p * rarita[k], 0) +
          PESO_COPERTURA * copertura(voce, cercate),
        completo: trovate === cercate.length,
        forte: pesi.every((p) => p >= 4),
      },
    ]
  })
  const completi = tutti.filter((t) => t.completo)
  const scelti =
    completi.length > 0
      ? completi
      : tutti.filter((t) => t.inEvidenza && t.trovate / cercate.length >= 2 / 3 - 0.001)
  return scelti
    .sort((a, b) => b.punti - a.punti || a.i - b.i)
    .map(({ voce, punti, completo, inEvidenza, forte }) => ({
      voce,
      punti,
      completo,
      inEvidenza,
      forte,
    }))
}

/** Pezzo del testo attorno alla prima parola trovata, da mostrare sotto il titolo. */
export function estratto(testo: string, q: string, lunghezza = 170): string | undefined {
  // piega() può cambiare la lunghezza (accenti scomposti): si lavora carattere per carattere
  const piegato = [...testo].map((c) => piega(c)[0] ?? c).join('')
  const inizio = (inizi: string[]) => {
    let primo = -1
    for (const i of inizi) {
      const m = new RegExp(`(^|[^\\p{L}\\p{N}])${i}`, 'u').exec(piegato)
      if (m && (primo < 0 || m.index < primo)) primo = m.index
    }
    return primo
  }
  const cercate = paroleUtili(q).map(forme)
  let qui = -1
  for (const f of cercate) if ((qui = inizio([sicura(f.propria)])) >= 0) break
  if (qui < 0) for (const f of cercate) if ((qui = inizio(f.altre.map(sicura))) >= 0) break
  if (qui < 0) return undefined
  const da = Math.max(0, qui - 50)
  const pezzo = testo.slice(da, da + lunghezza)
  const pulito = (da > 0 ? pezzo.replace(/^\S*\s+/, '') : pezzo).replace(/\s+\S*$/, '')
  return `${da > 0 ? '…' : ''}${pulito}${da + lunghezza < testo.length ? '…' : ''}`
}

const sicura = (s: string) =>
  s.trimEnd().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (s.endsWith(' ') ? '(?![\\p{L}\\p{N}])' : '')

/** Distanza tra due parole contando come un solo errore anche due lettere scambiate. */
export function distanza(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}

/** Parole del sito, con quante volte compaiono: chiave senza accenti, valore com'è scritta. */
export type Vocabolario = Map<string, { parola: string; volte: number }>

export function aggiungiAlVocabolario(v: Vocabolario, testo: string) {
  for (const parola of testo.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []) {
    const chiave = piega(parola)
    const gia = v.get(chiave)
    if (gia) gia.volte++
    else v.set(chiave, { parola, volte: 1 })
  }
}

/**
 * Ricerca con le parole sconosciute sostituite da quelle del sito più simili ("segretria" →
 * "segreteria"), o null se non c'è niente da correggere. Le parole di 3 lettere o meno e i
 * numeri restano come sono; fino a 7 lettere si accetta un solo errore, oltre due.
 */
export function correggi(q: string, vocabolario: Vocabolario): string | null {
  let cambiata = false
  const parole = paroleUtili(q).map((parola) => {
    const p = piega(parola)
    if (p.length < 4 || /\d/.test(p)) return parola
    const esatta = vocabolario.get(p)
    if (esatta) {
      // "universita" → "università": nel database l'accento conta
      if (esatta.parola !== parola) cambiata = true
      return esatta.parola
    }
    const r = radice(p)
    for (const chiave of vocabolario.keys()) if (chiave.startsWith(r)) return parola
    const massimo = p.length <= 7 ? 1 : 2
    let migliore: { parola: string; d: number; volte: number } | null = null
    for (const [chiave, v] of vocabolario) {
      if (Math.abs(chiave.length - p.length) > massimo) continue
      const d = distanza(p, chiave)
      if (d > massimo) continue
      if (!migliore || d < migliore.d || (d === migliore.d && v.volte > migliore.volte))
        migliore = { parola: v.parola, d, volte: v.volte }
    }
    if (!migliore) return parola
    cambiata = true
    return migliore.parola
  })
  return cambiata ? parole.join(' ') : null
}
