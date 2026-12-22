import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { Attachments, ElencoDocumenti } from '@/components'
import { Visualizzatore } from '@/components/Visualizzatore/Visualizzatore'
import { zoomVicino } from '@/components/Visualizzatore/strumenti'
import { attributiFile, indirizzoLettura, tipoAnteprima } from '@/utilities/pdf'

import { axeViolations } from './axe'

beforeAll(() => {
  // jsdom non ha ResizeObserver né IntersectionObserver
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  } as unknown as typeof IntersectionObserver
})

afterEach(cleanup)

describe('visualizzatore: quali file apre', () => {
  it('tutti i PDF e le immagini del sito sì, immagini esterne e altri formati no', () => {
    expect(tipoAnteprima('/api/media/file/bando.pdf')).toBe('pdf')
    expect(tipoAnteprima('/api/media/file/x', 'application/pdf')).toBe('pdf')
    expect(tipoAnteprima('/api/media/file/foto.webp')).toBe('immagine')
    expect(tipoAnteprima('/api/media/file/foto', 'image/jpeg')).toBe('immagine')
    expect(tipoAnteprima('/api/media/file/modulo.docx')).toBeNull()
    expect(tipoAnteprima('https://example.org/bando.pdf')).toBe('pdf')
    expect(tipoAnteprima('//example.org/bando.pdf')).toBe('pdf')
    expect(tipoAnteprima('https://example.org/foto.jpg')).toBeNull()
    expect(tipoAnteprima('mailto:a@b.it?subject=x.pdf')).toBeNull()
  })

  it('i PDF di altri siti si leggono dalla rotta /anteprima-esterna', () => {
    expect(indirizzoLettura('/m/bando.pdf')).toBe('/m/bando.pdf')
    expect(indirizzoLettura('https://example.org/a b.pdf?x=1')).toBe(
      '/anteprima-esterna?url=https%3A%2F%2Fexample.org%2Fa%20b.pdf%3Fx%3D1',
    )
    expect(indirizzoLettura('//example.org/a.pdf', { scarica: true })).toBe(
      '/anteprima-esterna?url=https%3A%2F%2Fexample.org%2Fa.pdf&scarica=1',
    )
  })

  it('attributi del link: anteprima con titolo e informazioni', () => {
    expect(
      attributiFile('/m/bando.pdf', { titolo: 'Bando', info: 'PDF · 1 MB', filename: 'b.pdf' }),
    ).toEqual({
      'aria-haspopup': 'dialog',
      'data-anteprima': 'pdf',
      'data-titolo': 'Bando',
      'data-file': 'b.pdf',
      'data-info': 'PDF · 1 MB',
    })
    expect(attributiFile('https://example.org/bando.pdf')).toEqual({
      'aria-haspopup': 'dialog',
      'data-anteprima': 'pdf',
    })
  })

  it('zoom: passa al livello successivo o precedente', () => {
    expect(zoomVicino(1, 1)).toBe(1.25)
    expect(zoomVicino(1, -1)).toBe(0.9)
    expect(zoomVicino(1.1, 1)).toBe(1.25)
    expect(zoomVicino(4, 1)).toBe(4)
    expect(zoomVicino(0.25, -1)).toBe(0.25)
  })
})

