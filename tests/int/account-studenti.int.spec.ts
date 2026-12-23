// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  accessoScaduto,
  cancellaAccount,
  elencoAccount,
  endpointsAccountStudenti,
} from '@/lib/account-studenti-server'
import config from '@/payload.config'
import type { ImpostazioniAccountStudenti, User } from '@/payload-types'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const OGGI = new Date('2030-06-15T10:00:00.000Z')
const EMAIL = {
  laureata: '71111t@albertina.academy',
  recente: '71112b@albertina.academy',
  daVerificare: '71113t@albertina.academy',
  iscritta: '71114t@albertina.academy',
  senzaProfilo: '71115b@albertina.academy',
  tutor: '71116t@albertina.academy',
}
type Chi = keyof typeof EMAIL

describe('Account degli studenti: scadenza e cancellazione', () => {
  let admin: User
  let segreteria: User
  let corso: number
  let scuola: number
  const u = {} as Record<Chi, User>
  const email = vi.fn(async () => ({}))

  const pulisci = async () => {
    const chi = { in: Object.values(EMAIL) }
    await payload.delete({ collection: 'tesi', where: { titolo: { like: 'Prova account' } } })
    await payload.delete({ collection: 'iscrizioni-corsi', where: { email: chi } })
    await payload.delete({ collection: 'corsi', where: { titolo: { equals: 'Corso account' } } })
    await payload.delete({ collection: 'docenti', where: { cognome: { equals: 'Accountprova' } } })
    await payload.delete({
      collection: 'users',
      where: { or: [{ email: chi }, { email: { like: 'account-prova' } }] },
    })
    await payload.delete({ collection: 'scuole', where: { nome: { equals: 'Scuola account' } } })
  }
  const imposta = (data: Partial<ImpostazioniAccountStudenti>) =>
    payload.updateGlobal({
      slug: 'account-studenti',
      data: { scadenzaAttiva: false, cancellazioneAttiva: false, ...data },
    })
  const tesi = (chi: Chi, consegnataIl: string, stato: 'approvata' | 'da-verificare') =>
    payload.create({
      collection: 'tesi',
      data: {
        titolo: `Prova account ${chi}`,
        autore: 'Nome Cognome',
        scuola,
        livello: 'triennio',
        annoAccademico: '2029/2030',
        stato,
        consegna: { studente: u[chi].id, consegnataIl },
      } as never,
    })
  const esiste = async (chi: Chi) =>
    (await payload.count({ collection: 'users', where: { id: { equals: u[chi].id } } })).totalDocs

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    vi.spyOn(payload, 'sendEmail').mockImplementation(email)
    const utente = (e: string, roles: User['roles']) =>
      payload.create({
        collection: 'users',
        data: { email: e, password: PASSWORD, roles, nome: 'Nome', cognome: 'Prova' },
      })
    admin = await utente('admin.account-prova@albertina.academy', ['admin'])
    segreteria = await utente('segreteria.account-prova@albertina.academy', ['segreteria'])
    for (const chi of Object.keys(EMAIL) as Chi[])
      u[chi] = await utente(EMAIL[chi], chi === 'tutor' ? ['studente', 'docente'] : ['studente'])
    scuola = (
      await payload.create({ collection: 'scuole', data: { nome: 'Scuola account' } as never })
    ).id
    const docente = await payload.create({
      collection: 'docenti',
      data: { nome: 'Docente', cognome: 'Accountprova' },
    })
    corso = (
      await payload.create({
        collection: 'corsi',
        draft: false,
        data: {
          titolo: 'Corso account',
          livelli: ['triennio'],
          annoAccademico: '2025/2026',
          docenti: [docente.id],
          _status: 'published',
        },
      })
    ).id
    // Scritti direttamente: le regole di compilazione dei profili si provano altrove
    for (const chi of ['laureata', 'iscritta'] as const) {
      await payload.db.create({
        collection: 'profili-studio',
        data: { studente: u[chi].id, email: EMAIL[chi], scuola, immatricolazione: '2025/2026' },
      })
    }
    await payload.db.create({
      collection: 'iscrizioni-corsi',
      data: { corso, studente: u.laureata.id, email: EMAIL.laureata, nominativo: 'Prova Nome' },
    })
    await tesi('laureata', '2030-03-15T09:00:00.000Z', 'approvata')
    await tesi('recente', '2030-03-16T09:00:00.000Z', 'approvata')
    await tesi('daVerificare', '2030-01-10T09:00:00.000Z', 'da-verificare')
    await tesi('tutor', '2030-01-10T09:00:00.000Z', 'approvata')
  })
  beforeEach(async () => {
    await imposta({})
  })
  afterAll(async () => {
    await imposta({})
    await pulisci()
    vi.restoreAllMocks()
  })

  it('i due interruttori partono spenti e li vede e cambia solo un admin', async () => {
    const campi = payload.globals.config.find((g) => g.slug === 'account-studenti')!.fields
    for (const nome of ['scadenzaAttiva', 'cancellazioneAttiva'])
      expect(campi).toContainEqual(expect.objectContaining({ name: nome, defaultValue: false }))
    const come = { user: { ...segreteria, collection: 'users' as const }, overrideAccess: false }
    await expect(payload.findGlobal({ slug: 'account-studenti', ...come })).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'account-studenti', data: { scadenzaAttiva: true }, ...come }),
    ).rejects.toThrow()
  })

  it('la scadenza vale solo se accesa, e solo per chi ha un anno di immatricolazione', async () => {
    const dopo = new Date('2030-04-01T00:00:00.000Z')
    const prima = new Date('2030-03-31T00:00:00.000Z')
    expect(await accessoScaduto(payload, u.iscritta, undefined, dopo)).toBe(false)
    await imposta({ scadenzaAttiva: true })
    expect(await accessoScaduto(payload, u.iscritta, undefined, prima)).toBe(false)
    expect(await accessoScaduto(payload, u.iscritta, undefined, dopo)).toBe(true)
    expect(await accessoScaduto(payload, u.senzaProfilo, undefined, OGGI)).toBe(false)
    expect(await accessoScaduto(payload, u.tutor, undefined, OGGI)).toBe(false)
    expect(await accessoScaduto(payload, admin, undefined, OGGI)).toBe(false)
  })

  it('“Accesso fino al” vince sulla regola, all’accesso, e lo scrive solo un admin', async () => {
    const accedi = () =>
      payload.login({ collection: 'users', data: { email: EMAIL.iscritta, password: PASSWORD } })
    const fino = (accessoFinoAl: string | null) =>
      payload.update({ collection: 'users', id: u.iscritta.id, data: { accessoFinoAl } })
    await fino('2020-05-05T12:00:00.000Z')
    expect((await accedi()).user?.id).toBe(u.iscritta.id)
    await imposta({ scadenzaAttiva: true })
    await expect(accedi()).rejects.toThrow(/accesso è scaduto/)

    // Lo studente non può darsi più tempo da solo
    await payload.update({
      collection: 'users',
      id: u.iscritta.id,
      data: { accessoFinoAl: '2099-01-01T12:00:00.000Z' },
      user: { ...u.iscritta, collection: 'users' },
      overrideAccess: false,
    })
    await expect(accedi()).rejects.toThrow(/accesso è scaduto/)
    await fino('2099-01-01T12:00:00.000Z')
    expect((await accedi()).user?.id).toBe(u.iscritta.id)
    await fino(null)
  })

  it('in elenco solo chi ha una tesi verificata da almeno 3 mesi', async () => {
    const { daCancellare, scaduti, cancellazioneAttiva } = await elencoAccount(payload, OGGI)
    const mie = daCancellare.filter((a) => Object.values(EMAIL).includes(a.email))
    expect(mie).toMatchObject([{ email: EMAIL.laureata, iscrizioni: 1 }])
    expect(scaduti.map((s) => s.email)).toContain(EMAIL.iscritta)
    expect(cancellazioneAttiva).toBe(false)
  })

  it('con l’interruttore spento non cancella niente', async () => {
    expect(await cancellaAccount(payload, admin, [u.laureata.id], OGGI)).toBeNull()
    expect(await esiste('laureata')).toBe(1)
  })

  it('gli endpoint rispondono solo a un admin', async () => {
    for (const e of endpointsAccountStudenti) {
      const r = await e.handler({ payload, user: segreteria, json: async () => ({}) } as never)
      expect(r.status).toBe(403)
    }
  })

  it('se qualcosa va storto l’account resta intero', async () => {
    await imposta({ cancellazioneAttiva: true })
    const vera = payload.delete.bind(payload)
    const spia = vi
      .spyOn(payload, 'delete')
      .mockImplementation(((o: { collection: string }) =>
        o.collection === 'users'
          ? Promise.reject(new Error('guasto di prova'))
          : vera(o as never)) as never)
    expect(await cancellaAccount(payload, admin, [u.laureata.id], OGGI)).toEqual({
      cancellati: 0,
      saltati: 1,
    })
    spia.mockRestore()
    expect(await esiste('laureata')).toBe(1)
    const { totalDocs } = await payload.count({
      collection: 'iscrizioni-corsi',
      where: { studente: { equals: u.laureata.id } },
    })
    expect(totalDocs).toBe(1)
  })

  it('cancella solo gli account approvati e cancellabili, senza email; la tesi resta', async () => {
    await imposta({ cancellazioneAttiva: true })
    const ids = [u.laureata.id, u.recente.id, u.daVerificare.id, u.tutor.id, admin.id]
    expect(await cancellaAccount(payload, admin, ids, OGGI)).toEqual({ cancellati: 1, saltati: 4 })
    expect(await esiste('laureata')).toBe(0)
    for (const chi of ['recente', 'daVerificare', 'tutor'] as const)
      expect(await esiste(chi)).toBe(1)
    for (const collection of ['iscrizioni-corsi', 'profili-studio'] as const) {
      const { totalDocs } = await payload.count({
        collection,
        where: { email: { equals: EMAIL.laureata } },
      })
      expect(totalDocs).toBe(0)
    }
    const { docs } = await payload.find({
      collection: 'tesi',
      where: { titolo: { equals: 'Prova account laureata' } },
      depth: 0,
    })
    expect(docs[0]).toMatchObject({ autore: 'Nome Cognome' })
    expect(docs[0].consegna?.studente ?? null).toBeNull()
    expect(email).not.toHaveBeenCalled()
  })
})
