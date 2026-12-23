// @vitest-environment node
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { SEZIONI_PANNELLO, vedeSezione } from '@/access/pannello'
import type { Role } from '@/access/roles'
import { leggiApprofondimenti, leggiCollezione, leggiEventi, leggiVisita } from '@/lib/pinacoteca'
import type { User } from '@/payload-types'
import { APPROFONDIMENTI, EVENTI } from '@/seed/pinacoteca/articoli'
import { COLLEZIONE } from '@/seed/pinacoteca/collezione'
import { importaPinacoteca } from '@/seed/pinacoteca/importa'

let payload: Payload
let id: number

const EMAIL = 'museo.prova@albertina.academy'
const FILE = { filename: { like: 'pinacoteca-' } }

const utente = (roles: Role[]) =>
  ({ id, email: EMAIL, collection: 'users', roles }) as unknown as User

const svuota = async () => {
  await payload.delete({ collection: 'opere', where: {} })
  await payload.delete({ collection: 'mostre', where: {} })
  await payload.delete({ collection: 'media', where: FILE })
}

const mostra = {
  titolo: 'Mostra di prova',
  sommario: 'Una prova.',
  tipo: 'mostra' as const,
  fine: '2027-01-10T12:00:00.000Z',
}

describe('Pinacoteca nel pannello', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await svuota()
    await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
    const u = await payload.create({
      collection: 'users',
      data: { email: EMAIL, password: 'Password-di-prova-1!', roles: ['admin'] },
    })
    id = u.id
  })

  afterAll(async () => {
    await svuota()
    await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
  })

  it('importa una volta sola i contenuti già pubblicati', async () => {
    await importaPinacoteca(payload)
    const collezione = await leggiCollezione()
    expect(collezione.map((s) => s.slug)).toEqual(COLLEZIONE.map((s) => s.slug))
    expect(collezione.filter((s) => s.inHome)).toHaveLength(4)
    expect(collezione[0].opere).toHaveLength(2)
    expect(collezione[0].opere[0].immagine?.src).toMatch(/^\/api\/media\/file\/pinacoteca-lippi/)
    expect(collezione[0].opere[0].alt).toBe(COLLEZIONE[0].opere[0].alt)
    expect(collezione.find((s) => s.slug === 'evangelina-alciati')?.opere[0].immagine).toBe(
      undefined,
    )
    const eventi = await leggiEventi()
    expect(eventi).toHaveLength(EVENTI.length)
    const piattella = eventi.find((e) => e.slug.startsWith('oscar-piattella'))
    expect([piattella?.inizio, piattella?.fine]).toEqual(['2026-10-29', '2026-12-08'])
    expect((await leggiApprofondimenti()).map((a) => a.slug)).toEqual(
      APPROFONDIMENTI.map((a) => a.slug),
    )

    // Un'opera eliminata nel pannello non torna al riavvio successivo
    await payload.delete({ collection: 'opere', where: { slug: { equals: 'giacomo-grosso' } } })
    await importaPinacoteca(payload)
    expect((await payload.count({ collection: 'opere' })).totalDocs).toBe(COLLEZIONE.length - 1)
    expect((await payload.count({ collection: 'media', where: FILE })).totalDocs).toBe(16)
  }, 120_000)

  it('il ruolo Pinacoteca vede solo le sue sezioni', () => {
    expect(SEZIONI_PANNELLO.filter((s) => vedeSezione({ roles: ['pinacoteca'] }, s))).toEqual([
      'opere',
      'mostre',
      'orari-pinacoteca',
      'media',
      'changelog',
    ])
  })

  it('scrivono solo Pinacoteca, redazione e admin', async () => {
    const crea = (roles: Role[]) =>
      payload.create({
        collection: 'mostre',
        data: { ...mostra, _status: 'published' },
        user: utente(roles),
        overrideAccess: false,
      })
    const orari = (roles: Role[]) =>
      payload.updateGlobal({
        slug: 'orari-pinacoteca',
        data: { intero: 10 },
        user: utente(roles),
        overrideAccess: false,
      })
    for (const r of ['pinacoteca', 'redazione', 'admin'] as const) {
      await expect(crea([r])).resolves.toBeTruthy()
      await expect(orari([r])).resolves.toBeTruthy()
    }
    for (const r of ['vicedirezione', 'segreteria', 'biblioteca', 'docente', 'studente'] as const) {
      await expect(crea([r])).rejects.toThrow()
      await expect(orari([r])).rejects.toThrow()
      await expect(
        payload.create({
          collection: 'opere',
          data: { autore: 'Prova', dipinti: [{ titolo: 'Prova', tecnica: 'Olio' }] },
          user: utente([r]),
          overrideAccess: false,
        }),
      ).rejects.toThrow()
    }
    await expect(
      payload.create({
        collection: 'avvisi',
        data: { titolo: 'Avviso del museo', pubblicatoIl: mostra.fine, categorie: ['eventi'] },
        user: utente(['pinacoteca']),
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('sui file del museo lavora chi ha il ruolo Pinacoteca, anche se li ha caricati un altro', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    )
    const file = (name: string) => ({ data: png, name, mimetype: 'image/png', size: png.length })
    // `id` ha il ruolo Pinacoteca: un file di un collega, uno importato e uno dell'Accademia
    await payload.update({ collection: 'users', id, data: { roles: ['pinacoteca'] } })
    const crea = (nome: string, user?: User) =>
      payload.create({ collection: 'media', data: { alt: 'Prova' }, file: file(nome), user })
    const collega = await crea('sala-museo-prova.png', utente(['pinacoteca']))
    const importato = await crea('pinacoteca-prova.png')
    const accademia = await crea('avviso-prova.png')
    const cambia = (doc: number, roles: Role[]) =>
      payload.update({
        collection: 'media',
        id: doc,
        data: { alt: 'Nuovo testo' },
        user: { ...utente(roles), id: 999_999 } as User,
        overrideAccess: false,
      })
    await expect(cambia(collega.id, ['pinacoteca'])).resolves.toBeTruthy()
    await expect(cambia(importato.id, ['pinacoteca'])).resolves.toBeTruthy()
    await expect(cambia(accademia.id, ['pinacoteca'])).rejects.toThrow()
    await expect(cambia(importato.id, ['docente'])).rejects.toThrow()
    for (const d of [collega, importato, accademia])
      await payload.delete({ collection: 'media', id: d.id })
  })

  it('il pubblico non vede le bozze', async () => {
    await payload.create({
      collection: 'mostre',
      draft: true,
      data: { ...mostra, titolo: 'Bozza segreta', _status: 'draft' },
    })
    const { docs } = await payload.find({
      collection: 'mostre',
      pagination: false,
      overrideAccess: false,
    })
    expect(docs.length).toBeGreaterThan(0)
    expect(docs.map((d) => d.titolo)).not.toContain('Bozza segreta')
  })

  it('una mostra pubblicata ha un ultimo giorno, non prima dell’inizio', async () => {
    const crea = (data: object) =>
      payload.create({
        collection: 'mostre',
        data: { ...mostra, _status: 'published', ...data } as never,
      })
    await expect(crea({ fine: undefined })).rejects.toThrow()
    await expect(crea({ inizio: '2027-01-11T12:00:00.000Z' })).rejects.toThrow()
    await expect(crea({ inizio: mostra.fine })).resolves.toBeTruthy()
    await expect(crea({ tipo: 'approfondimento', fine: undefined })).resolves.toBeTruthy()
  })

  it('gli orari cambiati nel pannello arrivano alle pagine', async () => {
    await payload.updateGlobal({
      slug: 'orari-pinacoteca',
      data: { giornoChiuso: 'lunedi', intero: 12 },
    })
    const v = await leggiVisita()
    expect([v.giornoChiuso, v.tranne, v.intero]).toEqual(['Lunedì', 'il lunedì', 12])
    await payload.updateGlobal({
      slug: 'orari-pinacoteca',
      data: { giornoChiuso: 'mercoledi', intero: 10 },
    })
  })
})
