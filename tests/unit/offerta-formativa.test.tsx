import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { PianiCorso, ScuoleCorso } from '@/components'
import {
  chiaviMateria,
  livelliCorso,
  numeroTitolo,
  pianoAllineamento,
  titoloCorso,
  trovaDocente,
  type RigaOfferta,
} from '@/lib/offerta-formativa'
import righe from '@/seed/offerta-formativa/offerta-2026-2027.json'

import { axeViolations } from './axe'

afterEach(cleanup)

const riga = (r: Partial<RigaOfferta>): RigaOfferta => ({
  codice: 'ABAV05',
  denominazione: 'Pittura 1',
  materia: 'Pittura',
  numero: 1,
  cfa: null,
  ore: null,
  anno: 1,
  livello: 'triennio',
  ambito: 'caratterizzante',
  scuola: 'pittura',
  indirizzo: null,
  ordinamento: null,
  docenti: [['Rossi']],
  ...r,
})

const docenti = [
  { id: 1, nome: 'Mario', cognome: 'Rossi', attivo: true },
  { id: 2, nome: 'Anna', cognome: 'Bianchi', attivo: true },
  { id: 3, nome: 'Alba', cognome: 'Romano Pace', attivo: true },
  { id: 4, nome: 'Ugo', cognome: 'Verdi', attivo: true },
  { id: 5, nome: 'Chiara', cognome: 'D’Aleo', attivo: false },
]
const scuole = [
  { id: 10, slug: 'pittura' },
  { id: 11, slug: 'scultura' },
]

describe('Offerta formativa: regole', () => {
  it('riconosce la materia nei vecchi titoli del sito', () => {
    expect(chiaviMateria('Anatomia artistica 2 – Pittura')).toEqual(['anatomia artistica'])
    expect(chiaviMateria('Web design 1 - NTA [T1]')).toEqual(['web design'])
    expect(chiaviMateria('Computer graphic / Computer art')).toEqual([
      'computer art',
      'computer art',
    ])
    expect(chiaviMateria('Management dell’Arte')).toEqual(['management per l arte'])
    expect(numeroTitolo('Regia 2 – Cinema')).toBe(2)
    expect(numeroTitolo('Scenografia per il cinema e la TV [T3]')).toBeNull()
  })

  it('scrive i titoli come frase e legge il livello tra parentesi quadre', () => {
    expect(titoloCorso('Tecniche dell’incisione - Grafica d’arte')).toBe(
      'Tecniche dell’incisione – Grafica d’arte',
    )
    expect(titoloCorso('Cultura dei materiali di Moda')).toBe('Cultura dei materiali di moda')
    expect(titoloCorso('Scenografia cinema e tv')).toBe('Scenografia cinema e TV')
    const corso = {
      id: 1,
      titolo: 'Web design - NTA [B2]',
      docenti: [],
      livelli: ['triennio' as const],
    }
    expect(livelliCorso(corso)).toEqual(['biennio'])
  })

  it('trova i docenti dal cognome, anche composto o con apostrofo', () => {
    expect(trovaDocente('Pace', docenti)?.id).toBe(3)
    expect(trovaDocente("D'Aleo", docenti)?.id).toBe(5)
    expect(trovaDocente('Neri', docenti)).toBeNull()
  })

  it('aggiorna, crea, mette in bozza e cambia lo stato dei docenti', () => {
    const piano = pianoAllineamento(
      [
        // Docenti alternativi: un corso ciascuno; annualità come voci dello stesso corso
        riga({ docenti: [['Rossi'], ['Bianchi']] }),
        riga({ denominazione: 'Pittura 2', numero: 2, anno: 2, docenti: [['Rossi'], ['Bianchi']] }),
        riga({ scuola: 'scultura', livello: 'biennio', docenti: [['Rossi']] }),
        // Docente senza profilo e riga senza docente
        riga({ materia: 'Regia', denominazione: 'Regia', docenti: [['Neri']] }),
        riga({ materia: 'Estetica', denominazione: 'Estetica', docenti: [] }),
        riga({ materia: 'Cromatologia', denominazione: 'Cromatologia', docenti: [["D'Aleo"]] }),
      ],
      [
        {
          id: 100,
          titolo: 'Pittura [T - PIT]',
          docenti: [1],
          livelli: ['triennio'],
          _status: 'published',
        },
        { id: 101, titolo: 'Estetica', docenti: [2], livelli: ['biennio'], _status: 'published' },
        {
          id: 102,
          titolo: 'Litografia',
          docenti: [4],
          livelli: ['triennio'],
          _status: 'published',
        },
      ],
      docenti,
      scuole,
    )

    const rossi = piano.aggiorna.find((a) => a.id === 100)!
    expect(rossi.dati.titolo).toBe('Pittura')
    expect(rossi.dati.livelli).toEqual(['triennio', 'biennio'])
    expect(rossi.dati.scuole).toEqual([10, 11])
    expect(rossi.dati.settore).toBe('ABAV05')
    expect(rossi.dati.piani.map((v) => v.denominazione)).toEqual([
      'Pittura 1',
      'Pittura 2',
      'Pittura 1',
    ])

    // Estetica senza docente nell'Excel: resta alla docente della piattaforma, che è in offerta
    expect(piano.aggiorna.find((a) => a.id === 101)?.dati.docenti).toEqual([2])

    expect(piano.crea.map((c) => [c.titolo, c.docenti])).toEqual([
      ['Pittura', [2]],
      ['Cromatologia', [5]],
    ])
    expect(piano.bozza).toEqual([{ id: 102, titolo: 'Litografia' }])
    expect(piano.docentiInattivi.map((d) => d.id)).toEqual([3, 4])
    expect(piano.docentiRiattivati.map((d) => d.id)).toEqual([5])
    expect(piano.nomiNonTrovati).toEqual(['Neri'])
    expect(piano.senzaDocente.map((r) => r.materia)).toEqual(['Regia'])
  })

  it('il file dell’offerta 2026/2027 è completo e ripulito', () => {
    const r = righe as RigaOfferta[]
    expect(r).toHaveLength(529)
    expect(r.every((x) => x.livello && x.scuola && x.denominazione)).toBe(true)
    expect(r.some((x) => x.codice?.includes(' '))).toBe(false)
  })
})

