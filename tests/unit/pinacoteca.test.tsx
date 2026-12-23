import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { FooterPinacoteca } from '@/components/pinacoteca/FooterPinacoteca'
import { ImmagineOpera } from '@/components/pinacoteca/ImmagineOpera'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { TestataPinacoteca } from '@/components/pinacoteca/TestataPinacoteca'
import { TestoMuseo } from '@/components/pinacoteca/TestoMuseo'
import { APPROFONDIMENTI, EVENTI } from '@/content/pinacoteca/articoli'
import { COLLEZIONE } from '@/content/pinacoteca/collezione'
import { STORIA } from '@/content/pinacoteca/storia'
import { oggiATorino, ordinaMostre, periodoMostra, statoMostra } from '@/lib/mostre'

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
      <FooterPinacoteca accademia="https://accademia.test" legale={[]} />,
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
          // In Vitest l'import di un'immagine è solo il suo indirizzo: le misure si aggiungono qui
          <SchedaOpera
            key={c.slug}
            autore={c.autore}
            {...c.opere[0]}
            immagine={c.opere[0].immagine && FOTO}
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
