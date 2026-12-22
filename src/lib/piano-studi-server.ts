/**
 * Piano di studi dello studente letto dal database: profilo, corsi dell'anno, offerta formativa.
 * Le regole sono in ./piano-studi (senza database).
 */
import type { Payload, PayloadRequest } from 'payload'

import { datiStudente } from '@/access/iscrizioni'
import type { Livello, RigaOfferta } from '@/lib/offerta-formativa'
import type { ProfiloStudio, RegoleIscrizioni } from '@/payload-types'
import { ANNO as ANNO_OFFERTA } from '@/seed/offerta-formativa'
import righeOfferta from '@/seed/offerta-formativa/offerta-2026-2027.json'

import {
  esitoIscrizione,
  etichettaAnnoDiCorso,
  pianoDelloStudente,
  type AnnoVoce,
  type CorsoPerPiano,
  type EsitoPiano,
  type PianoStudente,
  type VoceDiPiano,
} from './piano-studi'

export type ModoControllo = NonNullable<RegoleIscrizioni['controlloPiano']>

const idDi = (v: unknown) =>
  (v && typeof v === 'object' ? (v as { id: number }).id : v) as number | null | undefined

export async function modoControllo(payload: Payload, req?: Partial<PayloadRequest>) {
  const regole = await payload
    .findGlobal({ slug: 'regole-iscrizioni', depth: 0, req, overrideAccess: true })
    .catch(() => null)
  return (regole?.controlloPiano ?? 'avviso') as ModoControllo
}

export async function profiloDi(
  payload: Payload,
  studente: number,
  req?: Partial<PayloadRequest>,
): Promise<ProfiloStudio | null> {
  const { docs } = await payload.find({
    collection: 'profili-studio',
    where: { studente: { equals: studente } },
    depth: 0,
    limit: 1,
    req,
    overrideAccess: true,
  })
  return docs[0] ?? null
}

/** Voci dell'offerta senza docente (nessun corso le riporta), con l'id della scuola. */
export async function righeSenzaCorso(
  payload: Payload,
  annoAccademico: string,
  req?: Partial<PayloadRequest>,
): Promise<VoceDiPiano[]> {
  if (annoAccademico !== ANNO_OFFERTA) return []
  const { docs } = await payload.find({
    collection: 'scuole',
    depth: 0,
    pagination: false,
    req,
    overrideAccess: true,
    select: { slug: true },
  })
  const idScuola = new Map(docs.map((s) => [s.slug, s.id]))
  return (righeOfferta as RigaOfferta[]).flatMap((r) => {
    const scuola = idScuola.get(r.scuola)
    if (r.docenti.length || !scuola || !r.livello) return []
    const anno: AnnoVoce = r.anno === 1 || r.anno === 2 || r.anno === 3 ? `${r.anno}` : 'scelta'
    return [
      {
        scuola,
        livello: r.livello,
        indirizzo: r.indirizzo,
        ordinamento: r.ordinamento,
        anno,
        denominazione: r.denominazione,
        codice: r.codice,
        cfa: r.cfa,
      },
    ]
  })
}

/** Corsi pubblicati dell'anno, con i soli campi che servono al piano. */
export async function corsiDellAnno(
  payload: Payload,
  annoAccademico: string,
  req?: Partial<PayloadRequest>,
): Promise<CorsoPerPiano[]> {
  const { docs } = await payload.find({
    collection: 'corsi',
    where: { annoAccademico: { equals: annoAccademico }, _status: { equals: 'published' } },
    depth: 0,
    pagination: false,
    req,
    overrideAccess: true,
    select: { titolo: true, livelli: true, piani: true },
  })
  return docs as unknown as CorsoPerPiano[]
}