describe('elenchi di file con anteprima', () => {
  it('Attachments: anteprima per PDF e immagini, Scarica accanto, axe pulito', async () => {
    const { container } = render(
      <Attachments
        items={[
          { nome: 'Bando', url: '/m/bando.pdf', mimeType: 'application/pdf', filesize: 2048 },
          { nome: 'Modulo', url: '/m/modulo.docx', filename: 'modulo.docx' },
        ]}
      />,
    )
    const bando = screen.getByRole('link', { name: /^Bando/ })
    expect(bando.getAttribute('data-anteprima')).toBe('pdf')
    expect(bando.getAttribute('aria-haspopup')).toBe('dialog')
    expect(screen.getByRole('link', { name: 'Scarica Bando' }).hasAttribute('download')).toBe(true)
    // Gli altri file restano un download diretto, senza pulsante doppio
    expect(screen.getByRole('link', { name: /Modulo/ }).hasAttribute('download')).toBe(true)
    expect(screen.queryByRole('link', { name: 'Scarica Modulo' })).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })

  it('ElencoDocumenti: anteprima anche per i PDF esterni, Scarica dalla rotta', async () => {
    const { container } = render(
      <ElencoDocumenti
        documenti={[
          { nome: 'Atto', url: '/uploads/atto.pdf' },
          { nome: 'Esterno', url: 'https://example.org/esterno.pdf' },
        ]}
      />,
    )
    expect(screen.getByRole('link', { name: /^Atto/ }).getAttribute('data-anteprima')).toBe('pdf')
    const esterno = screen.getByRole('link', { name: /^Esterno/ })
    expect(esterno.getAttribute('data-anteprima')).toBe('pdf')
    expect(esterno.getAttribute('target')).toBeNull()
    expect(screen.getByRole('link', { name: 'Scarica Esterno' }).getAttribute('href')).toBe(
      '/anteprima-esterna?url=https%3A%2F%2Fexample.org%2Festerno.pdf&scarica=1',
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('Visualizzatore', () => {
  function Pagina() {
    return (
      <>
        <ul data-anteprime="">
          <li>
            <a href="/m/uno.webp" {...attributiFile('/m/uno.webp', { titolo: 'Prima foto' })}>
              Prima foto
            </a>
          </li>
          <li>
            <a href="/m/due.webp" {...attributiFile('/m/due.webp', { titolo: 'Seconda foto' })}>
              Seconda foto
            </a>
          </li>
        </ul>
        <Visualizzatore />
      </>
    )
  }

  it('si apre al clic, scorre la raccolta, non ha violazioni axe e si chiude con Esc', async () => {
    render(<Pagina />)
    act(() => {
      fireEvent.click(screen.getByRole('link', { name: 'Prima foto' }))
    })
    const dialogo = await screen.findByRole('dialog')
    expect(screen.getByRole('heading', { name: 'Prima foto' })).toBeTruthy()
    expect(screen.getByText('1 di 2')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Scarica/ }).getAttribute('href')).toBe('/m/uno.webp')
    expect(await axeViolations(dialogo)).toEqual([])

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'File successivo' }))
    })
    expect(screen.getByRole('heading', { name: 'Seconda foto' })).toBeTruthy()

    act(() => {
      fireEvent.keyDown(dialogo, { key: 'Escape' })
    })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('apre anche i link a PDF senza attributi (menu, testi, nuova scheda)', async () => {
    render(
      <>
        <a href="https://example.org/bando.pdf" target="_blank" rel="noopener">
          Bando esterno
        </a>
        <a href="/m/modulo.pdf" download>
          Scarica modulo
        </a>
        <Visualizzatore />
      </>,
    )
    // Il pulsante Scarica resta un download
    const scarica = screen.getByRole('link', { name: 'Scarica modulo' })
    expect(fireEvent.click(scarica)).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => {
      fireEvent.click(screen.getByRole('link', { name: 'Bando esterno' }))
    })
    await screen.findByRole('dialog')
    expect(screen.getByRole('heading', { name: 'Bando esterno' })).toBeTruthy()
    // «Apri in una nuova scheda» porta all'originale e non riapre il visualizzatore.
    // Nomi completi dei comandi della barra: se il PDF non si carica (in CI il fetch fallisce
    // subito) compaiono anche «Scarica il file» e «Apri in una nuova scheda» dell'errore.
    const nuova = screen.getByRole('link', { name: 'Apri Bando esterno in una nuova scheda' })
    expect(nuova.getAttribute('href')).toBe('https://example.org/bando.pdf')
    expect(nuova.hasAttribute('data-no-anteprima')).toBe(true)
    expect(
      screen.getByRole('link', { name: /^Scarica ?Bando esterno$/ }).getAttribute('href'),
    ).toBe('/anteprima-esterna?url=https%3A%2F%2Fexample.org%2Fbando.pdf&scarica=1')
  })

  it('Ctrl+clic lascia al browser il link (nuova scheda)', () => {
    render(<Pagina />)
    const link = screen.getByRole('link', { name: 'Prima foto' })
    act(() => {
      fireEvent.click(link, { ctrlKey: true })
    })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
