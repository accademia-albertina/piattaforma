import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Blocchi, IndicePagina } from '@/components'
import type { Blocco } from '@/components/Blocchi/Blocchi'
import { TestataPinacoteca } from '@/components/pinacoteca/TestataPinacoteca'
import { VideoYoutube } from '@/components/VideoYoutube/VideoYoutube'
import { soloMese } from '@/lib/albo'
import { periodoMostra } from '@/lib/mostre'
import { idAtti } from '@/lib/wp-import/contenuti/sincronizza-contenuti'
import { attiSeed, dataStimata, datiAtto } from '@/seed/albo-trasparenza-wp'
import { staccaAnno } from '@/utilities/maiuscole'

import { axeViolations } from './axe'

let percorso = '/'
vi.mock('next/navigation', () => ({ usePathname: () => percorso }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Albo: titoli e date degli atti importati', () => {
  it('stacca l’anno accademico dal titolo, solo quando è attaccato', () => {
    expect(staccaAnno('A.A. 2025/2026bando di selezione')).toBe(
      'A.A. 2025/2026 – Bando di selezione',
    )
    expect(staccaAnno('A.A. 2025/2026 bando di selezione')).toBe(
      'A.A. 2025/2026 bando di selezione',
    )
  })

  it('non cambia gli ID degli atti già sincronizzati', () => {
    // ID salvato in anteprima: se cambia, la prossima sincronizzazione duplica gli atti
    const atto = attiSeed().find((a) =>
      a.titolo.toLowerCase().startsWith('a.a. 2025/2026bando di stabil'),
    )!
    expect(idAtti([atto])).toEqual(['albo:3d0ee648618dc282'])
    expect(datiAtto(atto).titolo).toMatch(/^A\.A\. 2025\/2026 – Bando di stabil/)
  })

  it('senza file datati non inventa la data di oggi per un atto vecchio', () => {
    const oggi = new Date('2026-12-28T10:00:00Z')
    const atto = (titolo: string, anno: string | null, nome = 'Documento') => ({
      ...attiSeed()[0],
      titolo,
      anno,
      pubblicatoIl: null,
      documenti: [{ nome, url: 'https://esempio.it' }],
    })
    expect(dataStimata(atto('Concorso', null, 'Avviso 13495 del 06-10-2021'), oggi)).toBe(
      '2021-10-01',
    )
    expect(dataStimata(atto('Graduatoria', '2022/2023'), oggi)).toBe('2022-11-01')
    expect(dataStimata(atto('Comunicazione', '2026/2027'), oggi)).toBe('2026-12-28')
    expect(dataStimata(atto('Comunicazione', null), oggi)).toBe('2026-12-28')
  })

  it('degli atti importati mostra solo il mese, di quelli del pannello il giorno', () => {
    const primo = '2026-12-01T00:00:00.000Z'
    expect(soloMese({ pubblicatoIl: primo, wpId: 'albo:1' })).toBe(true)
    expect(soloMese({ pubblicatoIl: primo })).toBe(false)
    expect(soloMese({ pubblicatoIl: '2026-12-22T00:00:00.000Z', wpId: 'albo:1' })).toBe(false)
  })
})

describe('Indice "In questa pagina"', () => {
  it('torna alla prima voce quando si risale in cima con un salto', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((f) => {
      f(0)
      return 0
    })
    let scorsi = 0
    render(
      <>
        <h2 id="uno">Uno</h2>
        <h2 id="due">Due</h2>
        <IndicePagina
          titoli={[
            { id: 'uno', testo: 'Uno' },
            { id: 'due', testo: 'Due' },
          ]}
        />
      </>,
    )
    const alto = { uno: 200, due: 1500 }
    for (const [id, y] of Object.entries(alto))
      document.getElementById(id)!.getBoundingClientRect = () => ({ top: y - scorsi }) as DOMRect
    const attiva = () => document.querySelector('a[aria-current="location"]')?.textContent
    scorsi = 1500
    act(() => void fireEvent.scroll(window))
    expect(attiva()).toBe('Due')
    scorsi = 0
    act(() => void fireEvent.scroll(window))
    expect(attiva()).toBe('Uno')
  })
})

describe('Righe di collegamenti nelle pagine', () => {
  it('distinguono documenti e pagine', async () => {
    const blocchi = [
      {
        blockType: 'link',
        id: 'l1',
        voci: [
          { etichetta: 'Modulo ritiro', tipo: 'percorso', url: '/api/media/file/RITIRO.pdf' },
          { etichetta: 'Modulistica', tipo: 'percorso', url: '/studente/modulistica' },
        ],
      },
    ] as unknown as Blocco[]
    const { container } = render(<Blocchi blocchi={blocchi} />)
    const file = screen.getByRole('link', { name: /^Modulo ritiro\s*PDF$/ })
    expect(file.getAttribute('data-anteprima')).toBe('pdf')
    expect(screen.getByRole('link', { name: 'Modulistica' }).querySelector('svg')).not.toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('Pinacoteca', () => {
  it('scrive il mese una volta sola quando inizio e fine sono nello stesso mese', () => {
    expect(periodoMostra({ inizio: '2026-11-08', fine: '2026-11-23' })).toBe('8 – 23 novembre 2026')
    expect(periodoMostra({ inizio: '2025-11-08', fine: '2026-11-23' })).toBe(
      '8 novembre 2025 – 23 novembre 2026',
    )
  })

  it('negli approfondimenti il menu segna Collezione', () => {
    percorso = '/approfondimenti/le-tecniche-dell-incisione'
    render(
      <TestataPinacoteca
        home="/"
        accademia="https://albertina.academy"
        servizi={[]}
        voci={[
          { label: 'Mostre ed eventi', href: '/mostre' },
          { label: 'Collezione', href: '/collezione', anche: ['/approfondimenti'] },
        ]}
      />,
    )
    const [collezione] = screen.getAllByRole('link', { name: 'Collezione' })
    expect(collezione.getAttribute('aria-current')).toBe('page')
    const [mostre] = screen.getAllByRole('link', { name: 'Mostre ed eventi' })
    expect(mostre.getAttribute('aria-current')).toBeNull()
  })

  it('numera i video quando sono più di uno', () => {
    render(<VideoYoutube id="sZF_gHVpUcQ" titolo="Le tecniche dell’incisione" numero="1 di 2" />)
    expect(screen.getByRole('button').textContent).toBe(
      'Guarda il video 1 di 2 Le tecniche dell’incisione',
    )
  })
})