export async function pianoDi(
  payload: Payload,
  profilo: ProfiloStudio,
  annoAccademico: string,
  req?: Partial<PayloadRequest>,
): Promise<PianoStudente> {
  const [corsi, senzaCorso] = await Promise.all([
    corsiDellAnno(payload, annoAccademico, req),
    righeSenzaCorso(payload, annoAccademico, req),
  ])
  return pianoDelloStudente(
    {
      scuola: idDi(profilo.scuola)!,
      livello: profilo.livello as Livello,
      indirizzo: profilo.indirizzo,
      immatricolazione: profilo.immatricolazione,
    },
    annoAccademico,
    corsi,
    senzaCorso,
  )
}

export type Valutazione = {
  modo: ModoControllo
  profilo: ProfiloStudio | null
  esito: EsitoPiano | { esito: 'senza-profilo' }
}

/**
 * Come vale l'iscrizione dello studente al corso, secondo il piano. Non blocca niente: decide
 * chi la usa (hook delle iscrizioni, pagina del corso) in base a `modo`.
 */
export async function valutaIscrizione(
  payload: Payload,
  {
    studente,
    email,
    corso,
    annoAccademico,
    tipo = 'corso',
  }: {
    studente: number
    email: string
    corso: number
    annoAccademico: string
    /** Per gli esami conta solo che il corso sia nel piano (o a scelta, o autorizzato). */
    tipo?: 'corso' | 'esame'
  },
  req?: Partial<PayloadRequest>,
): Promise<Valutazione> {
  const modo = await modoControllo(payload, req)
  if (modo === 'spento' || !datiStudente(email))
    return { modo, profilo: null, esito: { esito: 'libero' } }
  const profilo = await profiloDi(payload, studente, req)
  if (!profilo) return { modo, profilo, esito: { esito: 'senza-profilo' } }

  const [piano, iscrizioni] = await Promise.all([
    pianoDi(payload, profilo, annoAccademico, req),
    tipo === 'esame'
      ? { docs: [] }
      : payload.find({
          collection: 'iscrizioni-corsi',
          where: {
            studente: { equals: studente },
            'corso.annoAccademico': { equals: annoAccademico },
          },
          depth: 0,
          pagination: false,
          req,
          overrideAccess: true,
          select: { corso: true },
        }),
  ])
  const esito = esitoIscrizione({
    piano,
    corso,
    iscritto: iscrizioni.docs.map((i) => idDi(i.corso)!).filter((c) => c !== corso),
    esameAScelta: idDi(profilo.esameAScelta),
    deroghe: (profilo.deroghe ?? []).map((d) => idDi(d)!),
  })
  return { modo, profilo, esito }
}

/** Messaggio per lo studente quando l'iscrizione non vale secondo il piano. */
export function messaggioFuoriPiano(
  esito: Valutazione['esito'],
  titoli: Map<number, string> = new Map(),
): string | null {
  switch (esito.esito) {
    case 'senza-profilo':
      return 'Prima di iscriverti indica la tua scuola e l’anno di immatricolazione in “La mia area”.'
    case 'fuori-piano':
      return `Questo corso non è nel tuo piano di studi e hai già scelto il tuo esame a scelta${
        titoli.get(esito.aScelta) ? ` (${titoli.get(esito.aScelta)})` : ''
      }. Per cambiarlo annulla quell’iscrizione o scrivi alla segreteria.`
    case 'doppione':
      return `Per questo insegnamento sei già iscritto a un altro corso${
        esito.corsi.length && titoli.get(esito.corsi[0]) ? ` (${titoli.get(esito.corsi[0])})` : ''
      }: puoi seguirne uno solo.`
    default:
      return null
  }
}

/**
 * Controllo del piano in un'iscrizione (hook beforeChange di corsi ed esami). Con il blocco
 * rifiuta ciò che il piano non ammette; la prima iscrizione fuori piano diventa l'esame a
 * scelta (si salva dopo, in `registraEsameAScelta`, solo se l'iscrizione va a buon fine).
 */
