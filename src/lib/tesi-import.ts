/**
 * Importazione nell'archivio delle tesi consegnate con il form della pagina Tesi del sito
 * WordPress (Breakdance, pagina 972). Funzioni pure: lettura del CSV, abbinamento ai PDF della
 * cartella Drive delle tesi, scuola, livello, anno e sessione. La parte con database e Drive è
 * in tesi-import-server.ts.
 *
 * Il CSV non sta nel repository (contiene i nomi degli studenti e il repository è pubblico):
 * lo carica un amministratore da /admin/integrazioni. Colonne: id, data, nome, titolo,
 * sottotitolo, relatore, correlatore, scuola, livello, file.
 */
import type { Livello } from '@/access/corsi'
import { inFrase } from '@/utilities/maiuscole'

export type RigaTesiWp = {
  wpId: number
  /** Data dell'invio, AAAA-MM-GG HH:MM:SS */
  data: string
  nome: string
  titolo: string
  sottotitolo: string
  relatore: string
  correlatore: string
  scuola: string
  livello: string
  file: string
}

const COLONNE = [
  'id',
  'data',
  'nome',
  'titolo',
  'sottotitolo',
  'relatore',
  'correlatore',
  'scuola',
  'livello',
  'file',
] as const

/** CSV con virgole e virgolette (RFC 4180), anche con a capo dentro i campi. */
export function leggiCsv(testo: string): string[][] {
  const righe: string[][] = []
  let riga: string[] = []
  let campo = ''
  let tra = false
  const t = testo.replace(/^\uFEFF/, '')
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (tra) {
      if (c === '"' && t[i + 1] === '"') {
        campo += '"'
        i++
      } else if (c === '"') tra = false
      else campo += c
    } else if (c === '"') tra = true
    else if (c === ',') {
      riga.push(campo)
      campo = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++
      riga.push(campo)
      if (riga.some((v) => v.trim())) righe.push(riga)
      riga = []
      campo = ''
    } else campo += c
  }
  riga.push(campo)
  if (riga.some((v) => v.trim())) righe.push(riga)
  return righe
}

/** Righe del CSV esportato dal WP; errore leggibile se mancano colonne. */
export function righeTesiWp(testo: string): RigaTesiWp[] {
  const [intestazione, ...resto] = leggiCsv(testo)
  if (!intestazione) throw new Error('Il file è vuoto.')
  const pos = Object.fromEntries(intestazione.map((c, i) => [c.trim().toLowerCase(), i]))
  const mancanti = COLONNE.filter((c) => pos[c] === undefined)
  if (mancanti.length) throw new Error(`Nel CSV mancano le colonne: ${mancanti.join(', ')}.`)
  const v = (r: string[], c: (typeof COLONNE)[number]) => (r[pos[c]] ?? '').trim()
  return resto
    .map((r) => ({
      wpId: Number(v(r, 'id')),
      data: v(r, 'data'),
      nome: v(r, 'nome'),
      titolo: v(r, 'titolo'),
      sottotitolo: v(r, 'sottotitolo'),
      relatore: v(r, 'relatore'),
      correlatore: v(r, 'correlatore'),
      scuola: v(r, 'scuola'),
      livello: v(r, 'livello'),
      file: v(r, 'file'),
    }))
    .filter((r) => Number.isInteger(r.wpId) && r.wpId > 0)
}

/** Chi ha ricaricato la tesi più volte: resta solo l'ultimo invio. */
export function ultimiInvii(righe: RigaTesiWp[]): RigaTesiWp[] {
  const perStudente = new Map<string, RigaTesiWp>()
  for (const r of [...righe].sort((a, b) => a.wpId - b.wpId)) {
    perStudente.set(normalizza(r.nome), r)
  }
  return [...perStudente.values()]
}

