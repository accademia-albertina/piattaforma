import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { FooterPinacoteca } from '@/components/pinacoteca/FooterPinacoteca'
import { ImmagineOpera } from '@/components/pinacoteca/ImmagineOpera'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { TestataPinacoteca } from '@/components/pinacoteca/TestataPinacoteca'
import { TestoMuseo } from '@/components/pinacoteca/TestoMuseo'
import { STORIA } from '@/content/pinacoteca/storia'
import { idYoutube, oggiATorino, ordinaMostre, periodoMostra, statoMostra } from '@/lib/mostre'
import { componiArticolo, componiVisita, euro } from '@/lib/pinacoteca-dati'
import type { MostraPinacoteca } from '@/payload-types'
import { APPROFONDIMENTI, EVENTI } from '@/seed/pinacoteca/articoli'
import { COLLEZIONE } from '@/seed/pinacoteca/collezione'
import { blocchiInHtml } from '@/seed/pinacoteca/importa'

import { axeViolations } from './axe'

const FOTO = { src: '/x.webp', width: 800, height: 900 }

describe('stato delle mostre', () => {
  it('si ricava dalle date, estremi compresi', () => {
    const m = { inizio: '2026-10-29', fine: '2026-12-08' }
    expect(statoMostra(m, '2026-10-28')).toBe('in-arrivo')
    expect(statoMostra(m, '2026-10-29')).toBe('in-corso')
    expect(statoMostra(m, '2026-12-08')).toBe('in-corso')
    expect(statoMostra(m, '2026-12-09')).toBe('conclusa')
  })

  it('usa il giorno di Torino, non quello del server', () => {
    expect(oggiATorino(new Date('2026-12-08T23:30:00Z'))).toBe('2026-12-09')
  })

  it('mette prima quelle aperte, che chiudono prima; poi in arrivo; poi concluse', () => {
    const m = (titolo: string, fine: string, inizio?: string) => ({
      titolo,
      testo: '',
      fine,
      inizio,
    })
    const ordine = ordinaMostre(
      [
        m('vecchia', '2026-01-01'),
        m('futura', '2027-03-01', '2027-01-10'),
        m('lunga', '2027-02-01'),
        m('breve', '2026-12-31'),
        m('recente', '2026-12-01'),
      ],
      '2026-12-23',
    ).map((x) => x.titolo)
    expect(ordine).toEqual(['breve', 'lunga', 'futura', 'recente', 'vecchia'])
  })

  it('scrive il periodo in italiano', () => {
    expect(periodoMostra({ inizio: '2026-10-29', fine: '2026-12-08' })).toBe(
      '29 ottobre – 8 dicembre 2026',
    )
    expect(periodoMostra({ inizio: '2026-12-01', fine: '2027-01-08' })).toBe(
      '1 dicembre 2026 – 8 gennaio 2027',
    )
    expect(periodoMostra({ fine: '2026-12-08' })).toBe('Fino all’8 dicembre 2026')
    expect(periodoMostra({ fine: '2026-12-13' })).toBe('Fino al 13 dicembre 2026')
  })
})

