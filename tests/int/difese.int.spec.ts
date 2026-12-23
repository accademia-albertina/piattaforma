// @vitest-environment node
import { REST_DELETE, REST_GET } from '@payloadcms/next/routes'
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { eliminaAppello } from '@/access/iscrizioni'
import { limitaLetture, MAX_ELEMENTI, MAX_PROFONDITA } from '@/lib/difese-api'
import { azzeraLimiti } from '@/lib/moduli'
import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const STUDENTE = '81111t@albertina.academy'
const ALTRO = '82222b@albertina.academy'

const come = (u: User) => ({
  user: { ...u, collection: 'users' as const },
  overrideAccess: false as const,
})

describe('Difese delle API', () => {
  let admin: User
  let redazione: User
  let studente: User
  let bozza: number

  const pulisci = async () => {
    await payload.delete({ collection: 'avvisi', where: { titolo: { equals: 'Bozza difese' } } })
    await payload.delete({
      collection: 'users',
      where: { or: [{ email: { like: 'difese' } }, { email: { in: [STUDENTE, ALTRO] } }] },
    })
  }
  const utente = (email: string, roles: User['roles']) =>
    payload.create({
      collection: 'users',
      data: { email, password: PASSWORD, roles, nome: 'Nome', cognome: 'Vero' },
    })

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    admin = await utente('admin.difese@albertina.academy', ['admin'])
    redazione = await utente('redazione.difese@albertina.academy', ['redazione'])
    studente = await utente(STUDENTE, ['studente'])
    const a = await payload.create({
      collection: 'avvisi',
      data: {
        titolo: 'Bozza difese',
        categorie: ['generali'],
        pubblicatoIl: new Date().toISOString(),
        _status: 'draft',
      },
      draft: true,
    })
    bozza = a.id
  })
  afterAll(pulisci)

  it('solo un admin cambia l’email; lo studente nemmeno nome e cognome', async () => {
    const dopo = await payload.update({
      collection: 'users',
      id: studente.id,
      data: { email: ALTRO, nome: 'Finto', cognome: 'Finto' },
      ...come(studente),
    })
    expect(dopo).toMatchObject({ email: STUDENTE, nome: 'Nome', cognome: 'Vero' })

    const red = await payload.update({
      collection: 'users',
      id: redazione.id,
      data: { email: 'altra.difese@albertina.academy', nome: 'Nuovo' },
      ...come(redazione),
    })
    expect(red).toMatchObject({ email: 'redazione.difese@albertina.academy', nome: 'Nuovo' })

    const daAdmin = await payload.update({
      collection: 'users',
      id: studente.id,
      data: { email: ALTRO.toUpperCase() },
      ...come(admin),
    })
    expect(daAdmin.email).toBe(ALTRO)
    await payload.update({ collection: 'users', id: studente.id, data: { email: STUDENTE } })
  })

  it('le versioni con le bozze le legge solo chi lavora nel pannello', async () => {
    const cerca = (u: User) =>
      payload.findVersions({
        collection: 'avvisi',
        where: { parent: { equals: bozza } },
        ...come(u),
      })
    await expect(cerca(studente)).rejects.toThrow()
    expect((await cerca(redazione)).totalDocs).toBeGreaterThan(0)
  })

  it('sblocco degli account e “documento aperto da” chiusi a chi non serve', async () => {
    const sblocca = (u: User) =>
      payload.unlock({ collection: 'users', data: { email: admin.email } as never, ...come(u) })
    await expect(sblocca(studente)).rejects.toThrow()
    await expect(sblocca(redazione)).rejects.toThrow()
    expect(await sblocca(admin)).toBe(true)

    const blocchi = (u: User) => payload.find({ collection: 'payload-locked-documents', ...come(u) })
    await expect(blocchi(studente)).rejects.toThrow()
    await expect(blocchi(redazione)).resolves.toBeTruthy()
  })

  it('l’elenco dei file non è pubblico, le letture dal sito sì', async () => {
    const get = REST_GET(config)
    const r = await get(new Request('http://localhost/api/media'), {
      params: Promise.resolve({ slug: ['media'] }),
    })
    expect(r.status).toBe(403)
    await expect(payload.find({ collection: 'media', overrideAccess: false })).resolves.toBeTruthy()
  })

  it('le letture dalle API hanno un tetto, quelle del sito no', async () => {
    const applica = async (args: object, user: User | null, api: 'REST' | 'local' = 'REST') => {
      const req = await createLocalReq({ user: user as never }, payload)
      req.payloadAPI = api
      return (await limitaLetture({ args, operation: 'read', req } as never)) as {
        limit?: number
        depth?: number
        pagination?: boolean
      }
    }
    const tutto = { limit: 0, depth: 10, pagination: false }
    const ridotto = { limit: MAX_ELEMENTI, depth: MAX_PROFONDITA, pagination: true }
    expect(await applica(tutto, null)).toEqual(ridotto)
    expect(await applica(tutto, studente)).toEqual(ridotto)
    expect(await applica({ limit: 5, depth: 1 }, null)).toMatchObject({ limit: 5, depth: 1 })
    expect(await applica(tutto, redazione)).toEqual(tutto)
    expect(await applica(tutto, null, 'local')).toEqual(tutto)
    // Lettura fatta dal codice del sito dentro una richiesta REST
    expect(await applica({ ...tutto, overrideAccess: true }, null)).toMatchObject(tutto)

    // Il tetto è collegato davvero alle collezioni
    const get = REST_GET(config)
    const r = await get(new Request('http://localhost/api/avvisi?limit=0&depth=10'), {
      params: Promise.resolve({ slug: ['avvisi'] }),
    })
    expect(((await r.json()) as { limit: number }).limit).toBe(MAX_ELEMENTI)
  })

  it('con Google attivo l’email per la password parte solo per chi può usarla', async () => {
    vi.stubEnv('GOOGLE_CLIENT_ID', 'id')
    vi.stubEnv('GOOGLE_CLIENT_SECRET', 'segreto')
    const spedisci = vi.spyOn(payload.email, 'sendEmail').mockResolvedValue(undefined)
    try {
      await payload.forgotPassword({ collection: 'users', data: { email: STUDENTE } })
      expect(spedisci).not.toHaveBeenCalled()
      await payload.forgotPassword({ collection: 'users', data: { email: admin.email } })
      expect(spedisci).toHaveBeenCalledTimes(1)
      // Subito dopo, una seconda richiesta non manda un'altra email
      await payload.forgotPassword({ collection: 'users', data: { email: admin.email } })
      expect(spedisci).toHaveBeenCalledTimes(1)
    } finally {
      spedisci.mockRestore()
      vi.unstubAllEnvs()
    }
  })

  it('il docente elimina solo gli appelli aggiunti da lui', async () => {
    const regola = (user: unknown) => eliminaAppello({ req: { user } } as never)
    expect(regola({ id: 7, roles: ['docente'] })).toEqual({
      and: [{ 'corso.docenti.account': { equals: 7 } }, { creatoDa: { equals: 7 } }],
    })
    expect(regola({ id: 7, roles: ['segreteria'] })).toBe(true)
    expect(regola({ id: 7, roles: ['studente'] })).toBe(false)
    expect(regola(null)).toBe(false)
    const del = REST_DELETE(config)
    const r = await del(new Request('http://localhost/api/appelli/1', { method: 'DELETE' }), {
      params: Promise.resolve({ slug: ['appelli', '1'] }),
    })
    expect(r.status).toBe(403)
  })

  it('i codici dello sportello hanno un limite per indirizzo', async () => {
    azzeraLimiti()
    const ep = (
      payload.collections['prenotazioni-segreteria'].config.endpoints as {
        path: string
        handler: (r: unknown) => Promise<Response>
      }[]
    ).find((e) => e.path === '/codice')!
    const chiedi = async (n: number) => {
      const req = await createLocalReq({}, payload)
      Object.assign(req, {
        json: async () => ({ email: `prova${n}@difese.example` }),
        // X-Forwarded-For cambia a ogni richiesta: conta l'indirizzo scritto da Cloudflare
        headers: new Headers({ 'cf-connecting-ip': '8.8.8.8', 'x-forwarded-for': `1.1.1.${n}` }),
        context: { senzaEmail: true },
      })
      return (await ep.handler(req)).status
    }
    const stati: number[] = []
    for (let n = 0; n < 11; n++) stati.push(await chiedi(n))
    await payload.delete({
      collection: 'codici-email',
      where: { email: { like: 'difese.example' } },
      overrideAccess: true,
    })
    azzeraLimiti()
    expect(stati.slice(0, 10).every((s) => s === 200)).toBe(true)
    expect(stati[10]).toBe(429)
  })

  it('uno screenshot troppo grande si rifiuta prima di leggerlo', async () => {
    azzeraLimiti()
    const ep = (
      payload.collections.segnalazioni.config.endpoints as {
        path: string
        handler: (r: unknown) => Promise<Response>
      }[]
    ).find((e) => e.path === '/invia')!
    const req = await createLocalReq({}, payload)
    Object.assign(req, {
      headers: new Headers({
        'content-type': 'multipart/form-data; boundary=x',
        'content-length': String(40 * 1024 * 1024),
      }),
    })
    expect((await ep.handler(req)).status).toBe(413)
    azzeraLimiti()
  })
})
