import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { LoghiPagina } from '@/components'
import { loghiPagina } from '@/lib/loghi-pagine'

import { axeViolations } from './axe'

afterEach(cleanup)

describe('Loghi dentro le pagine (roadmap, voce 3)', () => {
  it('le pagine Erasmus hanno l’emblema UE, la Consulta il suo logo, le altre niente', () => {
    for (const p of ['erasmus', 'erasmus/bandi', 'erasmus/mobilita-studenti'])
      expect(loghiPagina(p)?.loghi.map((l) => l.alt)).toContain('Finanziato dall’Unione europea')
    expect(loghiPagina('studente/consulta')?.loghi[0].alt).toBe('Consulta Albertina')
    expect(loghiPagina('studente/tasse')).toBeNull()
    expect(loghiPagina('erasmus-falso')).toBeNull()
  })

  it('ogni logo ha un testo alternativo e la fascia un nome, senza violazioni axe', async () => {
    const { container } = render(<LoghiPagina {...loghiPagina('erasmus')!} />)
    expect(screen.getByRole('complementary', { name: /Erasmus\+/ })).toBeTruthy()
    expect(screen.getAllByRole('img')).toHaveLength(3)
    expect(screen.getByRole('img', { name: 'Commissione europea' })).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })
})
