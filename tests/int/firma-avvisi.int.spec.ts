import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { up } from '@/migrations/20261227_112500_firma_avvisi_dati'
import { firmaAvviso } from '@/lib/firma-avviso'
import type { Docente, User } from '@/payload-types'

let payload: Payload
let admin: User
let segreteria: User
let docenteUtente: User
let docente: Docente
let altro: Docente

const WP_ID = '46113' // Metodologia della progettazione [B], firmato da De Pasquale su WordPress
const EMAIL_WP = 'gerardo.depasquale@albertina.academy'
const EMAIL = [
  'admin.firma',
  'segreteria.firma',
  'docente.firma',
  'senza-profilo.firma',
  'consulta.firma',
  'consulta2.firma',
  'erasmus.firma',
].map((e) => `${e}@albertina.academy`)

async function pulisci() {
  await payload.delete({ collection: 'avvisi', where: { titolo: { like: 'Prova firma' } } })
  await payload.delete({
    collection: 'docenti',
    where: { or: [{ cognome: { equals: 'Firma-Prova' } }, { email: { equals: EMAIL_WP } }] },
  })
  await payload.delete({ collection: 'users', where: { email: { in: EMAIL } } })
}

const utente = (email: string, roles: User['roles']) =>
  payload.create({
    collection: 'users',
    data: { email, password: 'Password-di-prova-1!', roles },
  })

const crea = (user: User, dati: object = {}) =>
  payload.create({
    collection: 'avvisi',
    data: {
      titolo: 'Prova firma',
      pubblicatoIl: new Date().toISOString(),
      categorie: ['lezioni'],
      _status: 'published',
      ...dati,
    },
    user,
    overrideAccess: false,
    draft: false,
  })

