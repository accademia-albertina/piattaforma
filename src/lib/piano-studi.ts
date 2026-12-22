/**
 * Iscrizioni secondo il piano di studi (regole approvate da Fede il 2026-12-22).
 *
 * - Lo studente ha un profilo di studio: scuola, indirizzo, anno accademico di immatricolazione;
 *   il livello viene dall'email (12345t@ triennio, 12345b@ biennio).
 * - L'anno di corso si calcola dall'immatricolazione; finiti gli anni del corso è fuori corso.
 * - Può scegliere i corsi del suo piano per il suo anno e per gli anni precedenti (recuperi);
 *   il fuori corso vede tutto il piano.
 * - Un insegnamento con più docenti alternativi vale una volta sola.
 * - Un insegnamento senza docente nell'offerta si segue con lo stesso insegnamento di un'altra
 *   scuola (stessa materia, altrimenti stesso codice), come nei corsi pubblicati sul sito WP.
 * - Un corso fuori piano dello stesso livello vale come esame a scelta: uno per livello.
 *
 * Qui solo il calcolo, senza database, così le regole si provano e si controllano.
 */
import { chiaviMateria, normalizza, type Livello } from './offerta-formativa'

export const DURATA: Record<Livello, number> = { triennio: 3, biennio: 2 }

export type AnnoVoce = '1' | '2' | '3' | 'scelta'

/** Una voce di un piano di studio: come nel campo “Piani di studio” dei corsi. */
export type VoceDiPiano = {
  scuola: number
  livello: Livello
  indirizzo: string | null
  ordinamento: string | null
  anno: AnnoVoce
  denominazione: string
  codice: string | null
  cfa?: number | null
}

export type CorsoPerPiano = {
  id: number
  titolo: string
  livelli?: Livello[] | null
  piani?: (Omit<VoceDiPiano, 'scuola'> & { scuola: number | { id: number } | null })[] | null
}

export type ProfiloPerPiano = {
  scuola: number
  livello: Livello
  indirizzo?: string | null
  /** Anno accademico di immatricolazione, “2025/2026”. */
  immatricolazione: string
}

export type AnnoDiCorso = { anno: number; fuoriCorso: boolean }

const inizio = (annoAccademico: string) => Number(annoAccademico.slice(0, 4))

/** “2025/2026” valido: due anni consecutivi. */
export const isAnnoAccademico = (s: string | null | undefined): s is string => {
  const m = /^(\d{4})\/(\d{4})$/.exec(s ?? '')
  return !!m && Number(m[2]) === Number(m[1]) + 1
}

/** Anno di corso nell'anno accademico dato: immatricolato nel 2025/26 → 2° anno nel 2026/27. */
export function annoDiCorso(
  immatricolazione: string,
  annoAccademico: string,
  livello: Livello,
): AnnoDiCorso {
  const anno = Math.max(1, inizio(annoAccademico) - inizio(immatricolazione) + 1)
  return { anno, fuoriCorso: anno > DURATA[livello] }
}

export const etichettaAnnoDiCorso = ({ anno, fuoriCorso }: AnnoDiCorso, livello: Livello) =>
  fuoriCorso ? `fuori corso (${anno - DURATA[livello]}° anno)` : `${anno}° anno`

/** Indirizzo per i confronti: “Grafica d’arte ed editoria d’arte” = “grafica d arte ed editoria d arte”. */
const ind = (s: string | null | undefined) => normalizza(s) || null

/** Chiave di una voce in un piano: scuola, livello, indirizzo, ordinamento, anno, insegnamento. */
export const chiaveVoce = (v: VoceDiPiano) =>
  [
    v.scuola,
    v.livello,
    ind(v.indirizzo) ?? '',
    v.ordinamento ?? '',
    v.anno,
    normalizza(v.denominazione),
  ].join('|')

/** La voce riguarda lo stesso insegnamento dello stesso piano (l'anno non conta: annualità). */
const stessoInsegnamento = (a: VoceDiPiano, b: VoceDiPiano) =>
  a.scuola === b.scuola &&
  a.livello === b.livello &&
  ind(a.indirizzo) === ind(b.indirizzo) &&
  normalizza(a.denominazione) === normalizza(b.denominazione)

