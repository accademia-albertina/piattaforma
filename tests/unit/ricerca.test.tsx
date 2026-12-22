import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ElencoRisultati } from '@/components/ElencoRisultati/ElencoRisultati'
import { RicercaRapida, type Suggerimento } from '@/components/RicercaRapida/RicercaRapida'
import {
  alternaGruppi,
  evidenzia,
  normalizzaRicerca,
  ordinaPerPertinenza,
  paroleRicerca,
  radice,
  vociMenuTrovate,
  type Risultato,
} from '@/lib/ricerca-testo'

import { axeViolations } from './axe'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

const push = vi.fn()
vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push }) }))

afterEach(() => {
  cleanup()
  push.mockReset()
})

describe('testo della ricerca', () => {
  it('normalizza apostrofi, spazi e caratteri jolly', () => {
    expect(normalizzaRicerca("  dell'incisione   50%  ")).toBe('dell incisione 50')
    expect(normalizzaRicerca('dell’incisione')).toBe('dell incisione')
    expect(normalizzaRicerca('x'.repeat(300))).toHaveLength(100)
    expect(normalizzaRicerca(undefined)).toBe('')
  })

  it('riduce singolare e plurale alla stessa radice solo nelle parole lunghe', () => {
    expect(radice('calendario')).toBe('calendari')
    expect(radice('docenti')).toBe('docent')
    expect(radice('tasse')).toBe('tasse')
    expect(radice('rosa')).toBe('rosa')
    expect(paroleRicerca('Pittura e Docenti')).toEqual(['pittur', 'docent'])
  })

  it('trova le voci di menu interne con tutte le parole, senza doppioni', () => {
    const voci = [
      { label: 'Orari e calendari', href: '/calendari', gruppo: 'Didattica' },
      { label: 'Orari e calendari', href: '/calendari' },
      { label: 'Isidata', href: 'https://isidata.example', esterno: true },
      { label: 'Tasse', href: '/avvisi?categoria=tasse', gruppo: 'Avvisi' },
    ]
    expect(vociMenuTrovate(voci, 'calendario')).toEqual([
      { tipo: 'pagine', titolo: 'Orari e calendari', href: '/calendari', dettaglio: 'Didattica' },
    ])
    expect(vociMenuTrovate(voci, 'isidata')).toEqual([])
    expect(vociMenuTrovate(voci, 'tasse')[0].dettaglio).toBe('Avvisi')
  })

  it('ordina per pertinenza: titolo uguale, poi che inizia, poi che contiene', () => {
    const r = (titolo: string) => ({ titolo })
    const ordinati = ordinaPerPertinenza(
      [r('Anatomia artistica'), r('Scuola di Pittura'), r('Pittura sacra'), r('Pittura')],
      'pittura',
    )
    expect(ordinati.map((x) => x.titolo)).toEqual([
      'Pittura',
      'Pittura sacra',
      'Scuola di Pittura',
      'Anatomia artistica',
    ])
  })

  it('alterna i gruppi fino al massimo', () => {
    expect(alternaGruppi([[1, 2, 3], [4], [5, 6]], 5)).toEqual([1, 4, 5, 2, 6])
    expect(alternaGruppi([[1], []], 5)).toEqual([1])
  })

  it('evidenzia le parole trovate, anche al plurale', () => {
    expect(evidenzia('Docenti di Pittura', 'pittura docente')).toEqual([
      { testo: 'Docent', trovato: true },
      { testo: 'i di ', trovato: false },
      { testo: 'Pittur', trovato: true },
      { testo: 'a', trovato: false },
    ])
    expect(evidenzia('Testo', '')).toEqual([{ testo: 'Testo', trovato: false }])
  })
})

const RISULTATI: Risultato[] = [
  { tipo: 'corsi', titolo: 'Pittura', href: '/corsi/pittura', dettaglio: 'Massimo Barzagli' },
  {
    tipo: 'avvisi',
    titolo: 'Esame di Pittura',
    href: '/avvisi/esame',
    data: '2026-11-02T10:00:00Z',
  },
]

describe('ElencoRisultati', () => {
  it('mostra titoli con link, date e parole evidenziate, senza violazioni axe', async () => {
    const { container } = render(
      <ElencoRisultati risultati={RISULTATI} q="pittura" etichette={{ corsi: 'Corso' }} />,
    )
    expect(screen.getByRole('link', { name: 'Pittura' }).getAttribute('href')).toBe(
      '/corsi/pittura',
    )
    expect(screen.getByText('Corso')).toBeTruthy()
    expect(screen.getByText(/2 novembre 2026/)).toBeTruthy()
    expect(container.querySelectorAll('mark')).toHaveLength(2)
    expect(await axeViolations(container)).toEqual([])
  })
})

const SUGGERIMENTI: Suggerimento[] = RISULTATI.map((r) => ({
  ...r,
  etichettaTipo: r.tipo === 'corsi' ? 'Corso' : 'Avviso',
}))

describe('RicercaRapida', () => {
  it('apre il pannello con le pagine più cercate, senza violazioni axe', async () => {
    render(<RicercaRapida carica={async () => SUGGERIMENTI} />)
    fireEvent.click(screen.getByRole('button', { name: 'Cerca' }))
    const dialogo = await screen.findByRole('dialog', { name: 'Cerca nel sito' })
    expect(document.activeElement).toBe(screen.getByRole('searchbox', { name: 'Cerca nel sito' }))
    expect(screen.getByRole('menuitem', { name: 'Corsi' }).getAttribute('href')).toBe('/didattica/corsi')
    expect(await axeViolations(dialogo)).toEqual([])
  })

  it('mostra i suggerimenti mentre si scrive e con Invio porta a tutti i risultati', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const carica = vi.fn(async () => SUGGERIMENTI)
    render(<RicercaRapida carica={carica} apertoAllInizio />)
    const campo = screen.getByRole('searchbox', { name: 'Cerca nel sito' })
    fireEvent.change(campo, { target: { value: 'pittura' } })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300)
    })
    expect(carica).toHaveBeenCalledWith('pittura', expect.any(AbortSignal))
    const voce = await screen.findByRole('menuitem', { name: 'Corso Pittura Massimo Barzagli' })
    expect(voce.getAttribute('href')).toBe('/corsi/pittura')
    expect(screen.getByRole('status').textContent).toBe('2 suggerimenti')
    expect(await axeViolations(screen.getByRole('dialog'))).toEqual([])

    fireEvent.keyDown(campo, { key: 'Enter' })
    expect(push).toHaveBeenCalledWith('/cerca?q=pittura')
    vi.useRealTimers()
  })
})
