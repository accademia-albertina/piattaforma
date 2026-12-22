import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PercorsoStudente, PianoStudente, ProfiloStudio } from '@/components'

import { axeViolations } from './axe'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }), usePathname: () => '/' }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const scuole = [
  { id: 1, nome: 'Pittura', indirizzi: [] },
  { id: 2, nome: 'Scenografia', indirizzi: ['Cinema e televisione', 'Teatro'] },
]
const anni = ['2026/2027', '2025/2026', '2024/2025']

const gruppi = [
  {
    titolo: 'Primo anno',
    voci: [
      {
        id: 'a',
        denominazione: 'Anatomia artistica 1',
        cfa: 8,
        corsi: [
          {
            id: 11,
            titolo: 'Anatomia artistica',
            href: '/didattica/corsi/a',
            docenti: 'Paola Verdi',
            iscritto: true,
          },
          {
            id: 12,
            titolo: 'Anatomia artistica',
            href: '/didattica/corsi/b',
            docenti: 'Luca Neri',
          },
        ],
      },
      {
        id: 'b',
        denominazione: 'Stile, storia dell’arte e del costume 1',
        ripiego: true,
        corsi: [{ id: 20, titolo: 'Storia dell’arte moderna', href: '/didattica/corsi/c' }],
      },
      { id: 'c', denominazione: 'Restauro della carta', corsi: [] },
    ],
  },
]

describe('PianoStudente', () => {
  it('non ha violazioni axe, con e senza esame a scelta', async () => {
    for (const esameAScelta of [null, { titolo: 'Regia', href: '/didattica/corsi/regia' }]) {
      const { container, unmount } = render(
        <PianoStudente gruppi={gruppi} esameAScelta={esameAScelta} />,
      )
      expect(await axeViolations(container)).toEqual([])
      unmount()
    }
  })

  it('segnala docenti alternativi, ripieghi e insegnamenti senza docente', () => {
    render(<PianoStudente gruppi={gruppi} />)
    expect(screen.getByText('Scegli uno dei docenti.')).toBeTruthy()
    expect(screen.getByText(/non c’è ancora un docente/)).toBeTruthy()
    expect(screen.getByText('Docente non ancora assegnato.')).toBeTruthy()
    expect(screen.getByText('Iscritto')).toBeTruthy()
    expect(screen.getByText(/Non ancora scelto/)).toBeTruthy()
  })
})

describe('ProfiloStudio', () => {
  it('non ha violazioni axe', async () => {
    const { container } = render(<ProfiloStudio livello="Laurea" scuole={scuole} anni={anni} />)
    expect(await axeViolations(container)).toEqual([])
  })

  it('senza scelte non prosegue e chiede di completare', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    render(<ProfiloStudio livello="Laurea" scuole={scuole} anni={anni} />)
    fireEvent.click(screen.getByRole('button', { name: 'Continua' }))
    await waitFor(() => expect(screen.getAllByText('Scegli una voce.')).toHaveLength(2))
    expect(fetch).not.toHaveBeenCalled()
  })

  it('chiede l’indirizzo, mostra il riepilogo e salva solo dopo la conferma', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ doc: { id: 5 } }), { status: 201 }))
    const { container } = render(<ProfiloStudio livello="Laurea" scuole={scuole} anni={anni} />)
    const scegli = (indice: number, valore: string) =>
      fireEvent.change(container.querySelectorAll('select')[indice], {
        target: { value: valore },
      })
    scegli(0, '2')
    await waitFor(() => expect(container.querySelectorAll('select')).toHaveLength(3))
    scegli(1, 'Teatro')
    scegli(2, '2025/2026')
    fireEvent.click(screen.getByRole('button', { name: 'Continua' }))

    expect(await screen.findByText('Controlla il tuo percorso')).toBeTruthy()
    expect(screen.getByText('Scenografia – Teatro')).toBeTruthy()
    expect(screen.getByText('La scelta è definitiva')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
    expect(fetch).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Conferma il percorso' }))
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('/api/profili-studio')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      scuola: 2,
      indirizzo: 'Teatro',
      immatricolazione: '2025/2026',
    })
  })
})

describe('PercorsoStudente', () => {
  it('non ha violazioni axe e non si modifica: rimanda alla segreteria', async () => {
    const { container } = render(
      <PercorsoStudente
        livello="Laurea"
        profilo={{ scuola: 2, indirizzo: 'Teatro', immatricolazione: '2025/2026' }}
        scuolaNome="Scenografia"
        annoDiCorso="2° anno"
      />,
    )
    expect(await axeViolations(container)).toEqual([])
    expect(screen.getByText('Scenografia – Teatro')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText(/scrivi alla segreteria/)).toBeTruthy()
  })
})
