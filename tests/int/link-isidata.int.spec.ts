import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { LINK_ISIDATA } from '@/lib/isidata'
import type { Domanda } from '@/payload-types'
import { aggiornaLinkIsidata } from '@/seed/link-isidata'

const VECCHIO = 'https://servizi13.isidata.net/SSDidatticheAC/MainGeneraleRes.aspx'
const PERCORSO = 'prova-link-isidata'

const conLink = (url: string) =>
  ({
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
          children: [
            {
              type: 'link',
              version: 3,
              direction: null,
              format: '',
              indent: 0,
              fields: { linkType: 'custom', newTab: true, url },
              children: [{ type: 'text', version: 1, text: 'Isidata' }],
            },
          ],
        },
      ],
    },
  }) as unknown as Domanda['risposta']

let payload: Payload
let menuPrima: Awaited<ReturnType<typeof leggiMenu>>
const leggiMenu = () => payload.findGlobal({ slug: 'navigazione', depth: 0 })

const pulisci = async () => {
  await payload.delete({ collection: 'pagine', where: { slug: { equals: PERCORSO } } })
  await payload.delete({ collection: 'domande', where: { domanda: { equals: PERCORSO } } })
}

describe('Link a Isidata già salvati', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    menuPrima = await leggiMenu()
  })
  afterAll(async () => {
    await payload.updateGlobal({
      slug: 'navigazione',
      data: { serviziDestra: menuPrima.serviziDestra },
    })
    await pulisci()
  })

  it('aggiorna menu, pagine e domande frequenti, una volta sola', async () => {
    await payload.updateGlobal({
      slug: 'navigazione',
      data: { serviziDestra: [{ etichetta: 'Isidata', tipo: 'esterno', url: VECCHIO }] },
    })
    const pagina = await payload.create({
      collection: 'pagine',
      data: {
        titolo: 'Prova link Isidata',
        slug: PERCORSO,
        _status: 'published',
        blocchi: [{ blockType: 'testo', testo: conLink(VECCHIO) }],
      } as never,
    })
    const domanda = await payload.create({
      collection: 'domande',
      data: {
        domanda: PERCORSO,
        risposta: conLink(VECCHIO),
        argomento: 'servizi',
        _status: 'published',
      },
    })

    await aggiornaLinkIsidata(payload)

    const p = await payload.findByID({ collection: 'pagine', id: pagina.id, depth: 0 })
    const d = await payload.findByID({ collection: 'domande', id: domanda.id, depth: 0 })
    const m = await leggiMenu()
    for (const x of [p.blocchi, d.risposta, m.serviziDestra]) {
      expect(JSON.stringify(x)).toContain(LINK_ISIDATA)
      expect(JSON.stringify(x)).not.toContain('servizi13')
    }
    expect([p._status, d._status]).toEqual(['published', 'published'])

    await aggiornaLinkIsidata(payload)
    const dopo = await payload.findByID({ collection: 'pagine', id: pagina.id, depth: 0 })
    expect(dopo.updatedAt).toBe(p.updatedAt)
  })
})