describe('Firma degli avvisi', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    // Il primo utente di un database vuoto diventa admin: non deve essere la segreteria
    admin = await utente(EMAIL[0], ['admin'])
    segreteria = await utente(EMAIL[1], ['segreteria'])
    docenteUtente = await utente(EMAIL[2], ['docente'])
    docente = await payload.create({
      collection: 'docenti',
      data: { nome: 'Ada', cognome: 'Firma-Prova', titolo: 'profssa', account: docenteUtente.id },
    })
    altro = await payload.create({
      collection: 'docenti',
      data: { nome: 'Ugo', cognome: 'Firma-Prova', titolo: 'prof' },
    })
  })
  afterAll(pulisci)

  it('il docente firma con il suo profilo, anche se prova a indicarne un altro', async () => {
    const a = await crea(docenteUtente, { firma: 'docente', firmaDocente: altro.id })
    expect(firmaAvviso(a)).toMatchObject({ nome: 'Prof.ssa Ada Firma-Prova', persona: true })
    const b = await payload.update({
      collection: 'avvisi',
      id: a.id,
      data: { firma: 'direzione' },
      user: docenteUtente,
      overrideAccess: false,
    })
    expect(b.firma).toBe('docente')
    expect((b.firmaDocente as Docente).id).toBe(docente.id)
  })

  it('il docente senza profilo pubblica senza firma', async () => {
    const senza = await utente(EMAIL[3], ['docente'])
    const a = await crea(senza)
    expect(a.firma ?? null).toBeNull()
    expect(firmaAvviso(a)).toBeNull()
  })

  it('chi lavora in un ufficio firma solo con l’ufficio, qualunque cosa invii', async () => {
    const a = await crea(segreteria, { firma: 'docente', firmaDocente: altro.id })
    expect(firmaAvviso(a)).toEqual({ nome: 'Segreteria didattica', persona: false })
    // Il campo non si vede nel pannello
    const campi = payload.collections.avvisi.config.flattenedFields
    for (const nome of ['firma', 'firmaDocente'])
      expect(campi.find((c) => c.name === nome)?.admin?.hidden).toBe(true)
  })

  it('la firma resta di chi ha creato l’avviso se lo modifica un altro', async () => {
    const a = await crea(docenteUtente)
    const b = await payload.update({
      collection: 'avvisi',
      id: a.id,
      data: { titolo: 'Prova firma corretta', firma: 'segreteria' },
      user: segreteria,
      overrideAccess: false,
    })
    expect(firmaAvviso(b)?.nome).toBe('Prof.ssa Ada Firma-Prova')
  })

  it('l’admin attribuisce l’avviso a un altro e la firma lo segue', async () => {
    const modifica = (user: User, id: number, autore: number) =>
      payload.update({
        collection: 'avvisi',
        id,
        data: { autore },
        user,
        overrideAccess: false,
      })
    const a = await crea(admin, { autore: docenteUtente.id })
    expect((a.autore as User).id).toBe(docenteUtente.id)
    expect(firmaAvviso(a)?.nome).toBe('Prof.ssa Ada Firma-Prova')
    const b = await modifica(admin, a.id, segreteria.id)
    expect(firmaAvviso(b)).toEqual({ nome: 'Segreteria didattica', persona: false })
    // Senza scelta l'autore è l'admin, che non firma
    const c = await crea(admin)
    expect((c.autore as User).id).toBe(admin.id)
    expect(firmaAvviso(c)).toBeNull()
    // Gli altri non possono attribuire: né alla creazione né dopo
    const d = await crea(segreteria, { autore: docenteUtente.id })
    expect(firmaAvviso(d)?.nome).toBe('Segreteria didattica')
    const e = await modifica(segreteria, d.id, docenteUtente.id)
    expect((await payload.findByID({ collection: 'avvisi', id: e.id, depth: 0 })).autore).toBe(
      segreteria.id,
    )
    expect(firmaAvviso(e)?.nome).toBe('Segreteria didattica')
  })

  it('la Consulta firma con il suo nome e lavora solo sui propri avvisi', async () => {
    const consulta = await utente(EMAIL[4], ['studente', 'consulta'])
    const collega = await utente(EMAIL[5], ['consulta'])
    const erasmus = await utente(EMAIL[6], ['erasmus'])
    const suo = await crea(consulta, { categorie: ['eventi'], _status: 'draft' })
    expect(firmaAvviso(suo)).toEqual({ nome: 'Consulta degli Studenti', persona: false })
    await expect(crea(consulta, { categorie: ['lezioni'] })).rejects.toThrow()
    // Stessa categoria, ma scritto da un ufficio: né modifica, né bozza, né cancellazione
    const ufficio = await crea(erasmus, { categorie: ['bandi-e-concorsi'], _status: 'draft' })
    const accesso = { user: collega, overrideAccess: false } as const
    const modifica = (id: number) =>
      payload.update({ collection: 'avvisi', id, data: { sommario: 'x' }, draft: true, ...accesso })
    expect((await modifica(suo.id)).sommario).toBe('x')
    await expect(modifica(ufficio.id)).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'avvisi', id: ufficio.id, ...accesso }),
    ).rejects.toThrow()
    const legge = (id: number) => payload.findByID({ collection: 'avvisi', id, ...accesso })
    expect((await legge(suo.id)).id).toBe(suo.id)
    await expect(legge(ufficio.id)).rejects.toThrow()
    const versioni = await payload.findVersions({ collection: 'avvisi', limit: 100, ...accesso })
    expect(versioni.docs.length).toBeGreaterThan(0)
    expect(versioni.docs.every((v) => v.version.firma === 'consulta')).toBe(true)
    // Le bozze delle pagine: solo di quella affidata alla Consulta, che può anche modificare
    const bozza = await payload.create({
      collection: 'pagine',
      data: { titolo: 'Prova firma pagina', _status: 'draft' } as never,
      draft: true,
    })
    await expect(
      payload.findByID({ collection: 'pagine', id: bozza.id, ...accesso }),
    ).rejects.toThrow()
    const cambia = () =>
      payload.update({
        collection: 'pagine',
        id: bozza.id,
        data: { sommario: 'Dalla Consulta' },
        draft: true,
        ...accesso,
      })
    await expect(cambia()).rejects.toThrow()
    await payload.update({
      collection: 'pagine',
      id: bozza.id,
      data: { ufficiEditori: ['consulta'] },
      draft: true,
    })
    expect((await cambia()).sommario).toBe('Dalla Consulta')
    await payload.delete({ collection: 'pagine', id: bozza.id })
  })

  it('la migrazione firma gli avvisi importati senza toccare la data di modifica', async () => {
    const d = await payload.create({
      collection: 'docenti',
      data: { nome: 'Gerardo', cognome: 'De Pasquale', email: EMAIL_WP },
    })
    const a = await payload.create({
      collection: 'avvisi',
      data: {
        titolo: 'Prova firma importato',
        pubblicatoIl: new Date().toISOString(),
        categorie: ['lezioni'],
        wpId: WP_ID,
        _status: 'published',
      },
      context: { importazione: true },
    })
    await up({ db: payload.db.drizzle, payload, req: {} } as never)
    for (const draft of [false, true]) {
      const dopo = await payload.findByID({ collection: 'avvisi', id: a.id, draft })
      expect(firmaAvviso(dopo)).toEqual({
        nome: 'Prof. Gerardo De Pasquale',
        href: `/didattica/docenti/${d.slug}`,
        persona: true,
      })
      expect(dopo.updatedAt).toBe(a.updatedAt)
    }
  })
})
