// @vitest-environment node
import { getPayload, handleEndpoints, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { VoceDrive } from '@/lib/drive/api'
import { importaTesiWp } from '@/lib/tesi-import-server'
import type { Scuola, User } from '@/payload-types'

let payload: Payload
const PASSWORD = 'Password-di-prova-1!'

// Nomi inventati: i dati veri non stanno nel repository
const CSV = `id,data,nome,titolo,sottotitolo,relatore,correlatore,scuola,livello,file
501,2026-09-20 10:00:00,ANNA PROVA,LUCE E OMBRA NELLA PITTURA DI PROVA,Un sottotitolo,Prof. Uno,,Pittura,1° livello | Triennio,anna_prova.pdf
502,2026-10-02 09:00:00,Bruno Esempio,Il segno inciso,,Prof. Due,,Restauro,2° livello | Biennio,bruno.pdf
503,2026-10-03 09:00:00,Carla Senza,Tesi senza file,,Prof. Tre,,Pittura,2° livello | Biennio,carla.pdf
`

const voce = (id: string, name: string): VoceDrive => ({
  id,
  name,
  mimeType: 'application/pdf',
  size: '2048',
  cartella: 'tesi',
})
const cartella = async () => [
  voce('drive-anna', 'anna_prova.pdf'),
  voce('drive-bruno', 'bruno.pdf'),
  voce('drive-vecchia', 'tesi 2019 qualcuno.pdf'),
]

describe('Importazione delle tesi dal sito WordPress', () => {
  let admin: User
  let segreteria: User

  const pulisci = async () => {
    await payload.delete({ collection: 'tesi', where: {}, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: 'tesi-import' } } })
  }

  const posta = async (u: User | null, corpo?: FormData) => {
    const headers = new Headers()
    if (u) {
      const { token } = await payload.login({
        collection: 'users',
        data: { email: u.email, password: PASSWORD },
      })
      headers.set('Authorization', `JWT ${token}`)
    }
    return handleEndpoints({
      config,
      path: '/api/wp-import/tesi',
      request: new Request('http://localhost/api/wp-import/tesi', {
        method: 'POST',
        headers,
        body: corpo,
      }),
    })
  }

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    admin = await payload.create({
      collection: 'users',
      data: { email: 'admin.tesi-import@albertina.academy', password: PASSWORD, roles: ['admin'] },
    })
    segreteria = await payload.create({
      collection: 'users',
      data: {
        email: 'segreteria.tesi-import@albertina.academy',
        password: PASSWORD,
        roles: ['segreteria'],
      },
    })
    const { totalDocs } = await payload.count({
      collection: 'scuole',
      where: { nome: { like: 'pittura' } },
    })
    if (!totalDocs)
      await payload.create({ collection: 'scuole', data: { nome: 'Pittura' } as Scuola })
  })

  afterAll(pulisci)

  it('crea le schede che puntano ai PDF su Drive e riassume il resto', async () => {
    const esito = await importaTesiWp(payload, CSV, admin, cartella)
    expect(esito).toMatchObject({ righe: 3, importate: 1, giaPresenti: 0 })
    expect(esito.senzaPdf).toEqual(['Carla Senza – Tesi senza file'])
    expect(esito.scartate).toEqual([
      'Bruno Esempio – Il segno inciso (scuola «Restauro» non riconosciuta)',
    ])
    expect(esito.pdfNonAbbinati).toEqual(['tesi 2019 qualcuno.pdf'])

    const { docs } = await payload.find({
      collection: 'tesi',
      where: { wpId: { equals: 501 } },
      overrideAccess: true,
    })
    const t = docs[0] as (typeof docs)[0] & { driveFileId?: string }
    expect(t).toMatchObject({
      titolo: 'Luce e ombra nella pittura di prova',
      sottotitolo: 'Un sottotitolo',
      autore: 'Anna Prova',
      livello: 'triennio',
      annoAccademico: '2025/2026',
      sessione: 'autunnale',
      visibile: true,
      driveOriginale: true,
      filename: 'anna_prova.pdf',
      mimeType: 'application/pdf',
      filesize: 2048,
      driveFileId: 'drive-anna',
    })
    expect(t.url).toContain('/api/tesi/file/anna_prova.pdf')
  })

  it('si può rilanciare: le tesi già importate si saltano', async () => {
    const esito = await importaTesiWp(payload, CSV, admin, cartella)
    expect(esito).toMatchObject({ importate: 0, giaPresenti: 1 })
    expect((await payload.count({ collection: 'tesi', overrideAccess: true })).totalDocs).toBe(1)
  })

  it('rifiuta un CSV che non è quello del modulo Tesi', async () => {
    await expect(importaTesiWp(payload, 'nome,email\nx,y', admin, cartella)).rejects.toThrow(
      /mancano le colonne/,
    )
  })

  it('l’endpoint è solo per gli amministratori e vuole il file', async () => {
    expect((await posta(null)).status).toBe(302)
    expect((await posta(segreteria)).status).toBe(403)
    const vuota = await posta(admin, new FormData())
    expect(vuota.status).toBe(303)
    expect(vuota.headers.get('location')).toContain('esito=tesi-senza-file#tesi')
  })
})
