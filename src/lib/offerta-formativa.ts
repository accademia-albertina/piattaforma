/**
 * Allineamento dei corsi all'offerta formativa della vicedirezione (Excel, una riga per
 * insegnamento in un piano di studio). L'Excel è la fonte (Fede, 2026-12-21): qui si calcola
 * cosa cambiare, senza toccare il database, così il risultato si può provare e controllare.
 *
 * Regole:
 * - nella colonna docenti "/" separa docenti alternativi (un corso ciascuno), "+" la co-docenza;
 * - un corso = materia + docente/i; le annualità ("Pittura 1", "Pittura 2"…) sono voci del
 *   piano di studio dello stesso corso;
 * - i corsi dell'anno che l'offerta non riporta tornano in bozza (non si cancellano);
 * - i docenti senza insegnamenti nell'offerta non risultano più in servizio.
 */

export const AMBITI = [
  { value: 'base', label: 'Base' },
  { value: 'caratterizzante', label: 'Caratterizzante' },
  { value: 'base-caratterizzante', label: 'Base e caratterizzante' },
  { value: 'affine', label: 'Affine e integrativa' },
  { value: 'lingua', label: 'Lingua straniera' },
] as const

export type Ambito = (typeof AMBITI)[number]['value']
export type Livello = 'triennio' | 'biennio'

/** Una riga dell'Excel, già ripulita da scripts/offerta-formativa/estrai-offerta.py. */
export type RigaOfferta = {
  codice: string | null
  /** Come nel piano, con il numero dell'annualità: "Pittura 2". */
  denominazione: string
  /** Senza numero: "Pittura". */
  materia: string
  numero: number | null
  cfa: number | null
  ore: number | null
  /** Anno di corso; null = a scelta dello studente. */
  anno: number | null
  livello: Livello | null
  ambito: Ambito | null
  /** Slug della scuola. */
  scuola: string
  indirizzo: string | null
  /** Coorte di un ordinamento precedente ancora attivo, es. "2021/2022". */
  ordinamento: string | null
  /** Gruppi alternativi di cognomi; ogni gruppo è un corso (più nomi = co-docenza). */
  docenti: string[][]
}

export type CorsoEsistente = {
  id: number
  titolo: string
  docenti: number[]
  livelli: Livello[]
  _status?: 'draft' | 'published' | null
}

export type DocenteEsistente = {
  id: number
  nome?: string | null
  cognome?: string | null
  nomeCompleto?: string | null
  attivo?: boolean | null
}

export type ScuolaEsistente = { id: number; slug?: string | null }

/** Una voce del campo "Piani di studio" del corso. */
export type VocePiano = {
  scuola: number
  livello: Livello
  indirizzo: string | null
  ordinamento: string | null
  anno: '1' | '2' | '3' | 'scelta'
  ambito: Ambito | null
  codice: string | null
  denominazione: string
  cfa: number | null
  ore: number | null
}

export type DatiCorso = {
  titolo: string
  docenti: number[]
  livelli: Livello[]
  scuole: number[]
  settore: string | null
  crediti: number | null
  piani: VocePiano[]
}

export type PianoAllineamento = {
  aggiorna: { id: number; titoloPrima: string; dati: DatiCorso; pubblica: boolean }[]
  crea: DatiCorso[]
  bozza: { id: number; titolo: string }[]
  docentiInattivi: { id: number; nome: string }[]
  docentiRiattivati: { id: number; nome: string }[]
  /** Righe dell'Excel che non diventano un corso (nessun docente indicato o trovato). */
  senzaDocente: RigaOfferta[]
  /** Cognomi dell'Excel senza un profilo docente. */
  nomiNonTrovati: string[]
}

