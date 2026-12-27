import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { CATEGORIE_AVVISI } from '@/access/avvisi'
import { ruoliDellaCategoria, TabellaCategorie } from '@/components/admin/TabellaCategorie'

import { axeViolations } from './axe'

afterEach(cleanup)

describe('Guida: categorie di avvisi per ruolo (roadmap, voce 31)', () => {
  it('una riga per categoria, con chi la pubblica, senza violazioni axe', async () => {
    const { container } = render(<TabellaCategorie evidenzia={['tasse']} />)
    const tabella = screen.getByRole('table', { name: /Categorie degli avvisi/ })
    // intestazione + una riga per categoria
    expect(within(tabella).getAllByRole('row')).toHaveLength(CATEGORIE_AVVISI.length + 1)
    const tasse = screen.getByRole('rowheader', { name: /Tasse/ }).closest('tr')!
    expect(tasse.textContent).toMatch(/Segreteria didattica/)
    expect(tasse.textContent).toMatch(/Ufficio amministrativo/)
    expect(tasse.textContent).toMatch(/la usi anche tu/)
    expect(await axeViolations(container)).toEqual([])
  })

  it('segue i permessi veri: Ammissioni ai coordinatori, tutto all’amministratore', () => {
    expect(ruoliDellaCategoria('ammissioni')).toContain('Coordinatori di scuola (solo la propria)')
    expect(ruoliDellaCategoria('bandi-e-concorsi')).toEqual([
      'Ufficio amministrativo',
      'Ufficio Erasmus',
      'Consulta degli Studenti',
      'Amministratore',
    ])
    for (const c of CATEGORIE_AVVISI) expect(ruoliDellaCategoria(c)).toContain('Amministratore')
  })
})
