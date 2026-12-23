import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Testo } from '@/components/Testo/Testo'
import { linkEsterno } from '@/utilities/linkEsterno'

import { axeViolations } from './axe'

afterEach(cleanup)

const testo = (t: string) => ({ type: 'text', text: t, format: 0, version: 1 })
const pagina = (...children: unknown[]) => ({
  root: { type: 'root', version: 1, children: [{ type: 'paragraph', version: 1, children }] },
})

describe('Link ad altri siti (roadmap, voce 19)', () => {
  it('riconosce gli altri siti e lascia stare quelli del sito', () => {
    expect(linkEsterno('https://www.mur.gov.it/it')).toBe(true)
    expect(linkEsterno('//www.edisu.piemonte.it')).toBe(true)
    expect(linkEsterno('/didattica/corsi')).toBe(false)
    expect(linkEsterno('https://albertina.academy/avvisi')).toBe(false)
    expect(linkEsterno('https://www.albertina-academy.it/studente/')).toBe(false)
    expect(linkEsterno('mailto:protocollo@albertina.academy')).toBe(false)
    expect(linkEsterno('tel:+39011889020')).toBe(false)
    expect(linkEsterno(null)).toBe(false)
  })

  it('nel testo un link esterno apre una nuova scheda anche senza la spunta', async () => {
    const { container } = render(
      <Testo
        data={pagina(
          {
            type: 'link',
            version: 3,
            fields: { linkType: 'custom', url: 'https://www.edisu.piemonte.it', newTab: false },
            children: [testo('EDISU Piemonte')],
          },
          testo(' e '),
          {
            type: 'link',
            version: 3,
            fields: { linkType: 'custom', url: '/studente/tasse', newTab: false },
            children: [testo('Tasse')],
          },
        )}
      />,
    )
    const edisu = screen.getByRole('link', {
      name: /^EDISU Piemonte ?\(si apre in una nuova scheda\)$/,
    })
    expect(edisu.getAttribute('target')).toBe('_blank')
    expect(edisu.getAttribute('rel')).toBe('noopener noreferrer')
    const tasse = screen.getByRole('link', { name: 'Tasse' })
    expect(tasse.getAttribute('target')).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })

  it('anche gli indirizzi scritti come testo diventano link in nuova scheda', () => {
    render(<Testo data={pagina(testo('Informazioni su www.esempio.it e su /avvisi.'))} />)
    const link = screen.getByRole('link', { name: /www\.esempio\.it/ })
    expect(link.getAttribute('href')).toBe('https://www.esempio.it')
    expect(link.getAttribute('target')).toBe('_blank')
  })
})
