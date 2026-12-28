/**
 * Albo online e Amministrazione trasparente del sito attuale, per l'anteprima.
 * I file si generano con scripts/wp/estrai-albo.py e scripts/wp/estrai-trasparenza.py;
 * i documenti restano link ai file su albertina-academy.it. Si importano solo le voci che
 * mancano, e solo finché la collezione ne ha meno di quelle del file: se un'importazione si
 * interrompe (es. durante la build) riprende al riavvio, senza doppioni.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'

import { SEZIONI_TRASPARENZA, type SezioneAlbo, type SezioneTrasparenza } from '@/lib/albo'
import { inFrase, staccaAnno } from '@/utilities/maiuscole'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const leggi = <T>(nome: string): T => JSON.parse(readFileSync(path.join(dirname, nome), 'utf8'))

export type AttoWp = {
  sezione: SezioneAlbo
  categoria: string
  anno: string | null
  titolo: string
  pubblicatoIl: string | null
  scadenza: string | null
  documenti: { nome: string; url: string }[]
}

export type VoceWp = {
  wpId: number
  titolo: string
  slug: string
  sezione: string
  aggiornatoIl: string
  documenti: { nome: string; url: string; nota: string }[]
}

const pulito = (s: string) => s.replace(/\r\n?/g, '\n').trim()

const chiaveAtto = (a: { sezione: string; titolo: string; pubblicatoIl?: string | null }) =>
  `${a.sezione}|${inFrase(staccaAnno(a.titolo)).slice(0, 300).trim().toLowerCase()}|${(a.pubblicatoIl ?? '').slice(0, 10)}`

/**
 * Mese di un atto senza file datati (porta solo a pagine di altri siti): la data scritta nel
 * documento, altrimenti l'inizio del suo anno accademico; mai dopo oggi. Un atto dell'anno in
 * corso, o senza alcuna indicazione, prende il giorno in cui la sincronizzazione lo trova.
 */
export function dataStimata(a: AttoWp, oggi = new Date()): string {
  const giorno = oggi.toISOString().slice(0, 10)
  const scritta = /\b\d{1,2}[-/.](\d{1,2})[-/.](20\d{2})\b/.exec(
    [a.titolo, ...a.documenti.map((d) => d.nome)].join(' '),
  )
  if (scritta) {
    const mese = `${scritta[2]}-${scritta[1].padStart(2, '0')}-01`
    return mese < giorno ? mese : giorno
  }
  const inizioAnno = a.anno ? `${a.anno.slice(0, 4)}-11-01` : null
  const annoDopo = inizioAnno && `${Number(a.anno!.slice(0, 4)) + 1}-11-01`
  return inizioAnno && annoDopo! <= giorno ? inizioAnno : giorno
}

/** Dati di un atto come li salva l'importazione (anche la sincronizzazione da WordPress). */
export const datiAtto = (a: AttoWp) => ({
  titolo: inFrase(staccaAnno(a.titolo)).slice(0, 300),
  sezione: a.sezione,
  categoria: a.categoria,
  annoAccademico: a.anno,
  pubblicatoIl: a.pubblicatoIl ?? dataStimata(a),
  scadenza: a.scadenza,
  documenti: a.documenti.map((d) => ({ nome: d.nome.slice(0, 300), url: d.url })),
})

export const attiSeed = () => leggi<AttoWp[]>('albo-wp.json')
export const vociSeed = () => leggi<VoceWp[]>('trasparenza-wp.json')

/** Dati di una sottosezione come li salva l'importazione (null se la sezione non esiste). */
export function datiVoce(v: VoceWp) {
  if (!(SEZIONI_TRASPARENZA as readonly string[]).includes(v.sezione)) return null
  // Le righe senza link sono testo: vanno nel campo Testo.
  const testo = v.documenti
    .filter((d) => !d.url)
    .map((d) => [d.nome, pulito(d.nota)].filter(Boolean).join('\n'))
    .filter(Boolean)
    .join('\n\n')
  return {
    titolo: inFrase(v.titolo),
    slug: v.slug,
    sezione: v.sezione as SezioneTrasparenza,
    testo: testo || null,
    documenti: v.documenti
      .filter((d) => d.url)
      .map((d) => ({ nome: d.nome || 'Documento', url: d.url, nota: pulito(d.nota) || null })),
  }
}

export async function importaAlboWp(payload: Payload) {
  const atti = attiSeed()
  const esistenti = await payload.find({
    collection: 'albo',
    pagination: false,
    depth: 0,
    draft: true,
    select: { sezione: true, titolo: true, pubblicatoIl: true },
    overrideAccess: true,
  })
  if (esistenti.docs.length >= atti.length) return
  const presenti = new Set(esistenti.docs.map(chiaveAtto))
  const mancanti = atti.filter(
    (a) => !presenti.has(chiaveAtto({ ...a, pubblicatoIl: a.pubblicatoIl ?? dataStimata(a) })),
  )
  if (mancanti.length === 0) return
  payload.logger.info(`Importo ${mancanti.length} atti dell’Albo dal sito attuale…`)
  for (const a of mancanti) {
    await payload.create({
      collection: 'albo',
      data: { ...datiAtto(a), _status: 'published' },
      overrideAccess: true,
    })
  }
  payload.logger.info('Albo online importato.')
}

export async function importaTrasparenzaWp(payload: Payload) {
  const voci = vociSeed()
  const esistenti = await payload.find({
    collection: 'trasparenza',
    pagination: false,
    depth: 0,
    draft: true,
    select: { slug: true },
    overrideAccess: true,
  })
  if (esistenti.docs.length >= voci.length) return
  const slug = new Set(esistenti.docs.map((d) => d.slug))
  const mancanti = voci.filter((v) => !slug.has(v.slug))
  if (mancanti.length === 0) return
  payload.logger.info(`Importo ${mancanti.length} sottosezioni della trasparenza dal sito attuale…`)
  for (const v of mancanti) {
    const dati = datiVoce(v)
    if (!dati) continue
    await payload.create({
      collection: 'trasparenza',
      data: {
        ...dati,
        aggiornatoIl: new Date(v.aggiornatoIl.replace(' ', 'T') + '+01:00').toISOString(),
        _status: 'published',
      },
      context: { importazione: true },
      overrideAccess: true,
    })
  }
  payload.logger.info('Amministrazione trasparente importata.')
}
