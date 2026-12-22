import type { CollectionSlug, PayloadRequest, Where } from 'payload'

import { RUOLO_DOCENTE_LABELS, annoAccademicoCorrente, type RuoloDocente } from '@/access/corsi'
import { nomeDipartimento } from '@/collections/Scuole'
import { SEZIONE_ALBO, type SezioneAlbo } from '@/lib/albo'
import { menuSito } from '@/lib/menu'
import type { VoceMenu } from '@/lib/navigazione'

import {
  LUNGHEZZA_MINIMA,
  RISULTATI_PER_PAGINA,
  alternaGruppi,
  ordinaPerPertinenza,
  paroleRicerca,
  punteggioPertinenza,
  normalizzaRicerca,
  vociMenuTrovate,
  type Gruppo,
  type Risultato,
  type TipoRisultato,
} from './ricerca-testo'

export * from './ricerca-testo'
import { payloadClient } from '@/lib/payload'
import { percorsoCalendario, percorsoCorso, percorsoDocente, percorsoScuola } from '@/lib/percorsi'

/**
 * Ricerca interna del sito: un'unica interrogazione su pagine, corsi, docenti, scuole, avvisi,
 * Albertina Press, dottorandi, calendari, Albo e Amministrazione trasparente.
 *
 * Si cerca nei titoli e nei campi brevi (sommario, autori, docenti…), non nel testo completo:
 * il database risponde in pochi millisecondi anche sul piano piccolo di Render. Ogni parola
 * deve comparire (in qualunque ordine): "pittura barzagli" trova "Pittura [B] Prof. Barzagli".
 */

type Doc = Record<string, unknown>

