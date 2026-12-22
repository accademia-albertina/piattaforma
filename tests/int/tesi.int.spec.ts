// @vitest-environment node
import { getPayload, handleEndpoints, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { annoAccademicoCompleto, validaAnnoAccademico } from '@/collections/Tesi'
import type { Scuola, Tesi, User } from '@/payload-types'
import { parseFiltriTesi } from '@/lib/tesi'
import { vedeSezione } from '@/access/pannello'
import { conArchivioTesi, senzaArchivioTesi } from '@/seed/archivio-tesi'

let payload: Payload

const PASSWORD = 'Password-di-prova-1!'
const rifiutato = (p: Promise<unknown>) => p.then(() => false).catch(() => true)
const PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\nxref\n0 2\ntrailer<</Root 1 0 R>>\nstartxref\n9\n%%EOF\n',
)

describe('Archivio tesi riservato ai supervisori', () => {
  let supervisore: User
  let segreteria: User
  let studente: User
  let docente: User
  let inAttesa: User
  let admin: User
  let scuola: Scuola
  let visibile: Tesi
  let nascosta: Tesi

  const utente = (email: string, roles: User['roles'], supervisoreTesi = false) =>
    payload.create({
      collection: 'users',
      data: { email, password: PASSWORD, roles, supervisoreTesi },
    })

  const consultazione = (valore: 'supervisori' | 'account') =>
    payload.updateGlobal({ slug: 'archivio-tesi', data: { consultazione: valore } })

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
    await consultazione('supervisori')
    // Per primo l'admin: con il database vuoto il primo utente diventa comunque amministratore
    admin = await utente('admin.tesi@albertina.academy', ['admin'])
    supervisore = await utente('supervisore.tesi@albertina.academy', [], true)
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
        sessione: 'autunnale',
        relatore: 'Prof. Bianchi',
        paroleChiave: 'colore, pittura',
      },
      file: { data: PDF, name: 'tesi-rossi.pdf', mimetype: 'application/pdf', size: PDF.length },
      user: supervisore,
      overrideAccess: false,
    })
    nascosta = await payload.create({
      collection: 'tesi',
      data: {
        titolo: 'Tesi tenuta nel pannello',
        autore: 'Luca Verdi',
        scuola: scuola.id,
        livello: 'biennio',
        annoAccademico: '2025/2026',
        visibile: false,
      },
      file: { data: PDF, name: 'tesi-verdi.pdf', mimetype: 'application/pdf', size: PDF.length },
      user: supervisore,
      overrideAccess: false,
    })
  }, 60_000)

  afterAll(async () => {
    await consultazione('supervisori')
    await payload.delete({ collection: 'tesi', where: {} })
    await payload.delete({ collection: 'users', where: { email: { contains: '.tesi@' } } })
    await payload.delete({
      collection: 'users',
      where: { email: { equals: '77777t@albertina.academy' } },
    })
  })

  it('il supervisore carica una tesi: anno accademico e indirizzo scritti nella forma giusta', () => {
    expect(visibile.annoAccademico).toBe('2024/2025')
    expect(visibile.slug).toBe('il-colore-nella-pittura-di-prova')
    expect(visibile.url).toBe('/api/tesi/file/tesi-rossi.pdf')
    expect(nascosta.annoAccademico).toBe('2025/2026')
  })

  it('senza account non si legge nessuna tesi', async () => {
    expect(await rifiutato(payload.find({ collection: 'tesi', overrideAccess: false }))).toBe(true)
    expect((await scarica('/api/tesi')).status).toBe(403)
  })

  it('per ora solo i supervisori: nemmeno admin, segreteria, docenti e studenti', async () => {
    for (const u of [admin, segreteria, studente, docente, inAttesa]) {
      expect(
        await rifiutato(payload.find({ collection: 'tesi', user: u, overrideAccess: false })),
      ).toBe(true)
      expect(vedeSezione(u, 'tesi')).toBe(false)
    }
    const { totalDocs } = await payload.find({
      collection: 'tesi',
      user: supervisore,
      overrideAccess: false,
    })
    expect(totalDocs).toBe(2)
    expect(vedeSezione(supervisore, 'tesi')).toBe(true)
  })

  it('il PDF si apre solo al supervisore, mai in cache né nei motori di ricerca', async () => {
    const anonimo = await scarica('/api/tesi/file/tesi-rossi.pdf')
    expect(anonimo.status).toBe(403)
    expect(await anonimo.text()).not.toContain('%PDF')
    expect((await scarica('/api/tesi/file/tesi-rossi.pdf', studente)).status).toBe(403)
    expect((await scarica('/api/tesi/file/tesi-rossi.pdf', admin)).status).toBe(403)

    const ok = await scarica('/api/tesi/file/tesi-rossi.pdf', supervisore)
    expect(ok.status).toBe(200)
    expect(ok.headers.get('content-type')).toBe('application/pdf')
    expect(ok.headers.get('cache-control')).toBe('private, no-store')
    expect(ok.headers.get('x-robots-tag')).toContain('noindex')
  })

  it('il menu del sito mostra «Archivio tesi» solo a chi può consultarlo', async () => {
    const vede = async (u: User) =>
      (await payload.findByID({ collection: 'users', id: u.id, user: u, overrideAccess: false }))
        .vedeArchivioTesi
    expect(await vede(studente)).toBe(false)
    expect(await vede(admin)).toBe(false)
    expect(await vede(supervisore)).toBe(true)
  })

  it('riaperto a tutti gli account: tesi visibili sì, nascoste no', async () => {
    await consultazione('account')
    try {
      for (const u of [studente, docente, inAttesa]) {
        const { docs } = await payload.find({ collection: 'tesi', user: u, overrideAccess: false })
        expect(docs.map((d) => d.id)).toEqual([visibile.id])
      }
      expect((await scarica('/api/tesi/file/tesi-rossi.pdf', studente)).status).toBe(200)
      expect((await scarica('/api/tesi/file/tesi-verdi.pdf', studente)).status).toBe(403)
      expect((await scarica('/api/tesi/file/tesi-verdi.pdf', supervisore)).status).toBe(200)
      const { vedeArchivioTesi } = await payload.findByID({
        collection: 'users',
        id: studente.id,
        user: studente,
        overrideAccess: false,
      })
      expect(vedeArchivioTesi).toBe(true)
    } finally {
      await consultazione('supervisori')
    }
  })

  it('la spunta di supervisore la dà solo un admin', async () => {
    expect(
      await rifiutato(
        payload.update({
          collection: 'users',
          id: studente.id,
          data: { supervisoreTesi: true },
          user: studente,
          overrideAccess: false,
        }),
      ).then(async (r) => {
        // Payload ignora in silenzio i campi senza permesso: la spunta resta tolta
        const u = await payload.findByID({ collection: 'users', id: studente.id })
        return r || !u.supervisoreTesi
      }),
    ).toBe(true)
  })

  it('modifica ed eliminazione solo per i supervisori', async () => {
    for (const u of [admin, segreteria, studente]) {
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
      expect(
        await rifiutato(
          payload.delete({ collection: 'tesi', id: nascosta.id, user: u, overrideAccess: false }),
        ),
      ).toBe(true)
    }
    const eliminata = await payload.delete({
      collection: 'tesi',
      id: nascosta.id,
      user: supervisore,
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
    expect(
      parseFiltriTesi({ livello: 'biennio', anno: '2025-2026', sessione: 'estiva', pagina: '3' }),
    ).toMatchObject({ livello: 'biennio', anno: '2025-2026', sessione: 'estiva', pagina: 3 })
    expect(parseFiltriTesi({ sessione: 'primavera' }).sessione).toBeUndefined()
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
    expect(conArchivioTesi([])).toBeNull()
    // Archivio chiuso: la voce si toglie, e se non c'è non si tocca niente
    expect(senzaArchivioTesi(nuove)?.[0].gruppi?.[0].voci?.map((v) => v.etichetta)).toEqual([
      'Tasse',
      'Tesi',
      'Borse di studio',
    ])
    expect(senzaArchivioTesi(colonne)).toBeNull()
  })
})
