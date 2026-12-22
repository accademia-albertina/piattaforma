import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Corso, FinestraIscrizione, ProfiloStudio, User } from '@/payload-types'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const GIORNO = 24 * 60 * 60 * 1000
const fra = (giorni: number) => new Date(Date.now() + giorni * GIORNO).toISOString()
const AA = '2026/2027'

const utente = (email: string, roles: User['roles']) =>
  payload.create({ collection: 'users', data: { email, password: PASSWORD, roles } })

const errore = (p: Promise<unknown>) =>
  p.then(() => null).catch((e: Error) => e.message ?? 'errore')

const COLLEZIONI = [
  'iscrizioni-esami',
  'appelli',
  'iscrizioni-corsi',
  'profili-studio',
  'finestre-iscrizione',
  'corsi',
  'docenti',
  'scuole',
  'users',
] as const

describe('Iscrizioni secondo il piano di studi', () => {
  let segreteria: User
  let admin: User
  let studente: User
  let altro: User
  let pittura: number
  let scenografia: number
  let corsoPittura: Corso
  let anatomiaA: Corso
  let anatomiaB: Corso
  let regia: Corso
  let fotografia: Corso

  const modo = (controlloPiano: 'avviso' | 'blocco' | 'spento') =>
    payload.updateGlobal({
      slug: 'regole-iscrizioni',
      data: { controlloPiano },
      user: admin,
      overrideAccess: false,
    })

  const iscrivi = (user: User, corso: Corso) =>
    payload.create({
      collection: 'iscrizioni-corsi',
      data: { corso: corso.id } as never,
      user,
      overrideAccess: false,
    })

  const annulla = (user: User, id: number) =>
    payload.delete({ collection: 'iscrizioni-corsi', id, user, overrideAccess: false })

  const profilo = async (user: User) =>
    (
      await payload.find({
        collection: 'profili-studio',
        where: { studente: { equals: user.id } },
        overrideAccess: true,
        depth: 0,
      })
    ).docs[0] as ProfiloStudio | undefined

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const c of COLLEZIONI)
      await payload.delete({ collection: c, where: {}, overrideAccess: true })

    admin = await utente('admin.piano@albertina.academy', ['admin'])
    segreteria = await utente('segreteria.piano@albertina.academy', ['segreteria'])
    studente = await utente('22222t@albertina.academy', ['studente'])
    altro = await utente('33333t@albertina.academy', ['studente'])
    const docente = await payload.create({
      collection: 'docenti',
      data: { nome: 'Paola', cognome: 'Verdi' },
    })

    pittura = (
      await payload.create({
        collection: 'scuole',
        data: { nome: 'Pittura', slug: 'pittura-test' },
      })
    ).id
    scenografia = (
      await payload.create({
        collection: 'scuole',
        data: { nome: 'Scenografia', slug: 'scenografia-test' },
      })
    ).id

    const voce = (
      scuola: number,
      denominazione: string,
      anno: '1' | '2' | '3',
      indirizzo: string | null = null,
    ) => ({
      scuola,
      livello: 'triennio' as const,
      indirizzo,
      denominazione,
      anno,
    })
    const corso = (titolo: string, piani: ReturnType<typeof voce>[]) =>
      payload.create({
        collection: 'corsi',
        draft: false,
        data: {
          titolo,
          livelli: ['triennio'],
          annoAccademico: AA,
          docenti: [docente.id],
          periodoIscrizione: 'primo',
          piani,
          _status: 'published',
        },
      })
    corsoPittura = await corso('Pittura', [
      voce(pittura, 'Pittura 1', '1'),
      voce(pittura, 'Pittura 2', '2'),
    ])
    anatomiaA = await corso('Anatomia artistica', [voce(pittura, 'Anatomia artistica 1', '1')])
    anatomiaB = await corso('Anatomia artistica', [voce(pittura, 'Anatomia artistica 1', '1')])
    regia = await corso('Regia', [voce(scenografia, 'Regia', '1', 'Teatro')])
    fotografia = await corso('Fotografia', [voce(scenografia, 'Fotografia', '1', 'Teatro')])

    await payload.create({
      collection: 'finestre-iscrizione',
      data: {
        tipo: 'corsi',
        annoAccademico: AA,
        periodo: 'primo',
        apertura: fra(-1),
        chiusura: fra(10),
      } as FinestraIscrizione,
      user: segreteria,
      overrideAccess: false,
    })
  })

  afterAll(async () => {
    await modo('avviso')
    for (const c of COLLEZIONI)
      await payload.delete({ collection: c, where: {}, overrideAccess: true })
  })

  it('lo studente compila il proprio profilo; livello e matricola vengono dall’email', async () => {
    const p = await payload.create({
      collection: 'profili-studio',
      data: { studente: altro.id, scuola: pittura, immatricolazione: '2025/2026' } as never,
      user: studente,
      overrideAccess: false,
    })
    // Lo studente non può compilare il profilo di un altro: vale sempre il suo account
    expect(typeof p.studente === 'object' ? p.studente.id : p.studente).toBe(studente.id)
    expect(p.livello).toBe('triennio')
    expect(p.matricola).toBe('22222')

    expect(
      await errore(
        payload.create({
          collection: 'profili-studio',
          data: { scuola: pittura, immatricolazione: '2025/2026' } as never,
          user: studente,
          overrideAccess: false,
        }),
      ),
    ).toMatch(/esiste già/)
  })

  it('l’indirizzo è obbligatorio dove la scuola ne ha, e l’anno non può essere nel futuro', async () => {
    const crea = (data: Record<string, unknown>) =>
      errore(
        payload.create({
          collection: 'profili-studio',
          data: data as never,
          user: altro,
          overrideAccess: false,
        }),
      )
    expect(await crea({ scuola: scenografia, immatricolazione: '2025/2026' })).toMatch(/indirizzo/)
    expect(
      await crea({ scuola: scenografia, indirizzo: 'Danza', immatricolazione: '2025/2026' }),
    ).toMatch(/indirizzo/)
    expect(await crea({ scuola: pittura, immatricolazione: '2099/2100' })).toMatch(/futuro/)
  })

  it('lo studente vede solo il proprio profilo e non può modificarlo, nemmeno senza iscrizioni', async () => {
    const { docs } = await payload.find({
      collection: 'profili-studio',
      user: altro,
      overrideAccess: false,
    })
    expect(docs).toHaveLength(0)
    const p = (await profilo(studente))!
    for (const data of [{ deroghe: [regia.id] }, { immatricolazione: '2024/2025' }]) {
      expect(
        await errore(
          payload.update({
            collection: 'profili-studio',
            id: p.id,
            data,
            user: studente,
            overrideAccess: false,
          }),
        ),
      ).not.toBeNull()
    }
    const dopo = (await profilo(studente))!
    expect(dopo.immatricolazione).toBe(p.immatricolazione)
    expect(dopo.deroghe ?? []).toEqual([])
  })

  it('con l’avviso ci si iscrive anche fuori piano; la prima iscrizione fuori piano è l’esame a scelta', async () => {
    await modo('avviso')
    const i = await iscrivi(studente, regia)
    expect((await profilo(studente))!.esameAScelta).toBe(regia.id)
    const f = await iscrivi(studente, fotografia)
    // Annullare il secondo non tocca l'esame a scelta; annullare Regia lo libera
    await annulla(studente, f.id)
    expect((await profilo(studente))!.esameAScelta).toBe(regia.id)
    await annulla(studente, i.id)
    expect((await profilo(studente))!.esameAScelta ?? null).toBeNull()
  })

  it('con il blocco: piano, un docente per insegnamento, un esame a scelta, deroghe', async () => {
    await modo('blocco')
    // Senza profilo non ci si iscrive
    expect(await errore(iscrivi(altro, corsoPittura))).toMatch(/La mia area/)

    await iscrivi(studente, corsoPittura)
    await iscrivi(studente, anatomiaA)
    expect(await errore(iscrivi(studente, anatomiaB))).toMatch(/puoi seguirne uno solo/)

    await iscrivi(studente, regia)
    expect((await profilo(studente))!.esameAScelta).toBe(regia.id)
    expect(await errore(iscrivi(studente, fotografia))).toMatch(/esame a scelta \(Regia\)/)

    // La segreteria autorizza Fotografia (Art. 20): ora si può
    const p = (await profilo(studente))!
    await payload.update({
      collection: 'profili-studio',
      id: p.id,
      data: { deroghe: [fotografia.id] },
      user: segreteria,
      overrideAccess: false,
    })
    expect(await errore(iscrivi(studente, fotografia))).toBeNull()
  })

  it('il profilo lo corregge solo la segreteria', async () => {
    const p = (await profilo(studente))!
    expect(
      await errore(
        payload.update({
          collection: 'profili-studio',
          id: p.id,
          data: { immatricolazione: '2024/2025' },
          user: studente,
          overrideAccess: false,
        }),
      ),
    ).not.toBeNull()
    const agg = await payload.update({
      collection: 'profili-studio',
      id: p.id,
      data: { immatricolazione: '2024/2025' },
      user: segreteria,
      overrideAccess: false,
    })
    expect(agg.immatricolazione).toBe('2024/2025')
  })

  it('l’interruttore lo cambia solo l’admin', async () => {
    expect(
      await errore(
        payload.updateGlobal({
          slug: 'regole-iscrizioni',
          data: { controlloPiano: 'spento' },
          user: segreteria,
          overrideAccess: false,
        }),
      ),
    ).not.toBeNull()
  })

  it('cancellando l’account si cancella anche il profilo', async () => {
    await payload.delete({
      collection: 'iscrizioni-corsi',
      where: { studente: { equals: studente.id } },
      overrideAccess: true,
    })
    await payload.delete({ collection: 'users', id: studente.id, overrideAccess: true })
    expect(await profilo(studente)).toBeUndefined()
  })
})
