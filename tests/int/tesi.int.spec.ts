// @vitest-environment node
import { getPayload, handleEndpoints, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { annoAccademicoCompleto, validaAnnoAccademico } from '@/collections/Tesi'
import type { Scuola, Tesi, User } from '@/payload-types'
import { parseFiltriTesi } from '@/lib/tesi'
import { conArchivioTesi } from '@/seed/archivio-tesi'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const rifiutato = (p: Promise<unknown>) => p.then(() => false).catch(() => true)
const PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\nxref\n0 2\ntrailer<</Root 1 0 R>>\nstartxref\n9\n%%EOF\n',
)

describe('Archivio tesi riservato', () => {
  let segreteria: User
  let studente: User
  let docente: User
  let inAttesa: User
  let admin: User
  let scuola: Scuola
  let visibile: Tesi
  let nascosta: Tesi

  const utente = (email: string, roles: User['roles']) =>
    payload.create({ collection: 'users', data: { email, password: PASSWORD, roles } })

  /** GET sull'API come il browser: senza utente o con il suo token. */
  const scarica = async (percorso: string, u?: User) => {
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
      path: percorso,
      request: new Request(`http://localhost${percorso}`, { headers }),
    })
  }

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'tesi', where: {} })
    await payload.delete({ collection: 'users', where: { email: { contains: '.tesi@' } } })
    await payload.delete({
      collection: 'users',
      where: { email: { equals: '77777t@albertina.academy' } },
    })
    // Per primo l'admin: con il database vuoto il primo utente diventa comunque amministratore
    admin = await utente('admin.tesi@albertina.academy', ['admin'])
    segreteria = await utente('segreteria.tesi@albertina.academy', ['segreteria'])
    docente = await utente('docente.tesi@albertina.academy', ['docente'])
    inAttesa = await utente('personale.tesi@albertina.academy', [])
    studente = await utente('77777t@albertina.academy', ['studente'])
    scuola =
      (await payload.find({ collection: 'scuole', limit: 1 })).docs[0] ??
      (await payload.create({ collection: 'scuole', data: { nome: 'Pittura' } as Scuola }))

    visibile = await payload.create({
      collection: 'tesi',
      data: {
        titolo: 'Il colore nella pittura di prova',
        autore: 'Maria Rossi',
        scuola: scuola.id,
        livello: 'triennio',
        annoAccademico: '2024/25',
        relatore: 'Prof. Bianchi',
        paroleChiave: 'colore, pittura',
      },
      file: { data: PDF, name: 'tesi-rossi.pdf', mimetype: 'application/pdf', size: PDF.length },
      user: segreteria,
      overrideAccess: false,
    })
    nascosta = await payload.create({
      collection: 'tesi',
      data: {
        titolo: 'Tesi in attesa di consenso',
        autore: 'Luca Verdi',
        scuola: scuola.id,
        livello: 'biennio',
        annoAccademico: '2025/2026',
        visibile: false,
      },
      file: { data: PDF, name: 'tesi-verdi.pdf', mimetype: 'application/pdf', size: PDF.length },
      user: segreteria,
      overrideAccess: false,
    })
  }, 60_000)

  afterAll(async () => {
    await payload.delete({ collection: 'tesi', where: {} })
    await payload.delete({ collection: 'users', where: { email: { contains: '.tesi@' } } })
    await payload.delete({
      collection: 'users',
      where: { email: { equals: '77777t@albertina.academy' } },
    })
  })

  it('la segreteria carica una tesi: anno accademico e indirizzo scritti nella forma giusta', () => {
    expect(visibile.annoAccademico).toBe('2024/2025')
    expect(visibile.slug).toBe('il-colore-nella-pittura-di-prova')
    expect(visibile.url).toBe('/api/tesi/file/tesi-rossi.pdf')
    expect(nascosta.annoAccademico).toBe('2025/2026')
  })

  it('senza account non si legge nessuna tesi', async () => {
    expect(await rifiutato(payload.find({ collection: 'tesi', overrideAccess: false }))).toBe(true)
    const api = await scarica('/api/tesi')
    expect(api.status).toBe(403)
  })

  it('chiunque abbia un account vede le tesi visibili, non quelle nascoste', async () => {
    for (const u of [studente, docente, inAttesa]) {
      const { docs } = await payload.find({ collection: 'tesi', user: u, overrideAccess: false })
      expect(docs.map((d) => d.id)).toEqual([visibile.id])
    }
    // Chi cura l'archivio le vede tutte
    const { totalDocs } = await payload.find({
      collection: 'tesi',
      user: segreteria,
      overrideAccess: false,
    })
    expect(totalDocs).toBe(2)
  })

  it('il PDF non si scarica con un link diretto senza accesso', async () => {
    const anonimo = await scarica('/api/tesi/file/tesi-rossi.pdf')
    expect(anonimo.status).toBe(403)
    expect(await anonimo.text()).not.toContain('%PDF')

    const conAccount = await scarica('/api/tesi/file/tesi-rossi.pdf', studente)
    expect(conAccount.status).toBe(200)
    expect(conAccount.headers.get('content-type')).toBe('application/pdf')
    // Mai in una cache condivisa né nei motori di ricerca
    expect(conAccount.headers.get('cache-control')).toBe('private, no-store')
    expect(conAccount.headers.get('x-robots-tag')).toContain('noindex')

    // La tesi nascosta resta chiusa anche a chi ha un account (ma non alla segreteria)
    expect((await scarica('/api/tesi/file/tesi-verdi.pdf', studente)).status).toBe(403)
    expect((await scarica('/api/tesi/file/tesi-verdi.pdf', segreteria)).status).toBe(200)
  })

  it('solo chi cura l’archivio modifica; eliminare spetta all’admin', async () => {
    for (const u of [studente, docente, inAttesa]) {
      expect(
        await rifiutato(
          payload.update({
            collection: 'tesi',
            id: visibile.id,
            data: { titolo: 'Cambiato' },
            user: u,
            overrideAccess: false,
          }),
        ),
      ).toBe(true)
    }
    expect(
      await rifiutato(
        payload.create({
          collection: 'tesi',
          data: {
            titolo: 'Tesi di un docente',
            autore: 'X',
            scuola: scuola.id,
            livello: 'triennio',
            annoAccademico: '2024/2025',
          },
          user: docente,
          overrideAccess: false,
        }),
      ),
    ).toBe(true)
    expect(
      await rifiutato(
        payload.delete({
          collection: 'tesi',
          id: nascosta.id,
          user: segreteria,
          overrideAccess: false,
        }),
      ),
    ).toBe(true)
    const eliminata = await payload.delete({
      collection: 'tesi',
      id: nascosta.id,
      user: admin,
      overrideAccess: false,
    })
    expect(eliminata.id).toBe(nascosta.id)
  })

  it('anno accademico: due anni consecutivi', () => {
    expect(validaAnnoAccademico('2025/26')).toBe(true)
    expect(validaAnnoAccademico('2025/2026')).toBe(true)
    expect(validaAnnoAccademico('1999/00')).toBe(true)
    expect(validaAnnoAccademico('2025/27')).not.toBe(true)
    expect(validaAnnoAccademico('25/26')).not.toBe(true)
    expect(annoAccademicoCompleto('1999/00')).toBe('1999/2000')
  })

  it('filtri dell’archivio: scarta i valori non validi', () => {
    expect(
      parseFiltriTesi({ q: '  colore ', livello: 'master', anno: '2025/2026', scuola: 'Pittura!' }),
    ).toEqual({ q: 'colore', pagina: 1 })
    expect(parseFiltriTesi({ livello: 'biennio', anno: '2025-2026', pagina: '3' })).toMatchObject({
      livello: 'biennio',
      anno: '2025-2026',
      pagina: 3,
    })
  })

  it('menu: «Archivio tesi» dopo «Tesi», una volta sola', () => {
    const colonne = [
      {
        gruppi: [
          {
            titolo: 'Studente',
            voci: [
              { etichetta: 'Tasse', tipo: 'percorso' as const, url: '/studente/tasse' },
              { etichetta: 'Tesi', tipo: 'percorso' as const, url: '/studente/tesi' },
              { etichetta: 'Borse di studio', tipo: 'percorso' as const, url: '/studente/borse' },
            ],
          },
        ],
      },
    ]
    const nuove = conArchivioTesi(colonne)
    expect(nuove?.[0].gruppi?.[0].voci?.map((v) => v.etichetta)).toEqual([
      'Tasse',
      'Tesi',
      'Archivio tesi',
      'Borse di studio',
    ])
    expect(conArchivioTesi(nuove)).toBeNull()
    // Menu non ancora salvato: resta quello predefinito, che ha già la voce
    expect(conArchivioTesi([])).toBeNull()
  })
})
