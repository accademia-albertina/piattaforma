import { describe, expect, it } from 'vitest'

import { nomiRelatori, senzaTitolo } from '@/lib/nomi-relatori'

const docente = (nome: string, cognome: string) => ({
  nome,
  cognome,
  nomeCompleto: `${nome} ${cognome}`,
})
const DOCENTI = [
  docente('Aldo', 'Azzari'),
  docente('Gaetano', 'Centrone'),
  docente('Gerardo', 'De Pasquale'),
  docente('Chiara', 'D’Aleo'),
  docente('Mauro Afro', 'Borella'),
  docente('Gabriele', 'Romeo'),
  docente('Romeo', 'Traversa'),
  docente('Marco', 'Omonimo'),
  docente('Lucia', 'Omonimo'),
]

describe('Relatori delle tesi', () => {
  it.each([
    'Prof Azzari',
    'prof. azzari',
    'Prof.Azzari',
    'Prof. ALDO AZZARI',
    'Professor Aldo Azzari',
    'Prof. Dott. Azzari',
    'Azzari Aldo',
    'Aldo Tullio Azzari',
  ])('«%s» diventa «Aldo Azzari»', (scritto) => {
    expect(nomiRelatori(scritto, DOCENTI)).toBe('Aldo Azzari')
  })

  it.each([
    ['Gateano Centrone', 'Gaetano Centrone'],
    ['prof. de pasquale', 'Gerardo De Pasquale'],
    ["Prof.ssa Chiara D'Aleo", 'Chiara D’Aleo'],
    ['Mauro Borella', 'Mauro Afro Borella'],
    ['TRAVERSA ROMEO', 'Romeo Traversa'],
    ['Maria de stefano', 'Marilena De Stefano'],
    ['Prof.ssa Elena Roberto', 'Elena Ribero'],
    ['Azzari, Prof. Centrone', 'Aldo Azzari, Gaetano Centrone'],
  ])('«%s» → «%s»', (scritto, atteso) => {
    expect(nomiRelatori(scritto, DOCENTI)).toBe(atteso)
  })

  it('nel dubbio toglie solo il titolo', () => {
    // Omonimi, stesso cognome con un altro nome, relatori esterni
    expect(nomiRelatori('Prof. Omonimo', DOCENTI)).toBe('Omonimo')
    expect(nomiRelatori('Prof. Piero Azzari', DOCENTI)).toBe('Piero Azzari')
    expect(nomiRelatori('Dott.ssa ESTERNA PROVA', DOCENTI)).toBe('Esterna Prova')
  })

  it('non scambia per un titolo l’inizio di un nome', () => {
    for (const n of ['Profumo Anna', 'Drago Luca', 'Dottori Pia', 'Ing Chen', 'Prof'])
      expect(senzaTitolo(n)).toBe(n)
  })
})