/**
 * La voce fa parte del piano dello studente in quell'anno accademico:
 * - stessa scuola, livello e indirizzo;
 * - voci di un vecchio ordinamento (“2021/2022”) solo per chi si è immatricolato entro quell'anno;
 * - anno della voce fino all'anno di corso (tutto il piano per il fuori corso);
 *   gli insegnamenti “a scelta” del piano valgono per tutti gli anni.
 */
export function voceNelPiano(v: VoceDiPiano, p: ProfiloPerPiano, annoAccademico: string) {
  if (v.scuola !== p.scuola || v.livello !== p.livello) return false
  if (ind(v.indirizzo) !== ind(p.indirizzo)) return false
  if (v.ordinamento && inizio(p.immatricolazione) > inizio(v.ordinamento)) return false
  if (v.anno === 'scelta') return true
  const { anno, fuoriCorso } = annoDiCorso(p.immatricolazione, annoAccademico, p.livello)
  return fuoriCorso || Number(v.anno) <= anno
}

const idScuola = (s: number | { id: number } | null | undefined) =>
  s && typeof s === 'object' ? s.id : (s ?? null)

const vociDelCorso = (c: CorsoPerPiano): VoceDiPiano[] =>
  (c.piani ?? []).flatMap((v) => {
    const scuola = idScuola(v.scuola)
    return scuola == null ? [] : [{ ...v, scuola, indirizzo: v.indirizzo ?? null }]
  })

export type VoceStudente = {
  voce: VoceDiPiano
  /** Corsi con cui si segue l'insegnamento. */
  corsi: number[]
  /** Nessun docente nel piano: corsi dello stesso insegnamento in altre scuole. */
  ripiego: boolean
}

export type PianoStudente = {
  annoDiCorso: AnnoDiCorso
  voci: VoceStudente[]
  /** Tutti i corsi a cui lo studente può iscriversi secondo il piano. */
  corsiDelPiano: number[]
}

/**
 * Il piano dello studente nell'anno accademico dei corsi dati.
 * `righeSenzaCorso` = voci dell'offerta formativa senza docente (non sono in nessun corso).
 */
export function pianoDelloStudente(
  profilo: ProfiloPerPiano,
  annoAccademico: string,
  corsi: CorsoPerPiano[],
  righeSenzaCorso: VoceDiPiano[] = [],
): PianoStudente {
  const vociCorsi = corsi.map((c) => ({ corso: c, voci: vociDelCorso(c) }))

  // Voci del piano: quelle dei corsi più quelle senza docente, una volta sola
  const voci = new Map<string, VoceDiPiano>()
  for (const v of [...vociCorsi.flatMap((c) => c.voci), ...righeSenzaCorso]) {
    if (voceNelPiano(v, profilo, annoAccademico) && !voci.has(chiaveVoce(v)))
      voci.set(chiaveVoce(v), v)
  }

  const delLivello = corsi.filter(
    (c) =>
      (c.livelli ?? []).includes(profilo.livello) ||
      vociDelCorso(c).some((v) => v.livello === profilo.livello),
  )

  const risultato: VoceStudente[] = [...voci.values()].map((voce) => {
    const diretti = vociCorsi
      .filter((c) => c.voci.some((v) => stessoInsegnamento(v, voce)))
      .map((c) => c.corso.id)
    if (diretti.length) return { voce, corsi: diretti, ripiego: false }

    // Ripiego: stessa materia, altrimenti stesso codice, nello stesso livello
    const materie = new Set(chiaviMateria(voce.denominazione))
    const perMateria = delLivello.filter(
      (c) =>
        chiaviMateria(c.titolo).some((k) => materie.has(k)) ||
        vociDelCorso(c).some(
          (v) =>
            v.livello === voce.livello &&
            chiaviMateria(v.denominazione).some((k) => materie.has(k)),
        ),
    )
    const perCodice = perMateria.length
      ? perMateria
      : voce.codice
        ? delLivello.filter((c) =>
            vociDelCorso(c).some((v) => v.livello === voce.livello && v.codice === voce.codice),
          )
        : []
    return { voce, corsi: perCodice.map((c) => c.id), ripiego: true }
  })

  const ordine = (v: VoceDiPiano) => (v.anno === 'scelta' ? 9 : Number(v.anno))
  risultato.sort(
    (a, b) =>
      ordine(a.voce) - ordine(b.voce) ||
      a.voce.denominazione.localeCompare(b.voce.denominazione, 'it'),
  )

  return {
    annoDiCorso: annoDiCorso(profilo.immatricolazione, annoAccademico, profilo.livello),
    voci: risultato,
    corsiDelPiano: [...new Set(risultato.flatMap((v) => v.corsi))],
  }
}

