// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { PERCORSI } from '@/lib/percorsi'
import config from '@/payload.config'
import { paginaContatti } from '@/seed/pagina-contatti'

let payload: Payload

const t = (text: string) => ({
  type: 'text',
  text,
  format: 0,
  mode: 'normal',
  style: '',
  detail: 0,
  version: 1,
})
const br = { type: 'linebreak', version: 1 }
const nodo = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  children,
  format: '',
  indent: 0,
  version: 1,
  direction: null,
  ...extra,
})
const h = (tag: string, s: string) => nodo('heading', [t(s)], { tag })
const p = (...c: unknown[]) => nodo('paragraph', c)
const rt = (...children: unknown[]) => ({ root: nodo('root', children) }) as never

/** La pagina Contatti come arriva dall'importazione del sito attuale. */
const IMPORTATA = [
  {
    blockType: 'contatti',
    titolo: 'Amministrazione e strutture',
    voci: [{ nome: 'Ufficio protocollo', email: 'protocollo@albertina.academy' }],
  },
  { blockType: 'testo', testo: rt(h('h2', 'Docenti'), p(t('Visita l’elenco docenti.'))) },
  {
    blockType: 'link',
    voci: [{ etichetta: 'Elenco Docenti', tipo: 'percorso', url: PERCORSI.docenti }],
  },
  {
    blockType: 'testo',
    testo: rt(
      h('h2', "Come raggiungere l'Accademia"),
      p(t('Nel cuore della vecchia Torino.')),
      p(t('Bus e tram: 4, 6, 7.')),
      h('h3', 'Sede Centrale'),
      p(t('Via Accademia Albertina, 6'), br, t('10123 - Torino (TO)')),
      h('h3', 'Sede Ex-Incet'),
      p(t('Via Francesco Cigna, 96/17'), br, t('10155 - Torino (TO)')),
      h('h3', 'Telefono'),
      p(t('+39 011 88 90 20')),
      h('h3', 'Mail'),
      p(t('PEO: protocollo@albertina.academy'), br, t('PEC: accademia.torino@pec.it')),
    ),
  },
  { blockType: 'moduloContatti', titolo: 'Richiedi informazioni' },
  { blockType: 'mappa', indirizzo: 'Via Accademia Albertina 6, 10123 Torino' },
]

const leggi = async () =>
  (
    await payload.find({
      collection: 'pagine',
      where: { percorso: { equals: 'contatti' } },
      depth: 1,
      overrideAccess: true,
    })
  ).docs[0]

describe('Pagina Contatti con sedi e recapiti', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.delete({
      collection: 'pagine',
      where: { percorso: { equals: 'contatti' } },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'pagine',
      data: {
        titolo: 'Contatti',
        slug: 'contatti',
        _status: 'published',
        blocchi: IMPORTATA as never,
      },
      overrideAccess: true,
      draft: false,
    })
  })

  afterAll(async () => {
    await payload.delete({
      collection: 'pagine',
      where: { percorso: { equals: 'contatti' } },
      overrideAccess: true,
    })
  })

  it('apre con le sedi e le foto, poi modulo con i recapiti, uffici e mappa', async () => {
    await paginaContatti(payload)
    const pagina = await leggi()
    expect(pagina.blocchi?.map((b) => b.blockType)).toEqual([
      'sedi',
      'moduloContatti',
      'contatti',
      'mappa',
    ])
    const sedi = pagina.blocchi![0]
    if (sedi.blockType !== 'sedi') throw new Error('manca il blocco Sedi')
    expect(sedi.voci.map((v) => [v.nome, v.indirizzo])).toEqual([
      ['Sede Centrale', 'Via Accademia Albertina, 6\n10123 - Torino (TO)'],
      ['Sede Ex-Incet', 'Via Francesco Cigna, 96/17\n10155 - Torino (TO)'],
    ])
    // Foto con un nome loro: “facciata.webp” in Media è la panoramica della home
    const nome = (f: unknown) => (f as { filename?: string } | null)?.filename ?? ''
    expect(nome(sedi.foto)).toMatch(/^sede-centrale/)

    const modulo = pagina.blocchi![1]
    if (modulo.blockType !== 'moduloContatti') throw new Error('manca il modulo')
    expect(nome(modulo.foto)).toMatch(/^sede-ex-incet/)
    // Accanto al modulo l'introduzione resta testo formattato
    const arrivare = (modulo.testo as unknown as { root: { children: { type: string }[] } }).root
    expect(arrivare.children.map((n) => n.type)).toEqual(['heading', 'paragraph', 'paragraph'])
    expect(modulo.recapiti?.map((r) => [r.etichetta, r.testo, r.link])).toEqual([
      ['Telefono', '+39 011 88 90 20', 'tel:+39011889020'],
      ['PEO', 'protocollo@albertina.academy', 'mailto:protocollo@albertina.academy'],
      ['PEC', 'accademia.torino@pec.it', 'mailto:accademia.torino@pec.it'],
      ['Docenti', 'Elenco docenti', PERCORSI.docenti],
    ])
  })

  it('una volta sola: non tocca più la pagina e non ricarica le foto', async () => {
    const prima = await leggi()
    const foto = await payload.count({
      collection: 'media',
      where: { filename: { like: 'sede-' } },
    })
    await paginaContatti(payload)
    const dopo = await leggi()
    expect(dopo.updatedAt).toBe(prima.updatedAt)
    expect(
      (await payload.count({ collection: 'media', where: { filename: { like: 'sede-' } } }))
        .totalDocs,
    ).toBe(foto.totalDocs)
  })
})
