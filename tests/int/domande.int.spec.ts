import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Role } from '@/access/roles'
import { cerca, cercaPerTipo, suggerimenti } from '@/lib/ricerca'
import type { Domanda, User } from '@/payload-types'
import { DOMANDE_INIZIALI, creaDomande } from '@/seed/domande'

let payload: Payload

const testo = (t: string): Domanda['risposta'] => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [{ type: 'text', version: 1, text: t }],
      },
    ],
  },
})

const EMAIL = 'domande.prova@albertina.academy'
let id: number

/** Stesso account di prova con ruoli diversi: il registro attività vuole un utente vero. */
const utente = (roles: Role[]) =>
  ({ id, email: EMAIL, collection: 'users', roles }) as unknown as User

const dati = (domanda: string, risposta: string, altreParole?: string) => ({
  domanda,
  risposta: testo(risposta),
  altreParole,
  argomento: 'servizi' as const,
})

describe('Domande frequenti', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({ collection: 'domande', where: {} })
    await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
    const u = await payload.create({
      collection: 'users',
      data: { email: EMAIL, password: 'Password-di-prova-1!', roles: ['admin'] },
    })
    id = u.id
    await payload.create({
      collection: 'domande',
      data: {
        ...dati('Quando scade la quota zircone?', 'Entro il 30 marzo.', 'canone zircone'),
        _status: 'published',
      },
    })
    await payload.create({
      collection: 'domande',
      draft: true,
      data: { ...dati('Bozza zircone segreta?', 'Non si vede.'), _status: 'draft' },
    })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'users', where: { email: { equals: EMAIL } } })
    await payload.delete({ collection: 'domande', where: {} })
  })

  it('il pubblico e gli studenti leggono solo le domande pubblicate', async () => {
    for (const user of [undefined, utente(['studente'])]) {
      const { docs } = await payload.find({ collection: 'domande', overrideAccess: false, user })
      expect(docs.map((d) => d.domanda)).toEqual(['Quando scade la quota zircone?'])
    }
  })

  it('le scrivono solo admin, vicedirezione, redazione e segreteria', async () => {
    const crea = (user?: User) =>
      payload.create({
        collection: 'domande',
        data: { ...dati('Prova dei permessi?', 'Prova.'), _status: 'published' },
        overrideAccess: false,
        user,
      })
    for (const ruolo of ['docente', 'studente', 'biblioteca', 'erasmus'] as const)
      await expect(crea(utente([ruolo])), ruolo).rejects.toThrow()
    await expect(crea(), 'pubblico').rejects.toThrow()
    for (const ruolo of ['admin', 'vicedirezione', 'redazione', 'segreteria'] as const) {
      const d = await crea(utente([ruolo]))
      expect(d.id, ruolo).toBeTruthy()
      await expect(
        payload.delete({
          collection: 'domande',
          id: d.id,
          overrideAccess: false,
          user: utente(['docente']),
        }),
      ).rejects.toThrow()
      await payload.delete({ collection: 'domande', id: d.id })
    }
  })

  it('una domanda intera, con altre parole, trova la risposta pronta', async () => {
    const { risposta, gruppi } = await cerca('Entro quando devo pagare il canone zircone?')
    expect(gruppi[0].tipo).toBe('domande')
    expect(risposta).toBeUndefined() // "pagare" non è né nella domanda né nelle altre parole
    const esatta = await cerca('quando scadono le quote di zircone?')
    expect(esatta.risposta?.domanda).toBe('Quando scade la quota zircone?')
    expect(esatta.risposta?.href).toBe('/domande-frequenti#quando-scade-la-quota-zircone')
  })

  it('corregge gli errori di battitura e lo dichiara', async () => {
    const { corretta, gruppi } = await cerca('zircoen')
    expect(corretta).toBe('zircone')
    expect(gruppi[0].risultati[0].titolo).toBe('Quando scade la quota zircone?')
    expect((await suggerimenti('zirocne'))[0].tipo).toBe('domande')
  })

  it('le bozze non si trovano, nemmeno per gli admin; pubblicandole sì, subito', async () => {
    const prima = await cercaPerTipo('zircone segreta', 'domande', 1, utente(['admin']))
    expect(prima.risultati.map((r) => r.titolo)).not.toContain('Bozza zircone segreta?')
    await payload.update({
      collection: 'domande',
      where: { domanda: { equals: 'Bozza zircone segreta?' } },
      data: { _status: 'published' },
    })
    const dopo = await cercaPerTipo('zircone segreta', 'domande')
    expect(dopo.risultati.map((r) => r.titolo)).toContain('Bozza zircone segreta?')
  })

  it('le domande iniziali si creano una volta sola, con i link interni al nuovo sito', async () => {
    await creaDomande(payload)
    expect((await payload.count({ collection: 'domande' })).totalDocs).toBe(2)
    await payload.delete({ collection: 'domande', where: {} })
    await creaDomande(payload)
    const { docs } = await payload.find({ collection: 'domande', pagination: false, depth: 0 })
    expect(docs).toHaveLength(Object.values(DOMANDE_INIZIALI).flat().length)
    expect(new Set(docs.map((d) => d.slug)).size).toBe(docs.length)
    expect(JSON.stringify(docs)).not.toContain('albertina-academy.it')

    // Domande vere, scritte come le scriverebbe uno studente
    const attese: [string, string][] = [
      ['quando scadono le tasse', 'Quando scadono le tasse?'],
      ['come pago la retta', 'Come si pagano le tasse?'],
      ['ho perso il libretto', 'Come ritiro il libretto?'],
      ['posso laurearmi a luglio?', 'Quando sono le sessioni di tesi?'],
      ['orari segreteria', 'Quando è aperta la segreteria didattica?'],
      ['non ricordo la password', 'Ho dimenticato la password: come la recupero?'],
      ['come mi iscrivo al biennio', 'Quali titoli servono per iscriversi?'],
    ]
    for (const [scritta, domanda] of attese) {
      const { risultati } = await cercaPerTipo(scritta, 'domande')
      expect(risultati[0]?.titolo, scritta).toBe(domanda)
    }
  })
})
