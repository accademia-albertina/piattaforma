import type { CollectionSlug, PayloadRequest, Where } from 'payload'

import { RUOLO_DOCENTE_LABELS, annoAccademicoCorrente, type RuoloDocente } from '@/access/corsi'
import { nomeDipartimento } from '@/collections/Scuole'
import { SEZIONE_ALBO, soloMese, type SezioneAlbo } from '@/lib/albo'
import { menuSito } from '@/lib/menu'
import type { VoceMenu } from '@/lib/navigazione'
import type { Domanda } from '@/payload-types'
import { lexicalToText, tronca } from '@/utilities/lexicalText'

import {
  LUNGHEZZA_MINIMA,
  RISULTATI_PER_PAGINA,
  alternaGruppi,
  ordinaPerPertinenza,
  paroleRicerca,
  paroleUtili,
  punteggioPertinenza,
  normalizzaRicerca,
  vociMenuTrovate,
  type Gruppo,
  type Risultato,
  type TipoRisultato,
} from './ricerca-testo'

export * from './ricerca-testo'
import { inMemoria } from './ricerca-cache'
import {
  aggiungiAlVocabolario,
  cercaNellIndice,
  correggi,
  estratto,
  preparaVoce,
  type DocumentoIndice,
  type Vocabolario,
  type VoceIndice,
} from './ricerca-indice'
import { payloadClient } from '@/lib/payload'
import {
  percorsoCalendario,
  percorsoCorso,
  percorsoDocente,
  percorsoDomanda,
  percorsoScuola,
} from '@/lib/percorsi'

/**
 * Ricerca interna del sito, senza servizi esterni. Due modi, secondo il contenuto:
 *
 * - domande frequenti e pagine (poche decine): testo intero, con sinonimi, da un indice tenuto
 *   in memoria (ricerca-indice.ts). Capisce anche le domande scritte per esteso;
 * - tutto il resto (corsi, docenti, avvisi, Albo…): titoli e campi brevi nel database, che
 *   risponde in pochi millisecondi anche sul piano piccolo di Render. Ogni parola deve
 *   comparire, in qualunque ordine: "pittura barzagli" trova "Pittura [B] Prof. Barzagli".
 *
 * Se non si trova nulla si riprova correggendo gli errori di battitura con le parole del sito.
 */

type Doc = Record<string, unknown>

type Etichette = {
  /** Etichetta al plurale, per schede e titoli dei gruppi. */
  etichetta: string
  /** Etichetta al singolare, nei suggerimenti dell'header. */
  singolare: string
}

/** Contenuti cercati nel testo intero, dall'indice in memoria. */
type TipoIndice = 'domande' | 'pagine'
type TipoDatabase = Exclude<TipoRisultato, TipoIndice>

type DefinizioneTipo = Etichette & {
  collection: CollectionSlug
  /** Condizione sulla parola cercata; le parole sono già normalizzate. */
  where: (q: string) => Where
  /** Condizioni fisse (solo attivi, solo anno in corso…). */
  filtri?: () => Where[]
  bozze?: boolean
  /** Titoli spesso uguali o simili: si leggono più risultati e si ordinano per pertinenza. */
  pertinenza?: boolean
  sort: string
  select: Record<string, true>
  populate?: Record<string, Record<string, true>>
  depth?: number
  risultato: (d: Doc) => Omit<Risultato, 'tipo'> | null
}

const s = (v: unknown) => (typeof v === 'string' ? v : '')
const nomi = (v: unknown) =>
  Array.isArray(v)
    ? v
        .map((x) => (x && typeof x === 'object' ? s((x as Doc).nomeCompleto) : ''))
        .filter(Boolean)
        .join(', ')
    : ''

/**
 * Ogni parola deve comparire in almeno uno dei campi: "pittura barzagli" trova il corso
 * "Pittura" del docente Barzagli anche se le due parole stanno in campi diversi.
 */
const like =
  (campi: string[]) =>
  (q: string): Where => ({
    and: paroleRicerca(q).map((parola) => ({ or: campi.map((c) => ({ [c]: { like: parola } })) })),
  })

