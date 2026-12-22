// @vitest-environment node
import { createLocalReq, getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { puliziaSegnalazioni } from '@/collections/Segnalazioni'
import { azzeraLimiti, INVII_PER_ORA } from '@/lib/moduli'
import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const utente = (email: string, roles: User['roles']) =>
  payload.create({ collection: 'users', data: { email, password: PASSWORD, roles } })
const rifiutato = (p: Promise<unknown>) => p.then(() => false).catch(() => true)

type Handler = { path: string; handler: (req: unknown) => Promise<Response> }

/** Chiama un endpoint come farebbe il sito, da un certo IP. */
async function chiama(
  dove: { collezione: 'segnalazioni' } | { globale: 'moduli-contatto' },
  corpo: Record<string, unknown>,
  o: { user?: User; ip?: string; file?: unknown } = {},
) {
  const endpoints = (
    'collezione' in dove
      ? payload.collections[dove.collezione].config.endpoints
      : payload.config.globals.find((g) => g.slug === dove.globale)!.endpoints
  ) as Handler[]
  const ep = endpoints.find((e) => e.path === '/invia')!
  const req = await createLocalReq({ user: o.user as never }, payload)
  Object.assign(req, {
    json: async () => corpo,
    headers: new Headers({ 'x-forwarded-for': o.ip ?? '10.0.0.1', 'user-agent': 'Test/1.0' }),
    file: o.file,
  })
  const r = await ep.handler(req)
  return {
    status: r.status,
    corpo: (await r.json()) as { ok?: boolean; errors?: { message: string }[] },
  }
}

const segnalazioni = () =>
  payload.find({ collection: 'segnalazioni', sort: '-createdAt', overrideAccess: true, depth: 1 })

/** L'email parte senza far aspettare: si aspetta che compaia nel registro. */
async function emailA(destinatario: string) {
  for (let i = 0; i < 40; i++) {
    const { docs } = await payload.find({
      collection: 'email-inviate',
      where: { destinatario: { contains: destinatario } },
      sort: '-createdAt',
      limit: 1,
      overrideAccess: true,
    })
    if (docs[0]) return docs[0]
    await new Promise((r) => setTimeout(r, 50))
  }
  return null
}

const valida = {
  tipo: 'link',
  descrizione: 'Il PDF del manifesto non si apre.',
  pagina: '/didattica/manifesto-degli-studi',
}

describe('Segnalazioni e modulo Contatti', () => {
  let admin: User
  let redazione: User
  let studente: User

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'segnalazioni', where: {}, overrideAccess: true })
    await payload.delete({ collection: 'email-inviate', where: {}, overrideAccess: true })
    await payload.delete({
      collection: 'users',
      where: { email: { like: '.segnalazioni@' } },
      overrideAccess: true,
    })
    await payload.updateGlobal({
      slug: 'moduli-contatto',
      data: {
        uffici: [{ nome: 'Biblioteca', email: 'biblioteca@albertina.academy' }],
        emailSegnalazioni: 'gestione@albertina.academy',
        emailAccessibilita: 'rtd@albertina.academy',
      },
    })
    admin = await utente('admin.segnalazioni@albertina.academy', ['admin'])
    redazione = await utente('redazione.segnalazioni@albertina.academy', ['redazione'])
    studente = await utente('12345t.segnalazioni@albertina.academy', ['studente'])
  })

  beforeEach(() => azzeraLimiti())

  afterAll(async () => {
    await payload.delete({ collection: 'segnalazioni', where: {}, overrideAccess: true })
    await payload.delete({
      collection: 'users',
      where: { email: { like: '.segnalazioni@' } },
      overrideAccess: true,
    })
  })

  it('chi visita il sito invia una segnalazione: salvata e avvisati gli admin', async () => {
    const r = await chiama({ collezione: 'segnalazioni' }, { ...valida, email: 'Mario@Esempio.it' })
    expect(r.status).toBe(200)
    const [s] = (await segnalazioni()).docs
    expect(s).toMatchObject({
      tipo: 'link',
      stato: 'nuova',
      pagina: '/didattica/manifesto-degli-studi',
      email: 'mario@esempio.it',
      browser: 'Test/1.0',
      riassunto: 'Il PDF del manifesto non si apre.',
    })
    const mail = await emailA('gestione@albertina.academy')
    expect(mail?.oggetto).toBe('Segnalazione dal sito: un link o un file che non si apre')
  })

  it('le segnalazioni di accessibilità arrivano anche al RTD', async () => {
    await chiama({ collezione: 'segnalazioni' }, { ...valida, tipo: 'accessibilita' })
    const mail = await emailA('rtd@albertina.academy')
    expect(mail?.destinatario).toContain('gestione@albertina.academy')
  })

  it('collega l’account di chi ha fatto l’accesso', async () => {
    await chiama({ collezione: 'segnalazioni' }, valida, { user: studente })
    const [s] = (await segnalazioni()).docs
    expect(typeof s.utente === 'object' ? s.utente?.id : s.utente).toBe(studente.id)
  })

  it('rifiuta dati mancanti o sbagliati e ignora gli indirizzi esterni', async () => {
    expect(
      (await chiama({ collezione: 'segnalazioni' }, { descrizione: 'Ciao ciao' })).status,
    ).toBe(400)
    expect(
      (await chiama({ collezione: 'segnalazioni' }, { tipo: 'link', descrizione: '' })).status,
    ).toBe(400)
    expect(
      (await chiama({ collezione: 'segnalazioni' }, { ...valida, email: 'non-valida' })).status,
    ).toBe(400)
    await chiama({ collezione: 'segnalazioni' }, { ...valida, pagina: 'https://spam.example' })
    const [s] = (await segnalazioni()).docs
    expect(s.pagina).toBeFalsy()
  })

  it('lo spam riceve “ok” ma non salva nulla', async () => {
    const prima = (await segnalazioni()).totalDocs
    const r = await chiama({ collezione: 'segnalazioni' }, { ...valida, sitoWeb: 'http://x' })
    expect(r.corpo.ok).toBe(true)
    await chiama({ collezione: 'segnalazioni' }, { ...valida, apertoIl: Date.now() })
    expect((await segnalazioni()).totalDocs).toBe(prima)
  })

  it('limita gli invii da uno stesso IP', async () => {
    for (let i = 0; i < INVII_PER_ORA; i++) {
      expect(
        (await chiama({ collezione: 'segnalazioni' }, valida, { ip: '10.9.9.9' })).status,
      ).toBe(200)
    }
    expect((await chiama({ collezione: 'segnalazioni' }, valida, { ip: '10.9.9.9' })).status).toBe(
      429,
    )
    expect((await chiama({ collezione: 'segnalazioni' }, valida, { ip: '10.9.9.8' })).status).toBe(
      200,
    )
  })

  it('salva lo screenshot, visibile solo agli admin, e lo cancella con la segnalazione', async () => {
    const png = await sharp({
      create: { width: 40, height: 30, channels: 3, background: '#a23130' },
    })
      .png()
      .toBuffer()
    const file = { data: png, mimetype: 'image/png', name: 'schermata.png', size: png.length }
    expect((await chiama({ collezione: 'segnalazioni' }, valida, { file })).status).toBe(200)
    const [s] = (await segnalazioni()).docs
    const id = typeof s.schermata === 'object' ? s.schermata!.id : s.schermata!
    expect(
      await rifiutato(
        payload.findByID({
          collection: 'allegati-segnalazioni',
          id,
          overrideAccess: false,
          user: studente,
        }),
      ),
    ).toBe(true)
    const visto = await payload.findByID({
      collection: 'allegati-segnalazioni',
      id,
      overrideAccess: false,
      user: admin,
    })
    expect(visto.mimeType).toBe('image/webp')
    await payload.delete({
      collection: 'segnalazioni',
      id: s.id,
      overrideAccess: false,
      user: admin,
    })
    expect(
      await rifiutato(
        payload.findByID({ collection: 'allegati-segnalazioni', id, overrideAccess: true }),
      ),
    ).toBe(true)
  })

  it('rifiuta file che non sono immagini', async () => {
    const file = {
      data: Buffer.from('%PDF-1.4'),
      mimetype: 'application/pdf',
      name: 'a.pdf',
      size: 8,
    }
    expect((await chiama({ collezione: 'segnalazioni' }, valida, { file })).status).toBe(400)
  })

  it('solo gli admin leggono e gestiscono le segnalazioni; nessuno le crea dal pannello', async () => {
    for (const user of [redazione, studente]) {
      expect(
        await rifiutato(payload.find({ collection: 'segnalazioni', overrideAccess: false, user })),
      ).toBe(true)
    }
    expect(
      (await payload.find({ collection: 'segnalazioni', overrideAccess: false, user: admin }))
        .totalDocs,
    ).toBeGreaterThan(0)
    expect(
      await rifiutato(
        payload.create({
          collection: 'segnalazioni',
          data: { stato: 'nuova', tipo: 'altro', descrizione: 'Creata a mano' },
          overrideAccess: false,
          user: admin,
        }),
      ),
    ).toBe(true)
    expect(
      await rifiutato(
        payload.updateGlobal({
          slug: 'moduli-contatto',
          data: { emailSegnalazioni: 'x@albertina.academy' },
          overrideAccess: false,
          user: redazione,
        }),
      ),
    ).toBe(true)
  })

  it('chiudendo una segnalazione si segna la data; le chiuse da oltre 12 mesi si cancellano', async () => {
    const [s] = (await segnalazioni()).docs
    const chiusa = await payload.update({
      collection: 'segnalazioni',
      id: s.id,
      data: { stato: 'risolta', note: 'Link corretto' },
      overrideAccess: false,
      user: admin,
    })
    expect(chiusa.chiusaIl).toBeTruthy()
    // La descrizione di chi ha segnalato non si cambia
    const dopo = await payload.update({
      collection: 'segnalazioni',
      id: s.id,
      data: { descrizione: 'Cambiata' },
      overrideAccess: false,
      user: admin,
    })
    expect(dopo.descrizione).toBe(s.descrizione)
    const riaperta = await payload.update({
      collection: 'segnalazioni',
      id: s.id,
      data: { stato: 'in-lavorazione' },
      overrideAccess: false,
      user: admin,
    })
    expect(riaperta.chiusaIl).toBeFalsy()
    await payload.update({
      collection: 'segnalazioni',
      id: s.id,
      data: { stato: 'scartata' },
      overrideAccess: true,
    })
    const traUnAnno = new Date()
    traUnAnno.setMonth(traUnAnno.getMonth() + 13)
    const prima = (await segnalazioni()).totalDocs
    expect(await puliziaSegnalazioni(payload, traUnAnno)).toBe(1)
    expect((await segnalazioni()).totalDocs).toBe(prima - 1)
  })

  it('Richiedi informazioni: email all’ufficio con risposta a chi scrive, niente salvato', async () => {
    const r = await chiama(
      { globale: 'moduli-contatto' },
      {
        ufficio: 'Biblioteca',
        nome: 'Mario Rossi',
        email: 'mario@esempio.it',
        oggetto: 'Orari della biblioteca',
        messaggio: 'Buongiorno,\n\nquando siete aperti?',
      },
    )
    expect(r.corpo).toMatchObject({ ok: true, ufficio: 'Biblioteca' })
    const mail = await emailA('biblioteca@albertina.academy')
    expect(mail?.oggetto).toBe('Dal sito: Orari della biblioteca')
    expect(mail?.testo).toContain('quando siete aperti?')
    expect(mail?.testo).toContain('mario@esempio.it')
  })

  it('Richiedi informazioni: rifiuta ufficio inesistente e campi mancanti', async () => {
    const base = { nome: 'M', email: 'm@esempio.it', oggetto: 'O', messaggio: 'Testo' }
    expect(
      (await chiama({ globale: 'moduli-contatto' }, { ...base, ufficio: 'nessuno' })).status,
    ).toBe(400)
    expect((await chiama({ globale: 'moduli-contatto' }, { ufficio: 'x', nome: 'M' })).status).toBe(
      400,
    )
  })
})
