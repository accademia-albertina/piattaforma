// @vitest-environment node
import { copyFileSync, mkdirSync, mkdtempSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { getPayload, Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { aggiornaManifesto, ANNO } from '@/seed/manifesto'
import { VOCI_MANIFESTO } from '@/seed/manifesto/testo'

// Cartella dei file tutta per questo test, con dentro già un PDF dallo stesso nome (come dopo una
// prova precedente): Payload salva il nuovo con un altro nome e il seed deve ritrovarlo lo stesso.
const NOME_PDF = 'Manifesto_degli_Studi_2026-2027.pdf'
const cartella = path.join(mkdtempSync(path.join(os.tmpdir(), 'manifesto-')), 'media')
mkdirSync(cartella)
copyFileSync(
  path.join(process.cwd(), 'src/seed/manifesto', NOME_PDF),
  path.join(cartella, NOME_PDF),
)
process.env.MEDIA_DIR = cartella

let payload: Payload

describe('Manifesto degli Studi', () => {
  const ids: { didattica?: number; manifesto?: number } = {}

  const pulisci = async () => {
    await payload.delete({ collection: 'pagine', where: { slug: { like: '-mds' } } })
    await payload.delete({
      collection: 'pagine',
      where: { percorso: { in: ['didattica/manifesto-degli-studi', 'didattica'] } },
    })
    await payload.delete({
      collection: 'media',
      where: { filename: { like: 'Manifesto_degli_Studi' } },
    })
  }

  beforeAll(async () => {
    // Dopo aver impostato MEDIA_DIR: la configurazione la legge quando viene caricata
    const { default: config } = await import('@/payload.config')
    payload = await getPayload({ config: await config })
    await pulisci()
    const didattica = await payload.create({
      collection: 'pagine',
      data: { titolo: 'Didattica', slug: 'didattica', _status: 'published' },
      draft: false,
    })
    const manifesto = await payload.create({
      collection: 'pagine',
      data: {
        titolo: 'Manifesto degli studi',
        slug: 'manifesto-degli-studi',
        genitore: didattica.id,
        _status: 'published',
      },
      draft: false,
    })
    ids.didattica = didattica.id
    ids.manifesto = manifesto.id
  })

  afterAll(pulisci)

  it('mette nella pagina il testo per titoli e il PDF ufficiale, una volta sola', async () => {
    await aggiornaManifesto(payload)
    const p = await payload.findByID({ collection: 'pagine', id: ids.manifesto!, depth: 1 })
    expect(p.percorso).toBe('didattica/manifesto-degli-studi')
    const [intro, fisarmonica, documento] = p.blocchi ?? []
    expect(intro?.blockType).toBe('testo')
    expect(fisarmonica?.blockType === 'fisarmonica' && fisarmonica.voci.length).toBe(
      VOCI_MANIFESTO.length,
    )
    expect(documento?.blockType).toBe('documento')
    if (documento?.blockType !== 'documento' || typeof documento.file !== 'object') return
    expect(documento.nome).toBe(`Manifesto degli Studi ${ANNO}`)
    expect(documento.anteprima).toBe(false)
    expect(documento.file?.mimeType).toBe('application/pdf')

    // Un secondo avvio non tocca più la pagina (le modifiche dal pannello restano)
    await payload.update({
      collection: 'pagine',
      id: ids.manifesto!,
      data: { blocchi: [fisarmonica!, documento] as never },
      draft: false,
    })
    await aggiornaManifesto(payload)
    const dopo = await payload.findByID({ collection: 'pagine', id: ids.manifesto!, depth: 0 })
    expect(dopo.blocchi).toHaveLength(2)
    const { totalDocs } = await payload.count({
      collection: 'media',
      where: { filename: { like: 'Manifesto_degli_Studi' } },
    })
    expect(totalDocs).toBe(1)
  })

  it('riporta il testo del PDF con articoli e collegamenti', () => {
    const tutto = VOCI_MANIFESTO.map((v) => v.html).join('\n')
    expect(VOCI_MANIFESTO.map((v) => v.titolo)[0]).toBe('Titolo I — Offerta Formativa')
    expect(tutto.match(/<h3>Art\. \d+/g)).toHaveLength(44)
    expect(tutto).toContain('<a href="mailto:didattica@albertina.academy">')
  })
})