/** Ordine dei gruppi nella vista "Tutti": prima ciò che si cerca più spesso. */
export const TIPI: Record<TipoIndice, Etichette> & Record<TipoDatabase, DefinizioneTipo> = {
  domande: { etichetta: 'Domande frequenti', singolare: 'Domanda' },
  pagine: { etichetta: 'Pagine', singolare: 'Pagina' },
  corsi: {
    etichetta: 'Corsi',
    singolare: 'Corso',
    collection: 'corsi',
    pertinenza: true,
    where: like(['titolo', 'docenti.nomeCompleto']),
    filtri: () => [{ annoAccademico: { equals: annoAccademicoCorrente() } }],
    bozze: true,
    sort: 'titolo',
    select: { titolo: true, slug: true, docenti: true },
    populate: { docenti: { nomeCompleto: true } },
    depth: 1,
    risultato: (d) => ({
      titolo: s(d.titolo),
      href: percorsoCorso(s(d.slug)),
      dettaglio: nomi(d.docenti) || undefined,
    }),
  },
  docenti: {
    etichetta: 'Docenti',
    singolare: 'Docente',
    collection: 'docenti',
    pertinenza: true,
    where: like(['nomeCompleto']),
    filtri: () => [{ attivo: { equals: true } }],
    sort: 'cognome',
    select: { nomeCompleto: true, slug: true, ruolo: true },
    risultato: (d) => ({
      titolo: s(d.nomeCompleto),
      href: percorsoDocente(s(d.slug)),
      dettaglio: RUOLO_DOCENTE_LABELS[s(d.ruolo) as RuoloDocente] ?? undefined,
    }),
  },
  scuole: {
    etichetta: 'Scuole',
    singolare: 'Scuola',
    collection: 'scuole',
    pertinenza: true,
    where: like(['nome']),
    sort: 'nome',
    select: { nome: true, slug: true, dipartimento: true },
    risultato: (d) => ({
      titolo: `Scuola di ${s(d.nome)}`,
      href: percorsoScuola(s(d.slug)),
      dettaglio: nomeDipartimento(s(d.dipartimento)) ?? undefined,
    }),
  },
  avvisi: {
    etichetta: 'Avvisi',
    singolare: 'Avviso',
    collection: 'avvisi',
    where: like(['titolo', 'sommario']),
    bozze: true,
    sort: '-pubblicatoIl',
    select: { titolo: true, slug: true, pubblicatoIl: true },
    risultato: (d) => ({
      titolo: s(d.titolo),
      href: `/avvisi/${s(d.slug)}`,
      data: s(d.pubblicatoIl) || undefined,
    }),
  },
  pubblicazioni: {
    etichetta: 'Albertina Press',
    singolare: 'Albertina Press',
    collection: 'pubblicazioni',
    where: like(['titolo', 'autori', 'isbn']),
    sort: '-numero',
    select: { titolo: true, slug: true, autori: true },
    risultato: (d) => ({
      titolo: s(d.titolo),
      href: `/accademia/albertina-press/${s(d.slug)}`,
      dettaglio: s(d.autori) || undefined,
    }),
  },
  dottorandi: {
    etichetta: 'Dottorandi',
    singolare: 'Dottorando',
    collection: 'dottorandi',
    where: like(['nomeCompleto', 'titoloProgetto']),
    filtri: () => [{ attivo: { equals: true } }],
    sort: 'cognome',
    select: { nomeCompleto: true, slug: true, titoloProgetto: true },
    risultato: (d) => ({
      titolo: s(d.nomeCompleto),
      href: `/dottorati/albertina/dottorandi/${s(d.slug)}`,
      dettaglio: s(d.titoloProgetto) || undefined,
    }),
  },
  calendari: {
    etichetta: 'Orari e calendari',
    singolare: 'Calendario',
    collection: 'calendari',
    pertinenza: true,
    where: like(['titolo', 'sottotitolo']),
    bozze: true,
    sort: 'titolo',
    select: { titolo: true, slug: true, sottotitolo: true },
    risultato: (d) => ({
      titolo: s(d.titolo),
      href: percorsoCalendario(s(d.slug)),
      dettaglio: s(d.sottotitolo) || undefined,
    }),
  },
  albo: {
    etichetta: 'Albo online',
    singolare: 'Albo online',
    collection: 'albo',
    where: like(['titolo']),
    bozze: true,
    sort: '-pubblicatoIl',
    select: { titolo: true, sezione: true, pubblicatoIl: true, wpId: true },
    // L'Albo non ha pagine di dettaglio: si apre la sezione già filtrata su quell'atto.
    risultato: (d) => {
      const sezione = s(d.sezione) as SezioneAlbo
      if (!SEZIONE_ALBO[sezione]) return null
      return {
        titolo: s(d.titolo),
        href: `/albo/${sezione}?${new URLSearchParams({ q: s(d.titolo).slice(0, 80) })}`,
        dettaglio: SEZIONE_ALBO[sezione].titolo,
        // Degli atti importati si sa solo il mese: niente giorno inventato
        data: soloMese({ pubblicatoIl: s(d.pubblicatoIl), wpId: s(d.wpId) })
          ? undefined
          : s(d.pubblicatoIl) || undefined,
      }
    },
  },
  trasparenza: {
    etichetta: 'Amministrazione trasparente',
    singolare: 'Amministrazione trasparente',
    collection: 'trasparenza',
    pertinenza: true,
    where: like(['titolo']),
    bozze: true,
    sort: 'titolo',
    select: { titolo: true, slug: true, sezione: true },
    risultato: (d) => ({
      titolo: s(d.titolo),
      href: `/amministrazione-trasparente/${s(d.slug)}`,
      dettaglio: s(d.sezione) || undefined,
    }),
  },
}

