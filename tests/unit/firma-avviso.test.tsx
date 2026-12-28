import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AvvisoCard } from '@/components'
import { firmaAvviso, firmaUfficio } from '@/lib/firma-avviso'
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

  it('ogni ruolo firma con il proprio ufficio, l’admin con nessuno', () => {
    expect(firmaUfficio({ roles: ['segreteria'] })).toBe('segreteria')
    expect(firmaUfficio({ roles: ['amministrativo'] })).toBe('uffici')
    expect(firmaUfficio({ roles: ['admin'] })).toBeNull()
  })

  it('riconosce gli autori di WordPress', () => {
    expect(firmaDaWp(108)?.email).toBe('gerardo.depasquale@albertina.academy')
    expect(firmaDaWp(136)).toEqual({ firma: 'segreteria' })
    expect(firmaDaWp(137)).toEqual({ firma: 'segreteria' })
    expect(firmaDaWp(999999)).toBeNull()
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
