import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Recapiti, Sedi } from '@/components'

import { axeViolations } from './axe'

afterEach(cleanup)

const SEDI = [
  {
    nome: 'Sede Centrale',
    indirizzo: 'Via Accademia Albertina 6\n10123 Torino (TO)',
    foto: { src: '/foto.webp', alt: 'Facciata della sede centrale', width: 1920, height: 1280 },
  },
  { nome: 'Sede Ex-Incet', indirizzo: 'Via Francesco Cigna 96/17\n10155 Torino (TO)' },
]

describe('Sedi', () => {
  it('mostra indirizzi su più righe e il link a Google Maps in una nuova scheda', async () => {
    const { container } = render(<Sedi sedi={SEDI} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Le sedi' })).toBeTruthy()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expect(screen.getByAltText('Facciata della sede centrale')).toBeTruthy()
    const link = screen.getAllByRole('link', { name: /Apri in Google Maps/ })[0]
    expect(link.getAttribute('href')).toContain(
      encodeURIComponent('Via Accademia Albertina 6, 10123 Torino (TO)'),
    )
    expect(link.getAttribute('target')).toBe('_blank')
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('Recapiti', () => {
  it('collega telefono, email e pagine del sito', async () => {
    const { container } = render(
      <Recapiti
        voci={[
          { etichetta: 'Telefono', testo: '+39 011 88 90 20', link: 'tel:+39011889020' },
          {
            etichetta: 'PEC',
            testo: 'accademia.torino@pec.it',
            link: 'mailto:accademia.torino@pec.it',
          },
          { etichetta: 'Docenti', testo: 'Elenco docenti', link: '/didattica/docenti' },
          { etichetta: 'Orari', testo: 'Su appuntamento' },
        ]}
      >
        <h3>Come arrivare</h3>
      </Recapiti>,
    )
    expect(screen.getByRole('link', { name: '+39 011 88 90 20' }).getAttribute('href')).toBe(
      'tel:+39011889020',
    )
    expect(screen.getByRole('link', { name: 'Elenco docenti' }).getAttribute('href')).toBe(
      '/didattica/docenti',
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Come arrivare' })).toBeTruthy()
    expect(screen.getByText('Su appuntamento').closest('a')).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })
})