export const isTipo = (v: unknown): v is TipoRisultato =>
  typeof v === 'string' && Object.hasOwn(TIPI, v)

/** Voci dei menu, con il gruppo da cui vengono (due voci "Tasse" non si confondono). */
async function vociMenu(): Promise<VoceMenu[]> {
  const m = await menuSito()
  const con = (voci: VoceMenu[], gruppo?: string) => voci.map((v) => ({ ...v, gruppo }))
  return [
    ...m.colonne.flat().flatMap((g) => con(g.voci, g.titolo)),
    ...con(m.inEvidenza),
    ...con(m.servizi.sinistra),
    ...con(m.servizi.destra),
    ...con(m.footer.link),
    ...con(m.footer.legale),
  ]
}

type Utente = PayloadRequest['user']

async function cercaNelDatabase(
  tipo: TipoDatabase,
  q: string,
  {
    limite,
    pagina = 1,
    conteggio = true,
    user,
  }: { limite: number; pagina?: number; conteggio?: boolean; user?: Utente },
) {
  const def = TIPI[tipo]
  const and: Where[] = [def.where(q), ...(def.filtri?.() ?? [])]
  // Chi è entrato nel pannello vedrebbe anche le bozze mai pubblicate: nella ricerca no.
  if (def.bozze) and.push({ _status: { equals: 'published' } })
  const payload = await payloadClient()
  const res = await payload.find({
    collection: def.collection,
    where: { and },
    sort: def.sort,
    limit: limite,
    page: pagina,
    pagination: conteggio,
    depth: def.depth ?? 0,
    select: def.select,
    populate: def.populate,
    overrideAccess: false,
    user,
  } as Parameters<typeof payload.find>[0])
  const risultati = (res.docs as unknown as Doc[]).flatMap((d) => {
    const r = def.risultato(d)
    return r && r.titolo ? [{ ...r, tipo }] : []
  })
  return {
    risultati,
    totale: conteggio ? res.totalDocs : risultati.length,
    pagine: res.totalPages ?? 1,
  }
}

type VoceDomanda = DocumentoIndice & { risposta: Domanda['risposta'] }

type Indice = {
  domande: VoceIndice<VoceDomanda>[]
  pagine: VoceIndice[]
  vocabolario: Vocabolario
}

/** Campi dei blocchi che non sono testo da leggere. */
const CAMPI_ESCLUSI = new Set(['id', 'blockType', 'blockName', 'url', 'link', 'tipo', 'aspetto'])

