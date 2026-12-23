import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { urlAssoluto } from '@/lib/seo'
import { vociSitemap } from '@/lib/sitemap'
import type { Docente } from '@/payload-types'

let payload: Payload

const ORA = new Date().toISOString()
const COLLEZIONI = ['avvisi', 'docenti', 'pagine'] as const

describe('Sitemap', () => {
  let indirizzi: string[]
  let voci: Awaited<ReturnType<typeof vociSitemap>>

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const collection of COLLEZIONI) await payload.delete({ collection, where: {} })
    for (const _status of ['published', 'draft'] as const)
      await payload.create({
        collection: 'avvisi',
        data: {
          titolo: `Sitemap ${_status}`,
          pubblicatoIl: ORA,
          categorie: ['eventi'],
          _status,
        },
        draft: _status === 'draft',
      })
    for (const attivo of [true, false])
      await payload.create({
        collection: 'docenti',
        data: { nome: 'Ada', cognome: attivo ? 'Presente' : 'Passata', attivo } as Docente,
      })
    for (const [titolo, slug] of [
      ['Contatti', 'contatti'],
      ['Vecchia assistenza', 'troubleshooting'],
    ])
      await payload.create({ collection: 'pagine', data: { titolo, slug, _status: 'published' } })
    voci = await vociSitemap()
    indirizzi = voci.map((v) => v.url)
  })

  afterAll(async () => {
    for (const collection of COLLEZIONI) await payload.delete({ collection, where: {} })
  })

  it('contiene pagine fisse e contenuti pubblicati, con la data di modifica', () => {
    for (const p of [
      '/',
      '/didattica/corsi',
      '/domande-frequenti',
      '/contatti',
      '/didattica/docenti/ada-presente',
    ])
      expect(indirizzi).toContain(urlAssoluto(p))
    const avviso = voci.find((v) => v.url === urlAssoluto('/avvisi/sitemap-published'))
    expect(avviso?.lastModified).toBeTruthy()
  })

  it('esclude bozze, docenti non più in servizio e indirizzi che rimandano altrove', () => {
    const testo = indirizzi.join(' ')
    for (const s of ['sitemap-draft', 'ada-passata', '/troubleshooting'])
      expect(testo).not.toContain(s)
  })

  it('esclude aree riservate e pannello, senza doppioni', () => {
    for (const url of indirizzi)
      expect(url).not.toMatch(/\/(admin|api|la-mia-area|area-riservata|studente\/tesi|cerca)(\/|$)/)
    expect(new Set(indirizzi).size).toBe(indirizzi.length)
  })
})
