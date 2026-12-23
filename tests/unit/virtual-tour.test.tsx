import { existsSync, readFileSync } from 'node:fs'

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import { VirtualTour } from '@/components'
import { AMBIENTI } from '@/components/VirtualTour/ambienti'
import { bandiere, frontone, ingresso } from '@/components/VirtualTour/facciata'
import { vuoti } from '@/components/VirtualTour/pezzi'
import { hrefTour, PERCORSI, percorsoAggiornato, URL_TOUR } from '@/lib/percorsi'
import { conVirtualTour } from '@/seed/link-pagine'
import { aggiornaLink } from '@/seed/permalink'

import { axeViolations } from './axe'

afterEach(cleanup)

const foto = { src: '/scalone.webp', width: 1600, height: 900 }

type Ring = number[]
const modello = JSON.parse(readFileSync('public/virtual-tour/modello.json', 'utf8')) as {
  ambienti: Record<string, { piano: number; p: Ring[][] }>
}

// In jsdom non c'è WebGL: si prova il percorso alternativo, con la foto e l'elenco
describe('Virtual tour incorporato', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = () => {}
  })

  it('carica il tour solo scegliendo un ambiente, già nel punto giusto, senza violazioni axe', async () => {
    const { container } = render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    expect(container.querySelector('iframe')).toBeNull()
    expect(await axeViolations(container)).toEqual([])

    fireEvent.click(await screen.findByRole('button', { name: /^Aula A01/ }))
    const tour = await screen.findByTitle(/Virtual tour.*Aula A01/)
    expect(tour.getAttribute('src')).toBe(`${URL_TOUR}#media-name=A01_(3)`)
    // Il focus si sposta in un effetto, subito dopo che l'iframe è comparso
    await waitFor(() => expect(document.activeElement).toBe(tour))

    fireEvent.click(screen.getByRole('button', { name: /^Torna/ }))
    expect(container.querySelector('iframe')).toBeNull()
  })

  it('dal tour, scegliere un piano riporta al modello su quel piano', async () => {
    const { container } = render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Cortile/ }))
    await screen.findByTitle(/Virtual tour.*Cortile/)
    fireEvent.click(screen.getByRole('radio', { name: 'Secondo piano' }))
    expect(container.querySelector('iframe')).toBeNull()
    expect(screen.getByRole('button', { name: /^Scalone/ })).toBeTruthy()
  })

  it('il tour non può portare fuori dal sito né, senza schermo intero, aprire finestre', async () => {
    render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    fireEvent.click(await screen.findByRole('button', { name: /^Cortile/ }))
    const permessi = (await screen.findByTitle(/Virtual tour.*Cortile/)).getAttribute('sandbox')
    expect(permessi).toContain('allow-scripts')
    expect(permessi).not.toMatch(/top-navigation|popups/)

    // Il nostro schermo intero funziona anche dove il browser non lo offre
    fireEvent.click(screen.getByRole('button', { name: 'Schermo intero' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(await screen.findByRole('button', { name: 'Schermo intero' })).toBeTruthy()
  })

  it('scegliendo un piano l’elenco mostra solo i suoi ambienti', async () => {
    render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    fireEvent.click(await screen.findByRole('radio', { name: 'Terzo piano' }))
    expect(screen.getByRole('button', { name: /^Aula A31/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Aula A01/ })).toBeNull()
  })

  it('ha un link dichiarato per aprirlo a tutta pagina', () => {
    render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    const link = screen.getByRole('link', { name: /tutta pagina.*nuova scheda/ })
    expect(link.getAttribute('href')).toBe(URL_TOUR)
  })

  it('ogni ambiente ha la sua forma nel modello, allo stesso piano, e la miniatura se si visita', () => {
    for (const a of AMBIENTI) {
      expect(modello.ambienti[a.id]?.piano, a.id).toBe(a.piano)
      if (a.foto) expect(existsSync(`public/virtual-tour/foto/${a.id}.webp`), a.id).toBe(true)
    }
  })
})

describe('Link al virtual tour', () => {
  it('la home porta alla pagina del sito, ma rispetta un indirizzo diverso', () => {
    expect(hrefTour(URL_TOUR)).toBe(PERCORSI.virtualTour)
    expect(hrefTour('https://esempio.it/tour')).toBe('https://esempio.it/tour')
  })

  it('i link salvati al tour diventano interni; quelli a un punto preciso restano', () => {
    const voce = {
      etichetta: 'Virtual tour',
      tipo: 'esterno',
      url: 'https://tour.albertina-academy.it',
    }
    expect(aggiornaLink([voce])).toEqual({
      valore: [{ etichetta: 'Virtual tour', tipo: 'percorso', url: PERCORSI.virtualTour }],
      cambiati: 1,
    })
    expect(percorsoAggiornato(`${URL_TOUR}#media-name=A01_(1)`)).toBeNull()
  })

  it('entra nel menu Accademia dopo Storia e sedi, una volta sola', () => {
    const colonne = [
      {
        gruppi: [
          {
            titolo: 'Accademia',
            voci: [
              {
                etichetta: 'Storia e sedi',
                tipo: 'percorso' as const,
                url: '/accademia/storia-e-sedi',
              },
              { etichetta: 'Biblioteca', tipo: 'percorso' as const, url: '/accademia/biblioteca' },
            ],
          },
        ],
      },
    ]
    const nuove = conVirtualTour(colonne)
    expect(nuove?.[0].gruppi?.[0].voci?.map((v) => v.etichetta)).toEqual([
      'Storia e sedi',
      'Virtual tour',
      'Biblioteca',
    ])
    expect(conVirtualTour(nuove)).toBeNull()
  })
})

describe('Facciata del modello 3D', () => {
  it('ha geometrie valide e resta leggera per i telefoni', () => {
    const P = vuoti()
    ingresso(P, 0, 0)
    bandiere(P, 0, 0)
    frontone(P, -17, 17, 0, 17)
    let triangoli = 0
    for (const g of Object.values(P).flat()) {
      const { position } = g.attributes
      expect(Array.from(position.array).every(Number.isFinite)).toBe(true)
      triangoli += (g.index ?? position).count / 3
    }
    expect(triangoli).toBeGreaterThan(5000)
    expect(triangoli).toBeLessThan(30000)
  })
})