/** Tutto il testo dei blocchi di una pagina, in ordine: testi ricchi e campi brevi. */
export function testoBlocchi(valore: unknown): string {
  if (typeof valore === 'string') return valore
  if (Array.isArray(valore)) return valore.map(testoBlocchi).filter(Boolean).join(' ')
  if (!valore || typeof valore !== 'object') return ''
  if ('root' in valore) return lexicalToText(valore, Infinity)
  return Object.entries(valore)
    .filter(([k]) => !CAMPI_ESCLUSI.has(k))
    .map(([, v]) => testoBlocchi(v))
    .filter(Boolean)
    .join(' ')
}

/** L'indice si rifà quando cambia una pagina o una domanda, e comunque ogni 10 minuti. */
const DURATA_INDICE_MS = 10 * 60_000

const indice = () => inMemoria('indice', DURATA_INDICE_MS, creaIndice)

async function creaIndice(): Promise<Indice> {
  const payload = await payloadClient()
  const comuni = { depth: 0, pagination: false, overrideAccess: true } as const
  const pubblicate: Where = { _status: { equals: 'published' } }
  // Una dopo l'altra, non insieme: le pagine intere sono la parte più pesante in memoria
  const domande = await payload.find({
    collection: 'domande',
    where: pubblicate,
    sort: 'ordine',
    select: { domanda: true, risposta: true, altreParole: true, slug: true },
    ...comuni,
  })
  const pagine = await payload.find({
    collection: 'pagine',
    where: pubblicate,
    sort: 'titolo',
    select: { titolo: true, percorso: true, sommario: true, blocchi: true },
    ...comuni,
  })
  const corsi = await payload.find({
    collection: 'corsi',
    where: { and: [pubblicate, { annoAccademico: { equals: annoAccademicoCorrente() } }] },
    select: { titolo: true },
    ...comuni,
  })
  const docenti = await payload.find({
    collection: 'docenti',
    where: { attivo: { equals: true } },
    select: { nomeCompleto: true },
    ...comuni,
  })
  const voci: Indice = {
    domande: domande.docs.map((d) =>
      preparaVoce({
        titolo: d.domanda,
        href: percorsoDomanda(d.slug),
        chiavi: d.altreParole ?? undefined,
        testo: lexicalToText(d.risposta, Infinity),
        risposta: d.risposta,
      }),
    ),
    pagine: pagine.docs.flatMap((d) =>
      d.percorso
        ? [
            preparaVoce({
              titolo: d.titolo,
              href: `/${d.percorso}`,
              sommario: d.sommario ?? undefined,
              testo: testoBlocchi(d.blocchi).replace(/\s+/g, ' '),
            }),
          ]
        : [],
    ),
    vocabolario: new Map(),
  }
  for (const v of [...voci.domande, ...voci.pagine])
    aggiungiAlVocabolario(
      voci.vocabolario,
      `${v.titolo} ${v.sommario ?? ''} ${v.chiavi ?? ''} ${v.testo}`,
    )
  for (const c of corsi.docs) aggiungiAlVocabolario(voci.vocabolario, c.titolo)
  for (const d of docenti.docs) aggiungiAlVocabolario(voci.vocabolario, d.nomeCompleto ?? '')
  return voci
}

/** Domande e pagine trovate nell'indice. Per le domande almeno una parola dev'essere in evidenza. */
async function cercaInIndice(q: string) {
  const { domande, pagine } = await indice()
  const daDomande = cercaNellIndice(domande, q).filter((t) => t.inEvidenza)
  const daPagine = cercaNellIndice(pagine, q)
  return {
    domande: daDomande.map((t): Risultato => ({
      tipo: 'domande',
      titolo: t.voce.titolo,
      href: t.voce.href,
      dettaglio: tronca(t.voce.testo, 140),
    })),
    pagine: daPagine.map((t): Risultato & { inEvidenza: boolean } => ({
      tipo: 'pagine',
      titolo: t.voce.titolo,
      href: t.voce.href,
      // Se la parola è solo nel testo si mostra il punto in cui compare
      dettaglio: (t.forte ? undefined : estratto(t.voce.testo, q)) ?? t.voce.sommario,
      inEvidenza: t.inEvidenza,
    })),
    migliore: daDomande[0],
  }
}

