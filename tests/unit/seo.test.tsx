import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import robots from '@/app/robots'
import { Breadcrumbs } from '@/components'
import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { DESCRIZIONE_SITO, descrizioneUtile, immagineSocial, metadati, urlAssoluto } from '@/lib/seo'
import type { Media } from '@/payload-types'
import { lexicalToText } from '@/utilities/lexicalText'

import { axeViolations } from './axe'

const foto = (dati: Partial<Media> = {}) =>
  ({
    id: 1,
    url: 'https://esempio.it/api/media/file/foto.webp',
    mimeType: 'image/webp',
    width: 1200,
    height: 800,
    alt: 'Aula di pittura',
    ...dati,
  }) as Media

const leggi = (contenitore: HTMLElement) =>
  JSON.parse(contenitore.querySelector('script[type="application/ld+json"]')!.innerHTML)

describe('metadati', () => {
  it('senza foto usa l’immagine dell’Accademia e tiene nome del sito e lingua', () => {
    const m = metadati({ titolo: 'Contatti', descrizione: 'Sedi e telefoni.', percorso: '/contatti' })
    expect(m.alternates?.canonical).toBe('/contatti')
    expect(m.openGraph).toMatchObject({
      siteName: 'Accademia Albertina di Belle Arti di Torino',
      locale: 'it_IT',
      url: '/contatti',
      images: [{ url: '/brand/anteprima-social.jpg' }],
    })
    expect(m.robots).toBeUndefined()
  })

  it('accorcia la descrizione e ne mette una generale se manca', () => {
    const m = metadati({ titolo: 'A', descrizione: 'parola '.repeat(60), percorso: '/a' })
    expect(m.description!.length).toBeLessThanOrEqual(161)
    expect(m.description).toMatch(/parola…$/)
    expect(metadati({ titolo: 'A', percorso: '/a' }).description).toBe(DESCRIZIONE_SITO)
    expect(DESCRIZIONE_SITO.length).toBeLessThanOrEqual(160)
  })

  it('riquadro largo per le foto orizzontali, piccolo per i ritratti', () => {
    const card = (m: Media) =>
      metadati({ titolo: 'A', percorso: '/a', immagine: immagineSocial(m) }).twitter
    expect(card(foto())).toMatchObject({ card: 'summary_large_image' })
    expect(card(foto({ width: 600, height: 900 }))).toMatchObject({ card: 'summary' })
  })

  it('un avviso è un articolo con la data; una bozza non si indicizza', () => {
    const m = metadati({
      titolo: 'A',
      percorso: '/a',
      pubblicatoIl: '2026-12-01T08:00:00.000Z',
      bozza: true,
    })
    expect(m.openGraph).toMatchObject({ type: 'article', publishedTime: '2026-12-01T08:00:00.000Z' })
    expect(m.robots).toEqual({ index: false })
  })
})

describe('descrizioneUtile', () => {
  it('salta i testi che sono solo un titolo', () => {
    const generica = 'Ada Rossi, docente dell’Accademia Albertina.'
    expect(descrizioneUtile('Curriculum vitae (PDF)', generica)).toBe(generica)
    const vera = 'Il corso introduce alle tecniche della stampa calcografica tradizionale.'
    expect(descrizioneUtile(vera, generica)).toBe(vera)
  })
})

describe('immagineSocial', () => {
  it('scarta PDF, SVG, file mancanti e immagini troppo piccole', () => {
    expect(immagineSocial(foto())?.url).toBe('/api/media/file/foto.webp')
    expect(immagineSocial(foto({ mimeType: 'application/pdf' }))).toBeNull()
    expect(immagineSocial(foto({ mimeType: 'image/svg+xml' }))).toBeNull()
    expect(immagineSocial(foto({ width: 150 }))).toBeNull()
    expect(immagineSocial(7)).toBeNull()
    expect(immagineSocial(null)).toBeNull()
  })
})

describe('Dati strutturati', () => {
  it('un testo del pannello non può chiudere il tag script', () => {
    const { container } = render(<DatiStrutturati dati={{ name: '</script><b>x</b>' }} />)
    expect(container.querySelector('b')).toBeNull()
    expect(leggi(container).name).toBe('</script><b>x</b>')
  })

  it('le briciole di pane diventano un BreadcrumbList con indirizzi completi', async () => {
    const { container } = render(
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Avvisi' }]} />,
    )
    expect(leggi(container)).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Home', item: urlAssoluto('/') },
        { position: 2, name: 'Avvisi' },
      ],
    })
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('robots.txt', () => {
  it('chiude pannello e API, lascia aperti i file e indica la sitemap', () => {
    const r = robots()
    expect(r.sitemap).toBe(urlAssoluto('/sitemap.xml'))
    expect(r.rules).toMatchObject({
      allow: expect.arrayContaining(['/api/media/file/']),
      disallow: expect.arrayContaining(['/admin', '/api/']),
    })
  })
})

it('un a capo nel testo non attacca le parole', () => {
  const testo = {
    root: {
      children: [
        { type: 'paragraph', children: [{ text: 'Lezione' }, { type: 'linebreak' }, { text: 'Si comunica' }] },
      ],
    },
  }
  expect(lexicalToText(testo)).toBe('Lezione Si comunica')
})
