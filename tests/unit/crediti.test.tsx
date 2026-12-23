import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { SfogliaSlide } from '@/components'
import { CREDITI, STORIA } from '@/content/crediti'
import testi from '@/content/presentazione-slide.json'
import { MENU_LEGALE } from '@/lib/navigazione'
import { PERCORSI } from '@/lib/percorsi'

import { axeViolations } from './axe'

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '#')
})

const SLIDE = [1, 2, 3].map((n) => ({
  src: `/crediti/presentazione/00${n}.avif`,
  titolo: `Slide ${n}`,
  testo: `Testo ${n}`,
}))

describe('Presentazione sfogliabile', () => {
  it('mostra una slide alla volta, con pulsanti e frecce, senza violazioni axe', async () => {
    const { container } = render(<SfogliaSlide slides={SLIDE} titolo="Prova" />)
    expect(screen.getByRole('img', { name: 'Slide 1' })).toBeTruthy()
    const precedente = screen.getByRole('button', { name: 'Slide precedente' })
    expect(precedente.hasAttribute('disabled') || precedente.getAttribute('data-disabled') !== null).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Slide successiva' }))
    expect(screen.getByRole('img', { name: 'Slide 2' })).toBeTruthy()

    expect(screen.getByRole('group', { name: /2 di 3/ })).toBeTruthy()
    const comando = screen.getByRole('button', { name: 'Slide successiva' })
    fireEvent.keyDown(comando, { key: 'End' })
    expect(screen.getByRole('img', { name: 'Slide 3' })).toBeTruthy()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Slide precedente' }), { key: 'ArrowLeft' })
    expect(screen.getByRole('img', { name: 'Slide 2' })).toBeTruthy()
    expect(window.location.hash).toBe('#2')

    expect(await axeViolations(container)).toEqual([])
  })

  it('ha un testo per ogni slide della versione pubblica', () => {
    expect(testi.length).toBeGreaterThanOrEqual(90)
    for (const t of testi) {
      expect(t.titolo.trim()).not.toBe('')
      expect(t.testo.trim()).not.toBe('')
    }
  })
})

describe('Pagina crediti', () => {
  it('è nel footer allo stesso indirizzo del sito WordPress', () => {
    expect(PERCORSI.crediti).toBe('/crediti')
    expect(MENU_LEGALE.some((v) => v.href === '/crediti')).toBe(true)
  })

  it('racconta la storia per anni, senza numeri di versione, e cita Fede e Gerardo', () => {
    expect(STORIA.map((t) => t.anno)).toEqual(['2019', '2022', '2026'])
    expect(JSON.stringify(STORIA)).not.toMatch(/\b[123]\.0\b/)
    const nomi = CREDITI.map((c) => c.nome).join(' ')
    expect(nomi).toContain('Gerardo De Pasquale')
    expect(nomi).toContain('Federico Rosa')
  })
})
