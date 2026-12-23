import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { IndicePagina } from '@/components'
import { titoliPagina } from '@/lib/indice-pagina'

import { axeViolations } from './axe'

afterEach(cleanup)

const testo = (...nodi: [string, string][]) => ({
  blockType: 'testo',
  id: 't1',
  testo: {
    root: {
      type: 'root',
      children: nodi.map(([tag, text]) => ({
        type: tag === 'p' ? 'paragraph' : 'heading',
        tag,
        children: [{ type: 'text', text }],
      })),
    },
  },
})

describe('Indice "In questa pagina"', () => {
  it('raccoglie i titoli di testi e blocchi, non i paragrafi né i titoli minori', () => {
    const titoli = titoliPagina([
      testo(['h2', 'Come partecipare'], ['p', 'Un paragrafo'], ['h3', 'Dettaglio']),
      { blockType: 'fisarmonica', id: 'f1', titolo: 'Domande frequenti', voci: [] },
    ] as unknown as Parameters<typeof titoliPagina>[0])
    expect(titoli).toEqual([
      { id: 'come-partecipare', testo: 'Come partecipare' },
      { id: 'bf1-titolo', testo: 'Domande frequenti' },
    ])
  })

  it('porta ai titoli con link veri, senza violazioni axe', async () => {
    const { container } = render(
      <IndicePagina
        titoli={[
          { id: 'programma', testo: 'Programma' },
          { id: 'dove', testo: 'Dove siamo' },
        ]}
      />,
    )
    const link = screen.getAllByRole('link', { name: 'Dove siamo' })
    expect(link[0].getAttribute('href')).toBe('#dove')
    expect(await axeViolations(container)).toEqual([])
  })
})
