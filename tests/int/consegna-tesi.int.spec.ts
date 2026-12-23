// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import { controllaConsegna, dataDiscussione, MAX_PDF, nomeFileConsegna } from '@/lib/consegna-tesi'
import {
  _caricamenti,
  avviaConsegna,
  CARTELLA_CONSEGNE,
  riceviBlocco,
  statoConsegna,
} from '@/lib/consegna-tesi-server'
import { CAMPO_DRIVE } from '@/lib/drive/adattatore'
import { BLOCCO_CARICAMENTO } from '@/lib/drive/api'
import { rimuoviCollegamento, salvaCollegamento } from '@/lib/drive/connessione'
import type { Scuola, User } from '@/payload-types'

let payload: Payload
const PASSWORD = 'Password-di-prova-1!'
const ENV = ['GOOGLE_DRIVE_CLIENT_ID', 'GOOGLE_DRIVE_CLIENT_SECRET', 'DRIVE_ID']
const vecchieEnv: Record<string, string | undefined> = {}

/** Un PDF finto della dimensione voluta. */
const pdf = (n: number) => {
  const b = Buffer.alloc(n, 0x20)
  b.write('%PDF-1.7\n')
  return new Uint8Array(b)
}

/** Finto Drive: cartella, sessione di caricamento a blocchi (308 fino all'ultimo), cestino. */
const chiamate: { metodo: string; url: string; corpo?: string }[] = []
let ricevuti = 0
let fileN = 0
function fintoDrive(input: RequestInfo | URL, init?: RequestInit) {
  const url = String(input)
  const metodo = init?.method ?? 'GET'
  chiamate.push({ metodo, url, corpo: typeof init?.body === 'string' ? init.body : undefined })
  const json = (d: unknown) =>
    new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } })
  if (url.startsWith('https://www.googleapis.com/drive/v3/files?') && metodo === 'GET')
    return json({ files: [] })
  if (url.startsWith('https://www.googleapis.com/drive/v3/files?') && metodo === 'POST')
    return json({ id: 'cartella-consegne' })
  if (url.startsWith('https://www.googleapis.com/upload/')) {
    ricevuti = 0
    return new Response(null, { headers: { location: 'https://upload.prova/consegna' } })
  }
  if (url === 'https://upload.prova/consegna') {
    const intervallo = /bytes (\d+)-(\d+)\/(\d+)/.exec(
      new Headers(init?.headers).get('content-range') ?? '',
    )!
    ricevuti = Number(intervallo[2]) + 1
    if (ricevuti < Number(intervallo[3])) return new Response(null, { status: 308 })
    return json({ id: `pdf-consegnato-${++fileN}` })
  }
  if (metodo === 'PATCH') return json({ id: 'x' })
  return new Response('non previsto', { status: 500 })
}