/** Unisce le pagine della collezione con le voci di menu, senza doppioni. */
function unisciPagine(daMenu: Risultato[], daPagine: Risultato[], q: string) {
  const hrefs = new Set(daPagine.map((r) => r.href))
  return ordinaPerPertinenza([...daPagine, ...daMenu.filter((r) => !hrefs.has(r.href))], q)
}

/** Quanti risultati si leggono per poterli ordinare per pertinenza (tabelle piccole). */
const LIMITE_PERTINENZA = 50

const TIPI_DATABASE = (Object.keys(TIPI) as TipoRisultato[]).filter(
  (t): t is TipoDatabase => t !== 'domande' && t !== 'pagine',
)

const limitePer = (t: TipoDatabase, limite: number) =>
  TIPI[t].pertinenza ? Math.max(limite, LIMITE_PERTINENZA) : limite

/** Ogni tipo con i risultati ordinati e il totale, anche i gruppi vuoti. */
async function cercaGruppi(
  q: string,
  { perTipo, conteggio, user }: { perTipo: number; conteggio: boolean; user?: Utente },
) {
  const [menu, daIndice, ...risposte] = await Promise.all([
    vociMenu().then((v) => vociMenuTrovate(v, q)),
    cercaInIndice(q),
    ...TIPI_DATABASE.map((t) =>
      cercaNelDatabase(t, q, { limite: limitePer(t, perTipo), conteggio, user }),
    ),
  ])
  const pagine = unisciPagine(menu, daIndice.pagine, q)
  const gruppi: Gruppo[] = [
    { tipo: 'domande', totale: daIndice.domande.length, risultati: daIndice.domande },
    { tipo: 'pagine', totale: pagine.length, risultati: pagine },
    ...TIPI_DATABASE.map((tipo, i) => ({
      tipo,
      totale: risposte[i].totale,
      risultati: TIPI[tipo].pertinenza
        ? ordinaPerPertinenza(risposte[i].risultati, q)
        : risposte[i].risultati,
    })),
  ].map((g) => ({ ...g, etichetta: TIPI[g.tipo as TipoRisultato].etichetta }) as Gruppo)
  return { gruppi, migliore: daIndice.migliore }
}

/** Ripete la ricerca con gli errori di battitura corretti, se così com'è non trova nulla. */
async function conCorrezione<T>(
  q: string,
  cerca: (q: string) => Promise<T>,
  vuoto: (r: T) => boolean,
): Promise<{ esito: T; corretta?: string }> {
  const esito = await cerca(q)
  if (!vuoto(esito)) return { esito }
  const corretta = correggi(q, (await indice()).vocabolario)
  if (!corretta) return { esito }
  const secondo = await cerca(corretta)
  return vuoto(secondo) ? { esito } : { esito: secondo, corretta }
}

export type RispostaPronta = { domanda: string; href: string; risposta: Domanda['risposta'] }

export type EsitoRicerca = {
  gruppi: Gruppo[]
  /** Testo cercato davvero, se diverso da quello scritto (errore di battitura corretto). */
  corretta?: string
  /** Domanda frequente che risponde a ciò che si è scritto: si mostra per intero. */
  risposta?: RispostaPronta
}

/**
 * Vista "Tutti": i primi risultati di ogni tipo con il totale (i gruppi vuoti restano fuori)
 * e, se c'è, la risposta pronta.
 */
export async function cerca(
  qGrezza: string,
  { perTipo = 5, user }: { perTipo?: number; user?: Utente } = {},
): Promise<EsitoRicerca> {
  const q = normalizzaRicerca(qGrezza)
  if (q.length < LUNGHEZZA_MINIMA) return { gruppi: [] }
  const { esito, corretta } = await conCorrezione(
    q,
    (testo) => cercaGruppi(testo, { perTipo, conteggio: true, user }),
    (r) => r.gruppi.every((g) => g.totale === 0),
  )
  const m = esito.migliore
  // Con una parola sola ("tasse") le domande possibili sono tante: meglio l'elenco
  const pronta = m?.forte && new Set(paroleUtili(corretta ?? q)).size > 1
  return {
    gruppi: esito.gruppi
      .filter((g) => g.totale > 0)
      .map((g) => ({ ...g, risultati: g.risultati.slice(0, perTipo) })),
    corretta,
    risposta: pronta
      ? { domanda: m.voce.titolo, href: m.voce.href, risposta: m.voce.risposta }
      : undefined,
  }
}