/** Minuscole, senza accenti, apostrofi e punteggiatura: per confrontare nomi e file. */
export function normalizza(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Scuola della piattaforma corrispondente al nome scritto nel form (anche con refusi, es.
 * «contemporaeo»): basta la parola chiave della scuola.
 */
const PAROLE_SCUOLA = [
  'pittura',
  'scultura',
  'decorazione',
  'grafica',
  'scenografia',
  'nuove tecnologie',
  'didattica',
  'comunicazione',
  'progettazione',
  'cinema',
]

export function trovaScuola<S extends { id: number; nome: string }>(
  nome: string,
  scuole: S[],
): S | null {
  const n = normalizza(nome)
  const parola = PAROLE_SCUOLA.find((p) => n.includes(p))
  if (!parola) return null
  return scuole.find((s) => normalizza(s.nome).includes(parola)) ?? null
}

/** «1° livello | Triennio» → triennio, «2° livello | Biennio» → biennio. */
export function livelloDa(valore: string): Livello | null {
  const n = normalizza(valore)
  if (n.includes('biennio') || n.startsWith('2')) return 'biennio'
  if (n.includes('triennio') || n.startsWith('1')) return 'triennio'
  return null
}

/**
 * Anno accademico e sessione dalla data di consegna. L’anno accademico AAAA/AAAA+1 chiude le
 * tesi con la sessione estiva (maggio-agosto dell’anno dopo), l’autunnale (settembre-novembre)
 * e l’invernale (da dicembre ad aprile, a cavallo dell’anno solare). Esempi: ottobre 2026 →
 * 2025/2026 autunnale; dicembre 2026 e febbraio 2027 → 2025/2026 invernale.
 */
export function annoESessione(data: string): {
  annoAccademico: string
  sessione: 'estiva' | 'autunnale' | 'invernale'
} | null {
  const m = /^(\d{4})-(\d{2})/.exec(data)
  if (!m) return null
  const anno = Number(m[1])
  const mese = Number(m[2])
  if (mese < 1 || mese > 12) return null
  const sessione =
    mese >= 5 && mese <= 8 ? 'estiva' : mese >= 9 && mese <= 11 ? 'autunnale' : 'invernale'
  // Gennaio-aprile: invernale dell’anno accademico finito l’autunno prima
  const fine = mese <= 4 ? anno - 1 : anno
  return { annoAccademico: `${fine - 1}/${fine}`, sessione }
}

/**
 * Abbina ogni riga al suo PDF nella cartella Drive: stesso nome di file, altrimenti il file
 * che contiene nome e cognome dello studente (se è uno solo).
 */
export function abbinaPdf<F extends { id: string; name: string }>(
  righe: RigaTesiWp[],
  file: F[],
): { abbinate: { riga: RigaTesiWp; file: F }[]; senzaPdf: RigaTesiWp[]; pdfAvanzati: F[] } {
  const pdf = file.filter((f) => /\.pdf$/i.test(f.name))
  const usati = new Set<string>()
  const abbinate: { riga: RigaTesiWp; file: F }[] = []
  const senzaPdf: RigaTesiWp[] = []
  for (const riga of righe) {
    const nomeFile = normalizza(riga.file)
    let trovato = nomeFile
      ? pdf.find((f) => !usati.has(f.id) && normalizza(f.name) === nomeFile)
      : undefined
    if (!trovato) {
      const parti = normalizza(riga.nome)
        .split(' ')
        .filter((p) => p.length > 1)
      const candidati = pdf.filter((f) => {
        if (usati.has(f.id)) return false
        const n = ` ${normalizza(f.name)} `
        return parti.length > 0 && parti.every((p) => n.includes(` ${p} `))
      })
      if (candidati.length === 1) trovato = candidati[0]
    }
    if (trovato) {
      usati.add(trovato.id)
      abbinate.push({ riga, file: trovato })
    } else senzaPdf.push(riga)
  }
  return { abbinate, senzaPdf, pdfAvanzati: pdf.filter((f) => !usati.has(f.id)) }
}

/** Nome e cognome come nel resto del sito: «MARIO ROSSI» o «mario rossi» → «Mario Rossi». */
export function nomeProprio(s: string): string {
  const t = s.trim().replace(/\s+/g, ' ')
  if (t !== t.toUpperCase() && t !== t.toLowerCase()) return t
  return t
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
}

/**
 * Titolo o sottotitolo come nel resto del sito: niente maiuscolo (anche breve, es. «IL SEGNO»
 * → «Il segno»); sigle, numeri romani e nomi propri noti restano. Spazi ripuliti.
 */
export function testoTesi(s: string): string {
  return inFrase(s.trim().replace(/\s+/g, ' '), { forza: true })
}
