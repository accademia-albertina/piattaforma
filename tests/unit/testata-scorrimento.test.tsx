import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useTestata } from '@/components/SiteHeader/hooks'

function Prova({ ferma = false }: { ferma?: boolean }) {
  const { compatto, nascosta } = useTestata(ferma)
  return <p>{`${compatto ? 'compatta' : 'intera'} ${nascosta ? 'nascosta' : 'visibile'}`}</p>
}

const scorri = (y: number) =>
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    window.dispatchEvent(new Event('scroll'))
  })
const stato = () => screen.getByRole('paragraph').textContent
const attributo = () => document.documentElement.hasAttribute('data-testata-nascosta')

describe('Testata mentre si scorre', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => (f(0), 0))
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: 4000,
      configurable: true,
    })
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  })

  it('sparisce scendendo e torna risalendo di poco', () => {
    render(<Prova />)
    expect(stato()).toBe('intera visibile')
    scorri(150)
    expect(stato()).toBe('compatta visibile')
    scorri(600)
    expect(stato()).toBe('compatta nascosta')
    expect(attributo()).toBe(true)
    scorri(595) // tremolio: non basta
    expect(stato()).toBe('compatta nascosta')
    scorri(585)
    expect(stato()).toBe('compatta visibile')
    expect(attributo()).toBe(false)
    scorri(595)
    expect(stato()).toBe('compatta visibile')
    scorri(640)
    expect(stato()).toBe('compatta nascosta')
    scorri(0)
    expect(stato()).toBe('intera visibile')
  })

  it('il rimbalzo in fondo alla pagina non la fa ricomparire', () => {
    render(<Prova />)
    const fondo = 4000 - window.innerHeight
    scorri(fondo)
    scorri(fondo + 60)
    scorri(fondo)
    expect(stato()).toBe('compatta nascosta')
  })

  it('con il menu aperto resta visibile', () => {
    render(<Prova ferma />)
    scorri(900)
    expect(stato()).toBe('compatta visibile')
    expect(attributo()).toBe(false)
  })
})