/** Solo i gruppi della vista "Tutti". */
export const cercaTutto = async (
  q: string,
  opzioni: { perTipo?: number; user?: Utente } = {},
): Promise<Gruppo[]> => (await cerca(q, opzioni)).gruppi

/** Un solo tipo, a pagine (scheda "Corsi", "Avvisi"…). */
export async function cercaPerTipo(
  qGrezza: string,
  tipo: TipoRisultato,
  pagina = 1,
  user?: Utente,
): Promise<{ risultati: Risultato[]; totale: number; pagine: number }> {
  const q = normalizzaRicerca(qGrezza)
  if (q.length < LUNGHEZZA_MINIMA) return { risultati: [], totale: 0, pagine: 0 }
  if (tipo !== 'domande' && tipo !== 'pagine')
    return cercaNelDatabase(tipo, q, { limite: RISULTATI_PER_PAGINA, pagina, user })
  const trovati = await cercaInIndice(q)
  const tutti =
    tipo === 'domande'
      ? trovati.domande
      : unisciPagine(vociMenuTrovate(await vociMenu(), q), trovati.pagine, q)
  const da = (pagina - 1) * RISULTATI_PER_PAGINA
  return {
    risultati: tutti.slice(da, da + RISULTATI_PER_PAGINA),
    totale: tutti.length,
    pagine: Math.ceil(tutti.length / RISULTATI_PER_PAGINA),
  }
}

export type Suggerimento = Risultato & { etichettaTipo: string }

/**
 * Suggerimenti mentre si scrive nel campo dell'header: pochi risultati, presi a turno dai
 * gruppi (così una parola che compare in 300 avvisi non nasconde il corso o il docente).
 */
export async function suggerimenti(
  qGrezza: string,
  user?: Utente,
  massimo = 8,
): Promise<Suggerimento[]> {
  const scritta = normalizzaRicerca(qGrezza)
  if (scritta.length < LUNGHEZZA_MINIMA) return []
  const { esito, corretta } = await conCorrezione(
    scritta,
    (testo) => cercaGruppi(testo, { perTipo: 3, conteggio: false, user }),
    (r) => r.gruppi.every((g) => g.risultati.length === 0),
  )
  const q = corretta ?? scritta
  // Le pagine che hanno la parola solo nel testo si suggeriscono solo se non c'è altro
  const inEvidenza = (r: Risultato) => (r as { inEvidenza?: boolean }).inEvidenza !== false
  const soloTesto = esito.gruppi.every((g) => !g.risultati.some(inEvidenza))
  const gruppi = esito.gruppi.map((g) => (soloTesto ? g.risultati : g.risultati.filter(inEvidenza)))
  // Prima i gruppi con il risultato più pertinente: cercando "rosa" il docente Federico Rosa
  // viene prima del corso che insegna. Una domanda che risponde a più parole scritte viene
  // prima di tutto, anche se usa parole diverse ("quando pago la retta").
  const risponde = esito.migliore?.forte && new Set(paroleUtili(q)).size > 1
  // Avvisi e Albo sono tanti e invecchiano: a parità di titolo vengono dopo pagine e corsi.
  const migliore = (g: Risultato[]) =>
    !g[0]
      ? 9
      : g[0].tipo === 'domande' && risponde
        ? 0.5
        : punteggioPertinenza(g[0].titolo, q) +
          (g[0].tipo === 'avvisi' || g[0].tipo === 'albo' ? 1 : 0)
  const ordinati = gruppi
    .map((g, i) => ({ g: g.slice(0, 3), i, p: migliore(g.slice(0, 3)) }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.g)
  return alternaGruppi(ordinati, massimo).map(({ tipo, titolo, href, dettaglio, data }) => ({
    tipo,
    titolo,
    href,
    dettaglio,
    data,
    etichettaTipo: TIPI[tipo].singolare,
  }))
}
