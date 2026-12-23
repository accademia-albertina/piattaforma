import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { VirtualTour } from '@/components'
import { hrefTour, PERCORSI, percorsoAggiornato, URL_TOUR } from '@/lib/percorsi'
import { conVirtualTour } from '@/seed/link-pagine'
import { aggiornaLink } from '@/seed/permalink'

import { axeViolations } from './axe'

afterEach(cleanup)

const foto = { src: '/scalone.webp', width: 1600, height: 900 }

describe('Virtual tour incorporato', () => {
  it('si carica solo al clic, poi passa il focus al tour, senza violazioni axe', async () => {
    const { container } = render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    expect(container.querySelector('iframe')).toBeNull()
    expect(await axeViolations(container)).toEqual([])

    fireEvent.click(screen.getByRole('button', { name: 'Entra nel tour' }))
    const tour = screen.getByTitle('Virtual tour dell’Accademia Albertina')
    expect(tour.getAttribute('src')).toBe(URL_TOUR)
    expect(document.activeElement).toBe(tour)
  })

  it('ha un link dichiarato per aprirlo a tutta pagina', () => {
    render(<VirtualTour src={URL_TOUR} immagine={foto} />)
    const link = screen.getByRole('link', { name: /tutta pagina.*nuova scheda/ })
    expect(link.getAttribute('href')).toBe(URL_TOUR)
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