export async function controllaPiano(
  req: PayloadRequest,
  dati: Parameters<typeof valutaIscrizione>[1],
  rifiuta: (messaggio: string, status?: number) => never,
) {
  const { modo, profilo, esito } = await valutaIscrizione(req.payload, dati, req)
  if (modo === 'blocco') {
    const ids =
      esito.esito === 'fuori-piano'
        ? [esito.aScelta]
        : esito.esito === 'doppione'
          ? esito.corsi
          : []
    const titoli = new Map<number, string>()
    if (ids.length) {
      const { docs } = await req.payload.find({
        collection: 'corsi',
        where: { id: { in: ids } },
        depth: 0,
        pagination: false,
        req,
        overrideAccess: true,
        select: { titolo: true },
      })
      for (const c of docs) titoli.set(c.id, c.titolo)
    }
    const messaggio = messaggioFuoriPiano(esito, titoli)
    if (messaggio) rifiuta(messaggio, 403)
  }
  if (esito.esito === 'a-scelta' && profilo && !profilo.esameAScelta) {
    req.context.esameAScelta = { profilo: profilo.id, corso: dati.corso }
  }
}

/** Dopo l'iscrizione: salva l'esame a scelta deciso in `controllaPiano`. */
export async function registraEsameAScelta(req: PayloadRequest) {
  const da = req.context.esameAScelta as { profilo: number; corso: number } | undefined
  if (!da) return
  delete req.context.esameAScelta
  await req.payload.update({
    collection: 'profili-studio',
    id: da.profilo,
    data: { esameAScelta: da.corso },
    req,
    overrideAccess: true,
    context: { pianoSistema: true },
  })
}

/**
 * Dopo un annullamento: se il corso era l'esame a scelta e non resta nessuna iscrizione
 * (al corso o ai suoi appelli), l'esame a scelta torna libero.
 */
export async function liberaEsameAScelta(req: PayloadRequest, studente: number, corso: number) {
  const profilo = await profiloDi(req.payload, studente, req)
  if (!profilo || idDi(profilo.esameAScelta) !== corso) return
  const filtro = { studente: { equals: studente }, corso: { equals: corso } }
  const [corsi, esami] = await Promise.all([
    req.payload.count({ collection: 'iscrizioni-corsi', where: filtro, req, overrideAccess: true }),
    req.payload.count({ collection: 'iscrizioni-esami', where: filtro, req, overrideAccess: true }),
  ])
  if (corsi.totalDocs + esami.totalDocs > 0) return
  await req.payload.update({
    collection: 'profili-studio',
    id: profilo.id,
    data: { esameAScelta: null },
    req,
    overrideAccess: true,
    context: { pianoSistema: true },
  })
}

/** Indirizzi di ogni scuola per livello, dai corsi dell'anno e dall'offerta formativa. */
export function indirizziPerScuola(corsi: CorsoPerPiano[], senzaCorso: VoceDiPiano[]) {
  const mappa = new Map<string, Set<string>>()
  const voci = [
    ...corsi.flatMap((c) => (c.piani ?? []).map((v) => ({ ...v, scuola: idDi(v.scuola) ?? null }))),
    ...senzaCorso,
  ]
  for (const v of voci) {
    if (v.scuola == null || !v.indirizzo) continue
    const k = `${v.scuola}|${v.livello}`
    mappa.set(k, (mappa.get(k) ?? new Set()).add(v.indirizzo))
  }
  return (scuola: number, livello: Livello) =>
    [...(mappa.get(`${scuola}|${livello}`) ?? [])].sort((a, b) => a.localeCompare(b, 'it'))
}

export const ETICHETTA_ANNO: Record<AnnoVoce, string> = {
  '1': 'Primo anno',
  '2': 'Secondo anno',
  '3': 'Terzo anno',
  scelta: 'Insegnamenti a scelta del piano',
}

/**
 * Tutto ciò che serve a “La mia area” per il piano di studi: opzioni del modulo, profilo,
 * piano per anno con i corsi (e se lo studente è iscritto), esame a scelta.
 */
