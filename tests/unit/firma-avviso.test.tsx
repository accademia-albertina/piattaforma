import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AvvisoCard } from '@/components'
import { firmaAvviso, firmaPerRuolo } from '@/lib/firma-avviso'
import { firmaDaWp } from '@/seed/firme-wp'

import { axeViolations } from './axe'

describe('Firma degli avvisi', () => {
  it('docente con titolo e link, ufficio con il nome, niente se manca', () => {
    const d = { nomeCompleto: 'Ada Rossi', slug: 'ada-rossi' }
    const firma = (firmaDocente: object | null) =>
      firmaAvviso({ firma: 'docente', firmaDocente: firmaDocente as never })
    expect(firma({ ...d, titolo: 'profssa' })).toEqual({
      nome: 'Prof.ssa Ada Rossi',
      href: '/didattica/docenti/ada-rossi',
      persona: true,
    })
    expect(firma({ ...d, titolo: null })?.nome).toBe('Ada Rossi')
    expect(firma(null)).toBeNull()
    expect(firmaAvviso({ firma: 'erasmus' })?.nome).toBe('Ufficio Erasmus')
    expect(firmaAvviso({ firma: null })).toBeNull()
  })

  it('ogni ruolo parte dal proprio ufficio, l’admin sceglie', () => {
    expect(firmaPerRuolo({ roles: ['segreteria'] })).toBe('segreteria')
    expect(firmaPerRuolo({ roles: ['amministrativo'] })).toBe('uffici')
    expect(firmaPerRuolo({ roles: ['admin'] })).toBeNull()
  })

  it('riconosce gli autori di WordPress', () => {
    expect(firmaDaWp(108, 'Lezione rinviata')?.email).toBe('gerardo.depasquale@albertina.academy')
    expect(firmaDaWp(136, 'Terza rata')).toEqual({ firma: 'segreteria' })
    expect(firmaDaWp(137, 'Bandi Erasmus')).toEqual({ firma: 'erasmus' })
    expect(firmaDaWp(999999, 'x')).toBeNull()
  })

  it('la scheda mostra la firma ed è accessibile', async () => {
    const { container } = render(
      <AvvisoCard
        titolo="Lezione rinviata"
        href="/avvisi/x"
        data="2026-12-21T10:00:00.000Z"
        categorie={[]}
        firma="Prof. Ugo Bianchi"
      />,
    )
    expect(screen.getByText('Prof. Ugo Bianchi')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })
})