describe('Offerta formativa: componenti', () => {
  it('ScuoleCorso: icone con il nome, “Tutte le scuole”, nessuna violazione axe', async () => {
    const { container, rerender } = render(
      <ScuoleCorso
        scuole={[
          { id: 1, nome: 'Pittura', slug: 'pittura' },
          { id: 2, nome: 'Scultura', slug: 'scultura' },
        ]}
        totale={10}
      />,
    )
    expect(screen.getAllByRole('listitem').map((li) => li.getAttribute('title'))).toEqual([
      'Pittura',
      'Scultura',
    ])
    expect(await axeViolations(container)).toEqual([])
    // Ogni icona ha il suo nome; PAI e NTA come sigle, nome intero per i lettori di schermo
    rerender(
      <ScuoleCorso
        scuole={[
          {
            id: 1,
            nome: 'Progettazione Artistica per l’Impresa',
            slug: 'progettazione-artistica-per-limpresa',
          },
          { id: 2, nome: 'Nuove Tecnologie dell’Arte', slug: 'nuove-tecnologie-dellarte' },
          { id: 3, nome: 'Pittura', slug: 'pittura' },
          { id: 4, nome: 'Scultura', slug: 'scultura' },
        ]}
        totale={10}
      />,
    )
    expect(screen.getAllByRole('listitem').map((li) => li.textContent?.trim())).toEqual([
      'PAIProgettazione Artistica per l’Impresa',
      'NTANuove Tecnologie dell’Arte',
      'Pittura',
      'Scultura',
    ])
    expect(screen.getAllByText('PAI')[0].getAttribute('aria-hidden')).toBe('true')
    expect(await axeViolations(container)).toEqual([])
    // Da telefono, con più scuole, l'elenco con i nomi sta in una tendina chiusa
    const tendina = screen.getByRole('button', { name: '4 scuole' })
    expect(tendina.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(tendina)
    expect(tendina.getAttribute('aria-expanded')).toBe('true')
    expect(await axeViolations(container)).toEqual([])
    rerender(<ScuoleCorso scuole={[{ id: 1, nome: 'Pittura', slug: 'pittura' }]} totale={1} />)
    expect(container.textContent).toBe('Tutte le scuole')
  })

  it('PianiCorso: tabella dei piani senza violazioni axe', async () => {
    const { container } = render(
      <section aria-labelledby="piani">
        <h2 id="piani">Nei piani di studio</h2>
        <PianiCorso
          titoloId="piani"
          titoloCorso="Pittura"
          voci={[
            {
              scuola: { nome: 'Decorazione', slug: 'decorazione' },
              livello: 'biennio',
              indirizzo: 'Arte pubblica',
              denominazione: 'Pittura 1',
              anno: '1',
              ambito: 'base-caratterizzante',
              cfa: 6,
            },
          ]}
        />
      </section>,
    )
    expect(screen.getByRole('rowheader').textContent?.trim()).toBe('DecorazioneArte pubblica')
    expect(screen.getByText('Base e caratterizzante')).toBeTruthy()
    expect(screen.getByText('Laurea magistrale')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })
})