type DefinizioneTipo = {
  /** Etichetta al plurale, per schede e titoli dei gruppi. */
  etichetta: string
  /** Etichetta al singolare, nei suggerimenti dell'header. */
  singolare: string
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
export const TIPI: Record<TipoRisultato, DefinizioneTipo> = {
  pagine: {
    etichetta: 'Pagine',
    singolare: 'Pagina',
    collection: 'pagine',
    pertinenza: true,
    where: like(['titolo', 'sommario']),
    bozze: true,
    sort: 'titolo',
    select: { titolo: true, percorso: true, sommario: true },
    risultato: (d) =>
      s(d.percorso)
        ? { titolo: s(d.titolo), href: `/${s(d.percorso)}`, dettaglio: s(d.sommario) || undefined }
        : null,
  },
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
    select: { titolo: true, sezione: true, pubblicatoIl: true },
    // L'Albo non ha pagine di dettaglio: si apre la sezione già filtrata su quell'atto.
    risultato: (d) => {
      const sezione = s(d.sezione) as SezioneAlbo
      if (!SEZIONE_ALBO[sezione]) return null
      return {
        titolo: s(d.titolo),
        href: `/albo/${sezione}?${new URLSearchParams({ q: s(d.titolo).slice(0, 80) })}`,
        dettaglio: SEZIONE_ALBO[sezione].titolo,
        data: s(d.pubblicatoIl) || undefined,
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

export const ORDINE_TIPI = Object.keys(TIPI) as TipoRisultato[]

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

async function cercaInTipo(
  tipo: TipoRisultato,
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

/** Unisce le pagine della collezione con le voci di menu, senza doppioni. */
function unisciPagine(daMenu: Risultato[], daPagine: Risultato[], q: string) {
  const hrefs = new Set(daPagine.map((r) => r.href))
  return ordinaPerPertinenza([...daPagine, ...daMenu.filter((r) => !hrefs.has(r.href))], q)
}

/** Quanti risultati si leggono per poterli ordinare per pertinenza (tabelle piccole). */
const LIMITE_PERTINENZA = 50

const limitePer = (t: TipoRisultato, limite: number) =>
  TIPI[t].pertinenza ? Math.max(limite, LIMITE_PERTINENZA) : limite

/**
 * Vista "Tutti": i primi risultati di ogni tipo con il totale. I gruppi vuoti restano fuori.
 */
export async function cercaTutto(
  qGrezza: string,
  { perTipo = 5, user }: { perTipo?: number; user?: Utente } = {},
): Promise<Gruppo[]> {
  const q = normalizzaRicerca(qGrezza)
  if (q.length < LUNGHEZZA_MINIMA) return []
  const [menu, ...risposte] = await Promise.all([
    vociMenu().then((v) => vociMenuTrovate(v, q)),
    ...ORDINE_TIPI.map((t) => cercaInTipo(t, q, { limite: limitePer(t, perTipo), user })),
  ])
  return ORDINE_TIPI.flatMap((tipo, i): Gruppo[] => {
    const r = risposte[i]
    if (tipo === 'pagine') {
      const risultati = unisciPagine(menu, r.risultati, q)
      const totale = r.totale + risultati.length - r.risultati.length
      return totale > 0
        ? [
            {
              tipo,
              etichetta: TIPI[tipo].etichetta,
              totale,
              risultati: risultati.slice(0, perTipo),
            },
          ]
        : []
    }
    const risultati = TIPI[tipo].pertinenza ? ordinaPerPertinenza(r.risultati, q) : r.risultati
    return r.totale > 0
      ? [
          {
            tipo,
            etichetta: TIPI[tipo].etichetta,
            totale: r.totale,
            risultati: risultati.slice(0, perTipo),
          },
        ]
      : []
  })
}

/** Un solo tipo, a pagine (scheda "Corsi", "Avvisi"…). */
export async function cercaPerTipo(
  qGrezza: string,
  tipo: TipoRisultato,
  pagina = 1,
  user?: Utente,
): Promise<{ risultati: Risultato[]; totale: number; pagine: number }> {
  const q = normalizzaRicerca(qGrezza)
  if (q.length < LUNGHEZZA_MINIMA) return { risultati: [], totale: 0, pagine: 0 }
  const r = await cercaInTipo(tipo, q, { limite: RISULTATI_PER_PAGINA, pagina, user })
  if (tipo !== 'pagine') return r
  // Le voci di menu stanno in testa alla prima pagina.
  const menu = vociMenuTrovate(await vociMenu(), q)
  const extra = unisciPagine(menu, r.risultati, q).length - r.risultati.length
  return {
    risultati: pagina === 1 ? unisciPagine(menu, r.risultati, q) : r.risultati,
    totale: r.totale + extra,
    pagine: r.pagine,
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
  const q = normalizzaRicerca(qGrezza)
  if (q.length < LUNGHEZZA_MINIMA) return []
  const [menu, ...risposte] = await Promise.all([
    vociMenu().then((v) => vociMenuTrovate(v, q)),
    ...ORDINE_TIPI.map((t) =>
      cercaInTipo(t, q, { limite: limitePer(t, 3), conteggio: false, user }),
    ),
  ])
  const gruppi = ORDINE_TIPI.map((tipo, i) =>
    tipo === 'pagine'
      ? unisciPagine(menu, risposte[i].risultati, q)
      : TIPI[tipo].pertinenza
        ? ordinaPerPertinenza(risposte[i].risultati, q)
        : risposte[i].risultati,
  )
  // Prima i gruppi con il risultato più pertinente: cercando "rosa" il docente Federico Rosa
  // viene prima del corso che insegna.
  // Avvisi e Albo sono tanti e invecchiano: a parità di titolo vengono dopo pagine e corsi.
  const migliore = (g: Risultato[]) =>
    g[0]
      ? punteggioPertinenza(g[0].titolo, q) +
        (g[0].tipo === 'avvisi' || g[0].tipo === 'albo' ? 1 : 0)
      : 9
  const ordinati = gruppi
    .map((g, i) => ({ g: g.slice(0, 3), i, p: migliore(g.slice(0, 3)) }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.g)
  return alternaGruppi(ordinati, massimo).map((r) => ({
    ...r,
    etichettaTipo: TIPI[r.tipo].singolare,
  }))
}