export async function pianoPerLaMiaArea(
  payload: Payload,
  user: { id: number; email: string },
  annoAccademico: string,
) {
  const dati = datiStudente(user.email)
  if (!dati) return null
  const [modo, profilo, corsi, senzaCorso, scuole, iscrizioni, esami] = await Promise.all([
    modoControllo(payload),
    profiloDi(payload, user.id),
    corsiDellAnno(payload, annoAccademico),
    righeSenzaCorso(payload, annoAccademico),
    payload.find({
      collection: 'scuole',
      depth: 0,
      pagination: false,
      sort: 'nome',
      overrideAccess: true,
      select: { nome: true, slug: true, triennio: { attivo: true }, biennio: { attivo: true } },
    }),
    payload.find({
      collection: 'iscrizioni-corsi',
      where: { studente: { equals: user.id } },
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: { corso: true },
    }),
    payload.count({
      collection: 'iscrizioni-esami',
      where: { studente: { equals: user.id } },
      overrideAccess: true,
    }),
  ])
  if (modo === 'spento') return null

  const indirizzi = indirizziPerScuola(corsi, senzaCorso)
  const opzioniScuole = scuole.docs
    .filter(
      (s) =>
        (s as Record<string, { attivo?: boolean | null } | undefined>)[dati.livello]?.attivo !==
        false,
    )
    .map((s) => ({ id: s.id, nome: s.nome, indirizzi: indirizzi(s.id, dati.livello) }))
  const inizioAnno = Number(annoAccademico.slice(0, 4))
  const anni = Array.from({ length: 10 }, (_, i) => `${inizioAnno - i}/${inizioAnno - i + 1}`)
  const iscritto = new Set(iscrizioni.docs.map((i) => idDi(i.corso)))
  const base = { modo, livello: dati.livello, opzioniScuole, anni }
  if (!profilo) return { ...base, profilo: null }

  const piano = pianoDelloStudente(
    {
      scuola: idDi(profilo.scuola)!,
      livello: dati.livello,
      indirizzo: profilo.indirizzo,
      immatricolazione: profilo.immatricolazione,
    },
    annoAccademico,
    corsi,
    senzaCorso,
  )
  const aScelta = idDi(profilo.esameAScelta)
  const daMostrare = [...new Set([...piano.corsiDelPiano, ...(aScelta ? [aScelta] : [])])]
  const { docs: dettagli } = daMostrare.length
    ? await payload.find({
        collection: 'corsi',
        where: { id: { in: daMostrare } },
        depth: 1,
        pagination: false,
        overrideAccess: true,
        select: { titolo: true, slug: true, docenti: true },
        populate: { docenti: { nomeCompleto: true } },
      })
    : { docs: [] }
  const perId = new Map(dettagli.map((c) => [c.id, c]))
  const corsoNelPiano = (id: number) => {
    const c = perId.get(id)
    if (!c) return []
    const docenti = (c.docenti ?? [])
      .map((d) => (typeof d === 'object' ? d.nomeCompleto : null))
      .filter(Boolean)
      .join(', ')
    return [{ id, titolo: c.titolo, href: `/corsi/${c.slug}`, docenti, iscritto: iscritto.has(id) }]
  }

  const gruppi = (['1', '2', '3', 'scelta'] as AnnoVoce[])
    .map((anno) => ({
      titolo: ETICHETTA_ANNO[anno],
      voci: piano.voci
        .filter((v) => v.voce.anno === anno)
        .map((v) => ({
          id: chiaveVoceStudente(v.voce),
          denominazione: v.voce.denominazione,
          cfa: v.voce.cfa,
          ripiego: v.ripiego,
          corsi: v.corsi.flatMap(corsoNelPiano),
        })),
    }))
    .filter((g) => g.voci.length)

  const scuola = scuole.docs.find((s) => s.id === idDi(profilo.scuola))
  const esameAScelta = aScelta ? (corsoNelPiano(aScelta)[0] ?? null) : null
  return {
    ...base,
    profilo,
    scuolaNome: scuola?.nome ?? '',
    annoDiCorso: etichettaAnnoDiCorso(piano.annoDiCorso, dati.livello),
    modificabile: !profilo.compilatoDallaSegreteria && iscritto.size + esami.totalDocs === 0,
    gruppi,
    esameAScelta: esameAScelta ? { titolo: esameAScelta.titolo, href: esameAScelta.href } : null,
  }
}

