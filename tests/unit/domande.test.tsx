import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Fisarmonica } from '@/components'
import { RispostaPronta } from '@/components/RispostaPronta/RispostaPronta'
import {
  aggiungiAlVocabolario,
  cercaNellIndice,
  correggi,
  distanza,
  estratto,
  preparaVoce,
  type Vocabolario,
} from '@/lib/ricerca-indice'
import { paroleUtili } from '@/lib/ricerca-testo'
import type { Domanda } from '@/payload-types'
import { conDomande } from '@/seed/domande'

import { axeViolations } from './axe'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

const voci = [
  {
    titolo: 'Cosa succede se pago in ritardo?',
    chiavi: 'mora, interessi',
    testo: 'Si paga la mora.',
  },
  { titolo: 'Come si pagano le tasse?', chiavi: 'bollettino', testo: 'Con PagoPA.' },
  { titolo: 'Come ritiro il libretto?', testo: 'Prenota il ritiro e porta una fototessera.' },
  { titolo: 'Tecnica costante', testo: 'Corso di morale.' },
].map((v) => preparaVoce({ ...v, href: '/x' }))

const titoli = (q: string) => cercaNellIndice(voci, q).map((t) => t.voce.titolo)

describe('ricerca nei testi interi', () => {
  it('toglie le parole vuote, ma non se restano solo quelle', () => {
    expect(paroleUtili('Quando scadono le tasse?')).toEqual(['scadono', 'tasse'])
    expect(paroleUtili('come dove')).toEqual(['come', 'dove'])
  })

  it('usa i sinonimi e preferisce il titolo che parla solo di quello', () => {
    expect(titoli('come pago la retta')[0]).toBe('Come si pagano le tasse?')
    expect(titoli('tassa')[0]).toBe('Come si pagano le tasse?')
    expect(titoli('mora')[0]).toBe('Cosa succede se pago in ritardo?')
  })

  it('i sinonimi corti valgono solo come parola intera', () => {
    expect(titoli('che prezzo ha')).not.toContain('Tecnica costante')
  })

  it('una parola di troppo non svuota i risultati, una sola su due sì', () => {
    expect(titoli('ritiro libretto smeraldo')).toEqual(['Come ritiro il libretto?'])
    expect(titoli('libretto smeraldo')).toEqual([])
  })

  it('l’estratto mostra il punto del testo in cui c’è la parola', () => {
    const testo = `${'Parole di introduzione. '.repeat(10)}Porta una fototessera recente.`
    expect(estratto(testo, 'fototessera')).toMatch(/^….*fototessera/)
    expect(estratto(testo, 'zebra')).toBeUndefined()
  })

  it('corregge solo le parole che il sito non conosce', () => {
    const v: Vocabolario = new Map()
    aggiungiAlVocabolario(v, 'Segreteria didattica, Università, segreteria')
    expect(distanza('segretreia', 'segreteria')).toBe(1)
    expect(correggi('orari segretria', v)).toBe('orari segreteria')
    expect(correggi('universita', v)).toBe('università')
    expect(correggi('segreteria', v)).toBeNull()
    expect(correggi('xqzwvk', v)).toBeNull()
  })
})

describe('pagina Domande frequenti', () => {
  const elenco = [
    { id: 'tasse', titolo: 'Quando scadono le tasse?', contenuto: <p>A novembre.</p> },
    { id: 'libretto', titolo: 'Come ritiro il libretto?', contenuto: <p>Su prenotazione.</p> },
  ]
  const aperta = (name: string) =>
    screen.getByRole('button', { name }).getAttribute('aria-expanded') === 'true'

  it('chi arriva da un link trova la domanda già aperta', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    window.location.hash = '#libretto'
    const { container } = render(<Fisarmonica voci={elenco} ancore />)
    expect(aperta('Come ritiro il libretto?')).toBe(true)
    expect(aperta('Quando scadono le tasse?')).toBe(false)
    act(() => {
      window.location.hash = '#tasse'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(aperta('Quando scadono le tasse?')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Come ritiro il libretto?' }))
    expect(aperta('Come ritiro il libretto?')).toBe(false)
    expect(await axeViolations(container)).toEqual([])
  })

  it('un indirizzo strano non rompe la pagina', () => {
    window.location.hash = '#%'
    render(<Fisarmonica voci={elenco} ancore />)
    expect(aperta('Quando scadono le tasse?')).toBe(false)
  })

  it('RispostaPronta è accessibile e porta alla domanda', async () => {
    const risposta = {
      root: {
        type: 'root',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', version: 1, text: 'A novembre.', format: 0 }],
          },
        ],
      },
    } as unknown as Domanda['risposta']
    const { container } = render(
      <RispostaPronta
        domanda="Quando scadono le tasse?"
        href="/domande-frequenti#tasse"
        risposta={risposta}
      />,
    )
    expect(screen.getByRole('region', { name: 'Quando scadono le tasse?' })).toBeTruthy()
    expect(screen.getByText('A novembre.')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Quando scadono le tasse?' }).getAttribute('href'),
    ).toBe('/domande-frequenti#tasse')
    expect(await axeViolations(container)).toEqual([])
  })

  it('la voce di menu va prima di Assistenza, una volta sola', () => {
    const base = [
      { etichetta: 'Contatti', tipo: 'percorso' as const, url: '/contatti' },
      { etichetta: 'Assistenza', tipo: 'percorso' as const, url: '/assistenza' },
    ]
    const nuove = conDomande(base)
    expect(nuove?.map((v) => v.etichetta)).toEqual(['Contatti', 'Domande frequenti', 'Assistenza'])
    expect(conDomande(nuove)).toBeNull()
    expect(conDomande([])).toBeNull()
  })
})