describe('componenti della Pinacoteca', () => {
  it('la barra unisce i due siti e indica dove ci si trova', async () => {
    const { container } = render(
      <TestataPinacoteca
        home="/pinacoteca"
        accademia="https://accademia.test"
        servizi={[{ label: 'Biglietti', href: '#biglietti' }]}
        voci={[{ label: 'Visita', href: '/pinacoteca#visita' }]}
      />,
    )
    const siti = within(screen.getByRole('navigation', { name: 'Siti dell’Accademia' }))
    expect(siti.getByRole('link', { name: 'Accademia' }).getAttribute('href')).toBe(
      'https://accademia.test',
    )
    expect(siti.getByRole('link', { name: 'Pinacoteca' }).getAttribute('aria-current')).toBe('true')
    expect(await axeViolations(container)).toEqual([])
  })

  it('il footer non ripete i loghi', async () => {
    const { container } = render(
      <FooterPinacoteca
        visita={componiVisita({})}
        accademia="https://accademia.test"
        legale={[]}
      />,
    )
    expect(container.querySelector('img')).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })

  it('opere e mostre sono accessibili', async () => {
    const { container } = render(
      <main>
        <h1>Prova</h1>
        <h2>Sezione</h2>
        <ElencoMostre mostre={EVENTI} oggi="2026-12-10" radice="/mostre" />
        {COLLEZIONE.map((c) => (
          <SchedaOpera
            key={c.slug}
            autore={c.autore}
            {...c.opere[0]}
            immagine={c.opere[0].immagine ? FOTO : undefined}
            href={`/collezione/${c.slug}`}
          />
        ))}
      </main>,
    )
    expect(screen.getAllByText('Conclusa')).toHaveLength(EVENTI.length - 1)
    expect(screen.getByText('In corso')).toBeTruthy()
    expect(screen.getByText('Riproduzione non disponibile')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })

  it('apertura di pagina, testo lungo e opera ingrandibile sono accessibili', async () => {
    const { container } = render(
      <main>
        <TestataMuseo
          occhiello="Collezione"
          titolo="Filippo Lippi"
          briciole={[{ label: 'Home', href: '/' }, { label: 'Filippo Lippi' }]}
        />
        <ImmagineOpera immagine={FOTO} alt="Due santi" titolo="Lippi, I santi" sizes="10rem" />
        <TestoMuseo
          blocchi={[
            'Un _corsivo_ e un [link](/visita).',
            '## Orari',
            '- Ore 10',
            '- Ore 11',
            'Fine',
          ]}
        />
      </main>,
    )
    expect(container.querySelector('em')?.textContent).toBe('corsivo')
    expect(screen.getByRole('link', { name: 'link' }).getAttribute('href')).toBe('/visita')
    expect(
      within(container.querySelector('main > div:last-child ul')!).getAllByRole('listitem'),
    ).toHaveLength(2)
    expect(
      screen.getByRole('link', { name: /Ingrandisci: Lippi/ }).getAttribute('data-anteprima'),
    ).toBe('immagine')
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('dati dal pannello', () => {
  it('orari e prezzi: i campi vuoti tornano ai valori iniziali', () => {
    const v = componiVisita({ intero: 0, giornoChiuso: 'domenica', apertura: '', riduzioni: [] })
    expect(v.intero).toBe(0)
    expect(v.ridotto).toBe(8)
    expect(v.apertura).toBe('10:00')
    expect(v.tranne).toBe('la domenica')
    expect(v.giorniAperti).not.toContain('Sunday')
    expect(v.giorniAperti).toHaveLength(6)
    expect(v.riduzioni.length).toBeGreaterThan(0)
    expect(v.telefono.href).toBe('tel:+390110897370')
    expect(euro(7.5)).toBe('7,50\u00a0€')
    expect(euro(10)).toBe('10\u00a0€')
  })

  it('le date del pannello sono giorni di Torino', () => {
    const a = componiArticolo({
      id: 1,
      titolo: 'Prova',
      sommario: 'Prova',
      tipo: 'mostra',
      inizio: '2026-10-28T23:00:00.000Z',
      fine: '2026-12-08T12:00:00.000Z',
    } as MostraPinacoteca)
    expect([a.inizio, a.fine]).toEqual(['2026-10-29', '2026-12-08'])
  })

  it('riconosce i video di YouTube', () => {
    for (const u of [
      'https://youtu.be/sZF_gHVpUcQ',
      'https://www.youtube.com/watch?v=sZF_gHVpUcQ&t=3',
      'https://www.youtube.com/watch?app=desktop&v=sZF_gHVpUcQ',
      'https://youtube.com/shorts/sZF_gHVpUcQ',
    ])
      expect(idYoutube(u)).toBe('sZF_gHVpUcQ')
    for (const u of ['https://vimeo.com/1', 'https://altro.it/youtu.be/sZF_gHVpUcQ', '', null])
      expect(idYoutube(u)).toBeNull()
  })

  it('i testi iniziali diventano HTML', () => {
    expect(blocchiInHtml(['## A & B', '- _uno_', '- due', '[x](/y)'])).toBe(
      '<h2>A &amp; B</h2><ul><li><em>uno</em></li><li>due</li></ul><p><a href="/y">x</a></p>',
    )
  })
})

describe('contenuti', () => {
  it('indirizzi unici e testi senza segni di formattazione rimasti aperti', () => {
    for (const voci of [EVENTI, COLLEZIONE, APPROFONDIMENTI]) {
      const slug = voci.map((v) => v.slug)
      expect(new Set(slug).size).toBe(slug.length)
    }
    const testi = [...EVENTI, ...APPROFONDIMENTI].flatMap((v) => v.corpo)
    testi.push(...COLLEZIONE.flatMap((v) => v.testo), ...STORIA.flatMap((v) => v.testo))
    for (const t of testi) {
      expect((t.match(/_/g) ?? []).length % 2, t.slice(0, 60)).toBe(0)
      expect(t).not.toMatch(/<|&nbsp;|https?:\/\/[^)]*pinacotecalbertina/)
    }
  })
})