const chiaveVoceStudente = (v: VoceDiPiano) =>
  [v.anno, v.ordinamento ?? '', v.denominazione].join('|')

/** Indirizzi di una scuola per un livello nell'anno accademico (vuoto = la scuola non ne ha). */
export async function indirizziDellaScuola(
  payload: Payload,
  scuola: number,
  livello: Livello,
  annoAccademico: string,
  req?: Partial<PayloadRequest>,
) {
  const [corsi, senzaCorso] = await Promise.all([
    corsiDellAnno(payload, annoAccademico, req),
    righeSenzaCorso(payload, annoAccademico, req),
  ])
  return indirizziPerScuola(corsi, senzaCorso)(scuola, livello)
}

/**
 * Riga sul piano nella pagina del corso, per lo studente non ancora iscritto: dice se il corso è
 * nel piano o vale come esame a scelta e, con il blocco, se non può iscriversi.
 */
export async function notaPianoCorso(
  payload: Payload,
  user: { id: number; email: string },
  corso: { id: number; annoAccademico: string },
): Promise<{ testo: string; blocca: boolean } | null> {
  const { modo, profilo, esito } = await valutaIscrizione(payload, {
    studente: user.id,
    email: user.email,
    corso: corso.id,
    annoAccademico: corso.annoAccademico,
  })
  const blocco = modo === 'blocco'
  switch (esito.esito) {
    case 'nel-piano':
      return { testo: 'Questo corso è nel tuo piano di studi.', blocca: false }
    case 'deroga':
      return { testo: 'La segreteria ti ha autorizzato a seguire questo corso.', blocca: false }
    case 'a-scelta':
      return {
        testo:
          idDi(profilo?.esameAScelta) === corso.id
            ? 'Questo corso è il tuo esame a scelta.'
            : 'Questo corso non è nel tuo piano di studi: se ti iscrivi vale come il tuo esame a scelta.',
        blocca: false,
      }
    case 'senza-profilo':
      return {
        testo: blocco
          ? messaggioFuoriPiano(esito)!
          : 'Indica scuola e anno di immatricolazione in “La mia area” per sapere se questo corso è nel tuo piano.',
        blocca: blocco,
      }
    case 'fuori-piano':
    case 'doppione': {
      const ids = esito.esito === 'fuori-piano' ? [esito.aScelta] : esito.corsi
      const { docs } = await payload.find({
        collection: 'corsi',
        where: { id: { in: ids } },
        depth: 0,
        pagination: false,
        overrideAccess: true,
        select: { titolo: true },
      })
      const titoli = new Map(docs.map((c) => [c.id, c.titolo]))
      if (blocco) return { testo: messaggioFuoriPiano(esito, titoli)!, blocca: true }
      const titolo = titoli.get(ids[0])
      return {
        testo:
          esito.esito === 'fuori-piano'
            ? `Questo corso non è nel tuo piano di studi e il tuo esame a scelta è già ${titolo ? `“${titolo}”` : 'un altro corso'}. Per ora l’iscrizione è comunque possibile.`
            : `Per questo insegnamento sei già iscritto a ${titolo ? `“${titolo}”` : 'un altro corso'}. Per ora l’iscrizione è comunque possibile.`,
        blocca: false,
      }
    }
    default:
      return null
  }
}
