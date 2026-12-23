// @vitest-environment node
import { getPayload, handleEndpoints, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { VoceDrive } from '@/lib/drive/api'
import { importaTesiWp } from '@/lib/tesi-import-server'
import type { Scuola, User } from '@/payload-types'
import { up as maiuscoloTesi } from '@/migrations/20261222_211000_maiuscolo_tesi'
import { up as relatoriTesi } from '@/migrations/20261223_082000_relatori_tesi'

let payload: Payload
const PASSWORD = 'Password-di-prova-1!'

// Nomi inventati: i dati veri non stanno nel repository
const CSV = `id,data,nome,titolo,sottotitolo,relatore,correlatore,scuola,livello,file
501,2026-09-20 10:00:00,ANNA PROVA,IL SEGNO DI PROVA,UN SOTTOTITOLO,Prof. Uno,,Pittura,1° livello | Triennio,anna_prova.pdf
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
      titolo: 'Il segno di prova',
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

  it('la migrazione toglie il maiuscolo alle tesi importate prima, senza toccare il resto', async () => {
    const scuola = (await payload.find({ collection: 'scuole', limit: 1 })).docs[0]
    const base = { scuola: scuola.id, livello: 'biennio' as const, annoAccademico: '2025/2026' }
    const gridata = await payload.create({
      collection: 'tesi',
      data: {
        ...base,
        titolo: 'FORME BREVI',
        autore: 'CARLA MODELLO',
        relatore: 'PROF. TRE',
        wpId: 777,
      },
      overrideAccess: true,
    })
    const aMano = await payload.create({
      collection: 'tesi',
      data: { ...base, titolo: 'NUDGE', autore: 'Dario Esempio' },
      overrideAccess: true,
    })
    await maiuscoloTesi({ db: payload.db.drizzle } as never)
    const dopo = await payload.findByID({
      collection: 'tesi',
      id: gridata.id,
      overrideAccess: true,
    })
    expect(dopo).toMatchObject({
      titolo: 'Forme brevi',
      autore: 'Carla Modello',
      relatore: 'Tre',
    })
    // Tesi caricata a mano, non importata: resta com'è
    const intatta = await payload.findByID({
      collection: 'tesi',
      id: aMano.id,
      overrideAccess: true,
    })
    expect(intatta.titolo).toBe('NUDGE')
  })

  it('relatori con nome e cognome, senza titolo: al salvataggio e nelle tesi già in archivio', async () => {
    const docente = await payload.create({
      collection: 'docenti',
      data: { nome: 'Ugo', cognome: 'Provarelatore', slug: 'ugo-provarelatore' },
      overrideAccess: true,
    })
    try {
      const scuola = (await payload.find({ collection: 'scuole', limit: 1 })).docs[0]
      const nuova = await payload.create({
        collection: 'tesi',
        data: {
          titolo: 'Una tesi con relatore',
          autore: 'Elio Campione',
          scuola: scuola.id,
          livello: 'triennio',
          annoAccademico: '2025/2026',
          relatore: 'Prof Provarelatore',
          correlatore: 'Prof.ssa Esterna Prova',
        },
        overrideAccess: true,
      })
      const pulita = { relatore: 'Ugo Provarelatore', correlatore: 'Esterna Prova' }
      expect(nuova).toMatchObject(pulita)

      // Com'era una tesi salvata prima della regola
      await payload.db.updateOne({
        collection: 'tesi',
        id: nuova.id,
        data: { relatore: 'Prof Provarelatore', correlatore: 'Prof.ssa Esterna Prova' },
      })
      await relatoriTesi({ db: payload.db.drizzle } as never)
      expect(
        await payload.findByID({ collection: 'tesi', id: nuova.id, overrideAccess: true }),
      ).toMatchObject(pulita)
    } finally {
      await payload.delete({ collection: 'docenti', id: docente.id, overrideAccess: true })
    }
  })

  it('l’endpoint è solo per gli amministratori e vuole il file', async () => {
    expect((await posta(null)).status).toBe(302)
    expect((await posta(segreteria)).status).toBe(403)
    const vuota = await posta(admin, new FormData())
    expect(vuota.status).toBe(303)
    expect(vuota.headers.get('location')).toContain('esito=tesi-senza-file#tesi')
  })
})