describe('Consegna della tesi da parte dello studente', () => {
  let studente: User
  let altro: User
  let docente: User
  let admin: User
  let scuola: Scuola
  const campi = { titolo: 'Il segno e la luce nella grafica d’arte', relatore: 'mario rossi' }

  /** Manda tutto il file a blocchi, come il browser. */
  async function consegna(u: User, dati: Uint8Array, c: Record<string, unknown> = campi) {
    const { codice, blocco } = await avviaConsegna(payload, u, c as never, {
      nome: 'tesi.pdf',
      dimensione: dati.byteLength,
    })
    let esito: Awaited<ReturnType<typeof riceviBlocco>> = { fatto: false, ricevuti: 0 }
    for (let i = 0; i < dati.byteLength; i += blocco)
      esito = await riceviBlocco(payload, u, codice, i, dati.subarray(i, i + blocco))
    return esito
  }

  const tesiDi = async (u: User) =>
    (
      await payload.find({
        collection: 'tesi',
        where: { 'consegna.studente': { equals: u.id } },
        overrideAccess: true,
      })
    ).docs[0] as unknown as (Record<string, unknown> & { id: number }) | undefined

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const k of ENV) vecchieEnv[k] = process.env[k]
    Object.assign(process.env, {
      GOOGLE_DRIVE_CLIENT_ID: 'client',
      GOOGLE_DRIVE_CLIENT_SECRET: 'segreto',
      DRIVE_ID: 'cartella-radice',
    })
    await payload.delete({ collection: 'users', where: { email: { like: 'consegna-prova' } } })
    await payload.delete({
      collection: 'users',
      where: { email: { in: ['88881t@albertina.academy', '88882b@albertina.academy'] } },
    })
    // Per primo un admin: con il database vuoto il primo utente diventa comunque amministratore
    admin = await payload.create({
      collection: 'users',
      data: {
        email: 'admin.consegna-prova@albertina.academy',
        password: PASSWORD,
        roles: ['admin'],
      },
    })
    studente = await payload.create({
      collection: 'users',
      data: {
        email: '88881t@albertina.academy',
        password: PASSWORD,
        roles: ['studente'],
        nome: 'GIULIA',
        cognome: 'bianchi',
      },
    })
    altro = await payload.create({
      collection: 'users',
      data: { email: '88882b@albertina.academy', password: PASSWORD, roles: ['studente'] },
    })
    docente = await payload.create({
      collection: 'users',
      data: {
        email: 'doc.consegna-prova@albertina.academy',
        password: PASSWORD,
        roles: ['docente'],
      },
    })
    scuola =
      (await payload.find({ collection: 'scuole', limit: 1 })).docs[0] ??
      (await payload.create({ collection: 'scuole', data: { nome: 'Grafica' } as Scuola }))
    await salvaCollegamento(payload, {
      email: 'noreply@albertina.academy',
      refreshToken: 'refresh-di-prova',
      accessToken: 'accesso-di-prova',
      scade: Date.now() + 3600_000,
      da: 'prova',
    })
  }, 60_000)

  beforeEach(() => {
    chiamate.length = 0
    _caricamenti.clear()
    vi.stubGlobal('fetch', vi.fn(fintoDrive))
  })

  afterAll(async () => {
    vi.unstubAllGlobals()
    await rimuoviCollegamento(payload)
    for (const u of [studente, altro, docente, admin].filter(Boolean)) {
      await payload.delete({
        collection: 'tesi',
        where: { 'consegna.studente': { equals: u.id } },
        overrideAccess: true,
      })
      await payload.delete({ collection: 'users', id: u.id })
    }
    for (const k of ENV) {
      if (vecchieEnv[k] === undefined) delete process.env[k]
      else process.env[k] = vecchieEnv[k]
    }
  })

  it('controllo automatico: PDF, peso, maiuscole e campi obbligatori', () => {
    const file = { nome: 'tesi.pdf', dimensione: 1_000_000, tipo: 'application/pdf' }
    expect(controllaConsegna(campi, file)).toEqual({})
    expect(controllaConsegna({ ...campi, titolo: 'IL SEGNO E LA LUCE' }, file).titolo).toMatch(
      /maiuscolo/,
    )
    expect(controllaConsegna({ ...campi, relatore: '' }, file).relatore).toBeTruthy()
    expect(controllaConsegna(campi, { ...file, nome: 'tesi.docx', tipo: '' }).file).toMatch(/PDF/)
    expect(controllaConsegna(campi, { ...file, dimensione: MAX_PDF + 1 }).file).toMatch(/100 MB/)
    expect(controllaConsegna(campi, { ...file, dimensione: 100 }).file).toMatch(/vuoto/)
    expect(controllaConsegna(campi, null).file).toBeTruthy()
    expect(controllaConsegna(campi, file, { serveScuola: true }).scuola).toBeTruthy()
    expect(nomeFileConsegna('88881t@albertina.academy', 'Il segno è luce!')).toBe(
      '88881t-il-segno-e-luce.pdf',
    )
    // Consegna a dicembre → sessione invernale dello stesso anno accademico
    expect(dataDiscussione(new Date('2026-12-22T10:00:00Z'))).toBe('2027-01')
  })

  it('solo gli studenti possono consegnare', async () => {
    expect((await statoConsegna(payload, docente)).tipo).toBe('non-studente')
    await expect(
      avviaConsegna(payload, docente, campi, { nome: 'tesi.pdf', dimensione: 50_000 }),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('senza profilo di studio chiede la scuola', async () => {
    const s = await statoConsegna(payload, altro)
    expect(s).toMatchObject({ tipo: 'da-consegnare', serveScuola: true })
    await expect(
      avviaConsegna(payload, altro, campi, { nome: 'tesi.pdf', dimensione: 50_000 }),
    ).rejects.toThrow(/scuola/)
  })

  it('rifiuta un file che non è un PDF', async () => {
    const { codice } = await avviaConsegna(
      payload,
      altro,
      { ...campi, scuola: scuola.id },
      { nome: 'tesi.pdf', dimensione: 50_000 },
    )
    const finto = new Uint8Array(50_000).fill(0x41)
    await expect(riceviBlocco(payload, altro, codice, 0, finto)).rejects.toThrow(/PDF valido/)
    expect(await tesiDi(altro)).toBeUndefined()
  })

  it('consegna a blocchi: la tesi entra nell’archivio da verificare, una volta sola', async () => {
    const dati = pdf(BLOCCO_CARICAMENTO + 40_000)
    const esito = await consegna(studente, dati, { ...campi, scuola: scuola.id })
    expect(esito).toEqual({ fatto: true })
    // Due blocchi verso Drive, nella cartella delle consegne
    expect(chiamate.filter((c) => c.url === 'https://upload.prova/consegna')).toHaveLength(2)
    const avvio = chiamate.find((c) => c.url.startsWith('https://www.googleapis.com/upload/'))!
    expect(JSON.parse(avvio.corpo!)).toMatchObject({
      name: '88881t-il-segno-e-la-luce-nella-grafica-d-arte.pdf',
      parents: ['cartella-consegne'],
    })
    expect(chiamate.some((c) => c.metodo === 'POST' && c.corpo?.includes(CARTELLA_CONSEGNE))).toBe(
      true,
    )

    const t = await tesiDi(studente)
    expect(t).toMatchObject({
      titolo: campi.titolo,
      relatore: 'Mario Rossi',
      autore: 'Giulia Bianchi',
      livello: 'triennio',
      stato: 'da-verificare',
      mimeType: 'application/pdf',
      filesize: dati.byteLength,
      [CAMPO_DRIVE]: 'pdf-consegnato-1',
    })
    expect(['invernale', 'estiva', 'autunnale']).toContain(t!.sessione)

    // Seconda volta: rifiutata
    expect((await statoConsegna(payload, studente)).tipo).toBe('consegnata')
    await expect(
      avviaConsegna(payload, studente, campi, { nome: 'tesi.pdf', dimensione: 50_000 }),
    ).rejects.toMatchObject({ status: 409 })
  })

  it('i blocchi valgono solo per chi ha aperto il caricamento e nell’ordine', async () => {
    const { codice } = await avviaConsegna(
      payload,
      altro,
      { ...campi, scuola: scuola.id },
      { nome: 'tesi.pdf', dimensione: 50_000 },
    )
    await expect(riceviBlocco(payload, studente, codice, 0, pdf(50_000))).rejects.toMatchObject({
      status: 410,
    })
    await expect(
      riceviBlocco(payload, altro, codice, 10, pdf(50_000).subarray(10)),
    ).rejects.toMatchObject({ status: 409 })
  })

  it('con il nuovo caricamento consentito, il PDF nuovo sostituisce il vecchio', async () => {
    const prima = (await tesiDi(studente))!
    await payload.update({
      collection: 'tesi',
      id: prima.id,
      data: { stato: 'approvata', consegna: { ricaricaConsentita: true } },
      overrideAccess: true,
    })
    expect(await statoConsegna(payload, studente)).toMatchObject({
      tipo: 'da-consegnare',
      ricarica: true,
    })
    await consegna(studente, pdf(60_000), {
      titolo: 'Il segno e la luce, versione finale',
      relatore: 'Mario Rossi',
    })
    const dopo = (await tesiDi(studente))!
    expect(dopo.id).toBe(prima.id)
    expect(dopo).toMatchObject({
      titolo: 'Il segno e la luce, versione finale',
      stato: 'da-verificare',
      [CAMPO_DRIVE]: 'pdf-consegnato-2',
      consegna: expect.objectContaining({ ricaricaConsentita: false }),
    })
    // Il vecchio PDF va nel cestino di Drive
    expect(
      chiamate.some((c) => c.metodo === 'PATCH' && c.url.includes('/files/pdf-consegnato-1?')),
    ).toBe(true)
    expect((await statoConsegna(payload, studente)).tipo).toBe('consegnata')
  })

  it('con l’archivio aperto a tutti, le tesi da verificare restano ai supervisori', async () => {
    await payload.updateGlobal({ slug: 'archivio-tesi', data: { consultazione: 'account' } })
    try {
      const { docs } = await payload.find({
        collection: 'tesi',
        where: { 'consegna.studente': { equals: studente.id } },
        user: docente,
        overrideAccess: false,
      })
      expect(docs).toHaveLength(0)
    } finally {
      await payload.updateGlobal({ slug: 'archivio-tesi', data: { consultazione: 'supervisori' } })
    }
  })
})