/** Testo per i confronti: minuscolo, senza accenti né punteggiatura. */
export const normalizza = (s: string | null | undefined) =>
  (s ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Vecchi nomi dei corsi (sito WordPress) → denominazione dell'offerta. */
const ALIAS: Record<string, string> = {
  'management dell arte': 'management per l arte',
  'disegno architettonico stile e arredo': 'disegno architettonico di stile e arredo',
  'letteratura e illustrazione per l infanzia': 'letteratura ed illustrazione per l infanzia',
  'video editing': 'videoediting',
  'video scultura': 'videoscultura',
  'elementi di morfologia e dinamica della forma': 'elementi di morfologia e dinamiche della forma',
  'tecniche della scultura': 'tecniche per la scultura',
  'grafica d arte': 'tecniche dell incisione',
  'scenografia per il cinema e la tv': 'scenografia cinema e tv',
  'scenografia per il teatro': 'scenografia teatro',
  'computer graphic': 'computer art',
  'applicazioni digitali per le arti visive': 'applicazioni digitali per l arte',
}

/**
 * Chiavi della materia di un titolo: senza scuola ("– Pittura"), sigle ("[T - NTA]"), note tra
 * parentesi e numero dell'annualità. Un titolo con "/" ha più chiavi.
 */
export function chiaviMateria(titolo: string): string[] {
  const pulito = titolo.replace(/\[.*?\]|\(.*?\)/g, ' ').split(/\s[–-]\s/)[0]
  return pulito
    .split('/')
    .map((parte) => {
      const k = normalizza(parte)
        .replace(/\b(\d(\s*(e|-)?\s*\d)?|t|b|a)$/g, '')
        .replace(/\s+/g, ' ')
        .trim()
      return ALIAS[k] ?? k
    })
    .filter(Boolean)
}

/** Parole che restano maiuscole nei titoli scritti come frase. */
const SIGLE_TITOLI: Record<string, string> = { tv: 'TV', '3d': '3D' }

/** Titolo del corso come frase ("Cultura dei materiali di moda"), trattino lungo come nel sito. */
export function titoloCorso(denominazione: string) {
  const t = denominazione.trim().replace(/\s-\s/g, ' – ').toLowerCase()
  return t
    .replace(/(^|\s–\s)(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
    .replace(/\b(tv|3d)\b/g, (m) => SIGLE_TITOLI[m] ?? m)
}

/** Numero dell'annualità alla fine della materia di un titolo ("Regia 2 – Cinema" → 2). */
export function numeroTitolo(titolo: string): number | null {
  const m = /\s(\d)$/.exec(
    titolo
      .replace(/\[.*?\]|\(.*?\)/g, ' ')
      .split(/\s[–-]\s/)[0]
      .trim(),
  )
  return m ? Number(m[1]) : null
}

const nomeDocente = (d: DocenteEsistente) =>
  d.nomeCompleto ?? [d.nome, d.cognome].filter(Boolean).join(' ')

/** Profilo per un cognome dell'Excel ("D'Aleo", "Pace" per "Romano Pace"); null se 0 o più di 1. */
export function trovaDocente(cognome: string, docenti: DocenteEsistente[]) {
  const c = normalizza(cognome)
  if (!c) return null
  const esatti = docenti.filter((d) => normalizza(d.cognome) === c)
  const trovati = esatti.length
    ? esatti
    : docenti.filter((d) => normalizza(nomeDocente(d)).endsWith(` ${c}`))
  return trovati.length === 1 ? trovati[0] : null
}

/**
 * Livelli di un corso esistente: la sigla tra parentesi quadre del vecchio titolo ("[B2]",
 * "[T - NTA]") vale più del campo, che nell'importazione da WordPress è spesso sbagliato.
 */
export function livelliCorso(c: CorsoEsistente): Livello[] {
  const sigla = /\[\s*([TB])(?=[\d\s\]/–-])/.exec(c.titolo)?.[1]
  if (sigla && !/\[\s*T\s*\/\s*B/.test(c.titolo)) return [sigla === 'T' ? 'triennio' : 'biennio']
  return c.livelli
}

const annoVoce = (r: RigaOfferta): VocePiano['anno'] =>
  r.anno === 1 || r.anno === 2 || r.anno === 3 ? (String(r.anno) as '1' | '2' | '3') : 'scelta'

const unici = <T>(xs: T[]) => [...new Set(xs)]

const piuFrequente = (xs: string[]) => {
  const conta = new Map<string, number>()
  for (const x of xs) conta.set(x, (conta.get(x) ?? 0) + 1)
  return [...conta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]
}

type Insegnamento = {
  chiave: string
  docenti: number[]
  materie: string[]
  righe: RigaOfferta[]
}

export function pianoAllineamento(
  righe: RigaOfferta[],
  corsi: CorsoEsistente[],
  docenti: DocenteEsistente[],
  scuole: ScuolaEsistente[],
): PianoAllineamento {
  const idScuola = new Map(scuole.map((s) => [s.slug ?? '', s.id]))
  const nomiNonTrovati = new Set<string>()
  const senzaDocente: RigaOfferta[] = []

  // 1. Righe → insegnamenti (materia + docenti)
  const insegnamenti = new Map<string, Insegnamento>()
  for (const r of righe) {
    const gruppi = r.docenti
      .map((g) =>
        unici(
          g.flatMap((cognome) => {
            const d = trovaDocente(cognome, docenti)
            if (!d) nomiNonTrovati.add(cognome)
            return d ? [d.id] : []
          }),
        ).sort((a, b) => a - b),
      )
      .filter((g) => g.length > 0)
    if (!gruppi.length || !r.livello || !idScuola.has(r.scuola)) {
      senzaDocente.push(r)
      continue
    }
    const chiave = chiaviMateria(r.materia)[0]
    for (const g of gruppi) {
      const k = `${chiave}|${g.join(',')}`
      const ins = insegnamenti.get(k) ?? { chiave, docenti: g, materie: [], righe: [] }
      ins.materie.push(r.materia)
      ins.righe.push(r)
      insegnamenti.set(k, ins)
    }
  }

  // 2. Insegnamenti → corsi esistenti (stessa materia e almeno un docente in comune)
  const usati = new Set<number>()
  const aggiorna: PianoAllineamento['aggiorna'] = []
  const crea: DatiCorso[] = []
  const ordinati = [...corsi].sort((a, b) => a.id - b.id)

  for (const ins of insegnamenti.values()) {
    const candidati = ordinati.filter(
      (c) =>
        !usati.has(c.id) &&
        chiaviMateria(c.titolo).includes(ins.chiave) &&
        c.docenti.some((d) => ins.docenti.includes(d)),
    )
    // Più corsi per lo stesso insegnamento (es. "Fashion design 1" e "Fashion design 2", o uno
    // per livello): ogni voce va al corso della sua annualità, poi del suo livello; quelli che
    // restano senza voci tornano in bozza.
    const perCorso = new Map<number | null, RigaOfferta[]>()
    for (const r of ins.righe) {
      const stessoNumero = candidati.filter((c) => r.numero && numeroTitolo(c.titolo) === r.numero)
      const senzaNumero = candidati.filter((c) => numeroTitolo(c.titolo) === null)
      const tra = stessoNumero.length ? stessoNumero : senzaNumero.length ? senzaNumero : candidati
      const c = tra.find((x) => livelliCorso(x).includes(r.livello!)) ?? tra[0]
      const k = c?.id ?? null
      perCorso.set(k, [...(perCorso.get(k) ?? []), r])
    }
    const materia = piuFrequente(ins.materie)
    for (const [id, rr] of perCorso) {
      const c = id === null ? null : corsi.find((x) => x.id === id)!
      // Il corso di una sola annualità tiene il numero nel titolo ("Regia 2")
      const n = c ? numeroTitolo(c.titolo) : null
      const titolo = titoloCorso(n && rr.every((r) => r.numero === n) ? `${materia} ${n}` : materia)
      const dati = datiCorso(titolo, ins.docenti, rr, idScuola)
      if (!c) {
        crea.push(dati)
        continue
      }
      usati.add(c.id)
      aggiorna.push({ id: c.id, titoloPrima: c.titolo, dati, pubblica: c._status !== 'published' })
    }
  }

  // 3. Righe senza docente: se la piattaforma ha già un corso di quella materia, il docente resta
  // quello del corso e le voci si aggiungono
  const conInsegnamenti = new Set([...insegnamenti.values()].flatMap((i) => i.docenti))
  const restano: RigaOfferta[] = []
  const aggiunte = new Map<number, RigaOfferta[]>()
  for (const r of senzaDocente) {
    const chiave = chiaviMateria(r.materia)[0]
    const candidati = ordinati.filter(
      (c) =>
        c.docenti.length > 0 &&
        c.docenti.every((d) => conInsegnamenti.has(d)) &&
        (!usati.has(c.id) || aggiunte.has(c.id)) &&
        chiaviMateria(c.titolo).includes(chiave),
    )
    const c = candidati.find((x) => livelliCorso(x).includes(r.livello!)) ?? candidati[0]
    if (!c || !r.livello || !idScuola.has(r.scuola)) {
      restano.push(r)
      continue
    }
    usati.add(c.id)
    aggiunte.set(c.id, [...(aggiunte.get(c.id) ?? []), r])
  }
  for (const [id, rr] of aggiunte) {
    const c = corsi.find((x) => x.id === id)!
    const n = numeroTitolo(c.titolo)
    const materia = piuFrequente(rr.map((r) => r.materia))
    const titolo = titoloCorso(n && rr.every((r) => r.numero === n) ? `${materia} ${n}` : materia)
    aggiorna.push({
      id,
      titoloPrima: c.titolo,
      dati: datiCorso(titolo, c.docenti, rr, idScuola),
      pubblica: c._status !== 'published',
    })
  }

  // 4. Il resto: corsi fuori offerta e docenti senza insegnamenti
  const bozza = ordinati
    .filter((c) => !usati.has(c.id) && c._status === 'published')
    .map((c) => ({ id: c.id, titolo: c.titolo }))
  const inOfferta = new Set(
    aggiorna
      .concat()
      .flatMap((a) => a.dati.docenti)
      .concat(crea.flatMap((c) => c.docenti)),
  )
  const docentiInattivi = docenti
    .filter((d) => d.attivo !== false && !inOfferta.has(d.id))
    .map((d) => ({ id: d.id, nome: nomeDocente(d) }))
  const docentiRiattivati = docenti
    .filter((d) => d.attivo === false && inOfferta.has(d.id))
    .map((d) => ({ id: d.id, nome: nomeDocente(d) }))

  return {
    aggiorna,
    crea,
    bozza,
    docentiInattivi,
    docentiRiattivati,
    senzaDocente: restano,
    nomiNonTrovati: [...nomiNonTrovati].sort(),
  }
}

function datiCorso(
  titolo: string,
  docenti: number[],
  righe: RigaOfferta[],
  idScuola: Map<string, number>,
): DatiCorso {
  const piani: VocePiano[] = righe
    .map((r) => ({
      scuola: idScuola.get(r.scuola)!,
      livello: r.livello!,
      indirizzo: r.indirizzo,
      ordinamento: r.ordinamento,
      anno: annoVoce(r),
      ambito: r.ambito,
      codice: r.codice,
      denominazione: titoloCorso(r.denominazione),
      cfa: r.cfa,
      ore: r.ore,
    }))
    .sort(confrontaVoci)
  const cfa = unici(piani.map((v) => v.cfa).filter((x): x is number => x !== null))
  return {
    titolo,
    docenti,
    livelli: (['triennio', 'biennio'] as const).filter((l) => piani.some((v) => v.livello === l)),
    scuole: unici(piani.map((v) => v.scuola)),
    settore: unici(piani.map((v) => v.codice).filter(Boolean)).join(', ') || null,
    crediti: cfa.length === 1 ? cfa[0] : null,
    piani,
  }
}

/** Ordine delle voci: livello, scuola, indirizzo, ordinamento in vigore prima, anno. */
export function confrontaVoci(a: VocePiano, b: VocePiano) {
  return (
    (a.livello === b.livello ? 0 : a.livello === 'triennio' ? -1 : 1) ||
    a.scuola - b.scuola ||
    (a.indirizzo ?? '').localeCompare(b.indirizzo ?? '') ||
    (a.ordinamento ?? '').localeCompare(b.ordinamento ?? '') ||
    a.anno.localeCompare(b.anno)
  )
}