/**
 * Ogni corso a cui lo studente è iscritto copre un insegnamento diverso del piano?
 * Abbinamento corso → voce (cammini aumentanti): così due docenti alternativi dello stesso
 * insegnamento non valgono due volte, mentre tre corsi di storia dell'arte possono coprire
 * “Stile, storia dell'arte e del costume” 1, 2 e 3.
 * Restituisce i corsi rimasti senza insegnamento (vuoto = tutto a posto).
 */
export function corsiSenzaInsegnamento(piano: PianoStudente, corsi: number[]): number[] {
  const vociDi = new Map<number, number[]>()
  piano.voci.forEach((v, i) => {
    for (const c of v.corsi) vociDi.set(c, [...(vociDi.get(c) ?? []), i])
  })
  const assegnata = new Map<number, number>() // voce → corso

  const prova = (corso: number, viste: Set<number>): boolean => {
    for (const voce of vociDi.get(corso) ?? []) {
      if (viste.has(voce)) continue
      viste.add(voce)
      const occupata = assegnata.get(voce)
      if (occupata === undefined || prova(occupata, viste)) {
        assegnata.set(voce, corso)
        return true
      }
    }
    return false
  }

  return corsi.filter((c) => !prova(c, new Set()))
}

export type EsitoPiano =
  /** Nessun controllo: interruttore spento, niente profilo in modalità avviso, uffici. */
  | { esito: 'libero' }
  | { esito: 'nel-piano' }
  | { esito: 'deroga' }
  /** Fuori piano: vale come esame a scelta (ancora libero o già questo corso). */
  | { esito: 'a-scelta' }
  /** Fuori piano con l'esame a scelta già usato per un altro corso. */
  | { esito: 'fuori-piano'; aScelta: number }
  /** Nel piano, ma l'insegnamento è già coperto da un altro corso (docente alternativo). */
  | { esito: 'doppione'; corsi: number[] }

/**
 * Come vale un'iscrizione al corso per lo studente.
 * `iscritto` = corsi a cui è già iscritto nell'anno (senza questo).
 */
export function esitoIscrizione({
  piano,
  corso,
  iscritto,
  esameAScelta,
  deroghe = [],
}: {
  piano: PianoStudente
  corso: number
  iscritto: number[]
  esameAScelta?: number | null
  deroghe?: number[]
}): EsitoPiano {
  if (deroghe.includes(corso)) return { esito: 'deroga' }
  if (piano.corsiDelPiano.includes(corso)) {
    const nelPiano = iscritto.filter(
      (c) => c !== corso && c !== esameAScelta && !deroghe.includes(c),
    )
    if (!corsiSenzaInsegnamento(piano, [...nelPiano, corso]).length) return { esito: 'nel-piano' }
    if (esameAScelta === corso) return { esito: 'a-scelta' }
    const vociCorso = piano.voci.filter((v) => v.corsi.includes(corso))
    return {
      esito: 'doppione',
      corsi: nelPiano.filter((c) => vociCorso.some((v) => v.corsi.includes(c))),
    }
  }
  if (!esameAScelta || esameAScelta === corso) return { esito: 'a-scelta' }
  return { esito: 'fuori-piano', aScelta: esameAScelta }
}
