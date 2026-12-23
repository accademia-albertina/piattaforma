import { describe, expect, it } from 'vitest'

import { stessoTesto, wpautop } from '@/lib/programmi-wp'
import { modificheProgramma, programmiWp, type ProgrammaWp } from '@/seed/programmi-wp'

const lex = (...paragrafi: string[]) =>
  ({
    root: {
      type: 'root',
      children: paragrafi.map((text) => ({ type: 'paragraph', children: [{ type: 'text', text }] })),
    },
  }) as never

describe('wpautop', () => {
  it('le righe vuote separano i paragrafi, anche prima di un tag', () => {
    // Caso reale: testo semplice seguito da paragrafi già in HTML (la vecchia importazione si
    // fermava al primo paragrafo)
    expect(wpautop('Primo paragrafo.\n<p>Secondo.</p>\n\nTerzo')).toBe(
      '<p>Primo paragrafo.</p>\n<p>Secondo.</p>\n<p>Terzo</p>',
    )
  })

  it('un a capo semplice diventa <br />, gli elenchi restano', () => {
    expect(wpautop('Riga 1\nRiga 2\n<ul>\n<li>uno</li>\n<li>due</li>\n</ul>')).toBe(
      '<p>Riga 1<br />\nRiga 2</p>\n<ul>\n<li>uno</li>\n<li>due</li>\n</ul>',
    )
  })

  it('testo vuoto resta vuoto', () => {
    expect(wpautop('  \n ')).toBe('')
  })
})

describe('modificheProgramma', () => {
  const wp: ProgrammaWp = {
    corso: 1,
    wpId: 10,
    docente: 'mario.rossi@albertina.academy',
    wpModificato: '2026-10-01 10:00:00',
    descrizione: lex('Inizio.', 'Seguito completo.'),
    bibliografia: lex('Libro'),
    altreInformazioni: null,
    esoneri: true,
    revisioni: false,
  }
  const originale = {
    descrizione: lex('Inizio.'),
    bibliografia: lex('Libro'),
    altre: null,
    esoneri: false,
    revisioni: false,
  }

  it('completa i programmi rimasti come nella prima importazione', () => {
    const corso = { ...originale, altreInformazioni: null }
    expect(modificheProgramma(corso, wp, originale)).toEqual({
      descrizione: wp.descrizione,
      esoneri: true,
    })
  })

  it('non tocca ciò che un docente ha cambiato nel pannello', () => {
    const corso = {
      descrizione: lex('Programma riscritto dal docente'),
      bibliografia: lex('Libro'),
      altreInformazioni: null,
      esoneri: false,
      revisioni: true,
    }
    expect(modificheProgramma(corso, wp, originale)).toEqual({ esoneri: true })
  })

  it('una volta allineato non cambia più niente', () => {
    const corso = { ...wp }
    expect(modificheProgramma(corso, wp, originale)).toEqual({})
  })
})

describe('programmi-wp.json.gz', () => {
  it('un programma per corso, con il docente del WP', () => {
    const programmi = programmiWp()
    expect(programmi.length).toBeGreaterThan(250)
    expect(new Set(programmi.map((p) => p.corso)).size).toBe(programmi.length)
    expect(programmi.every((p) => p.docente.endsWith('@albertina.academy'))).toBe(true)
  })

  it('stessoTesto ignora spazi e formattazione', () => {
    expect(stessoTesto(lex('Uno', 'due'), lex('Uno due'))).toBe(true)
    expect(stessoTesto(lex('Uno'), null)).toBe(false)
  })
})
