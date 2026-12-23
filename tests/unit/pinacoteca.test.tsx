import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { FooterPinacoteca } from '@/components/pinacoteca/FooterPinacoteca'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import { TestataPinacoteca } from '@/components/pinacoteca/TestataPinacoteca'
import { CAPOLAVORI, MOSTRE } from '@/content/pinacoteca'
import { oggiATorino, ordinaMostre, periodoMostra, statoMostra } from '@/lib/mostre'

import { axeViolations } from './axe'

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
    const m = (titolo: string, fine: string, inizio?: string) => ({ titolo, testo: '', fine, inizio })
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
    const { container } = render(<FooterPinacoteca accademia="https://accademia.test" legale={[]} />)
    expect(container.querySelector('img')).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })

  it('opere e mostre sono accessibili', async () => {
    const { container } = render(
      <main>
        <h1>Prova</h1>
        <h2>Sezione</h2>
        <ElencoMostre mostre={MOSTRE} oggi="2026-12-10" />
        {CAPOLAVORI.map((o) => (
          // In Vitest l'import di un'immagine è solo il suo indirizzo: le misure si aggiungono qui
          <SchedaOpera key={o.autore} {...o} immagine={{ src: '/x.webp', width: 800, height: 900 }} />
        ))}
      </main>,
    )
    expect(screen.getAllByText('Conclusa')).toHaveLength(2)
    expect(screen.getByText('In corso')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })
})
