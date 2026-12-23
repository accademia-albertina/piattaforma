import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import AccountStudenti from '@/components/admin/AccountStudenti'
import { cancellabileDal, scadenzaAccesso, type ElencoAccount } from '@/lib/account-studenti'

import { axeViolations } from './axe'

const ELENCO: ElencoAccount = {
  scadenzaAttiva: false,
  cancellazioneAttiva: true,
  daCancellare: [
    {
      id: 7,
      email: '12345t@albertina.academy',
      nome: 'Nome Prova',
      tesi: 'Il segno',
      consegnataIl: '2026-07-10T09:00:00.000Z',
      iscrizioni: 4,
    },
  ],
  scaduti: [
    { id: 8, email: '12346b@albertina.academy', nome: '', scadenza: '2026-11-01T00:00:00.000Z' },
  ],
  senzaProfilo: 2,
}

const rispondi = (elenco: ElencoAccount) => {
  const f = vi.fn(async (url: string, init?: RequestInit) =>
    Response.json(url.endsWith('/cancella') ? { cancellati: 1, saltati: 0 } : elenco, {
      status: init?.method === 'POST' || !init?.method ? 200 : 405,
    }),
  )
  vi.stubGlobal('fetch', f)
  return f
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Regole di durata degli account', () => {
  const studente = (email: string) => ({ email, roles: ['studente'] })

  it('scade il 1° aprile dopo la sessione invernale del quarto o terzo anno accademico', () => {
    expect(scadenzaAccesso(studente('1t@albertina.academy'), '2025/2026')?.toISOString()).toBe(
      '2030-04-01T00:00:00.000Z',
    )
    expect(scadenzaAccesso(studente('1b@albertina.academy'), '2025/2026')?.toISOString()).toBe(
      '2029-04-01T00:00:00.000Z',
    )
    expect(scadenzaAccesso(studente('1t@albertina.academy'))).toBeNull()
  })

  it('la proroga vale per tutto il giorno indicato', () => {
    const u = { ...studente('1t@albertina.academy'), accessoFinoAl: '2030-05-05T12:00:00.000Z' }
    expect(scadenzaAccesso(u, '2020/2021')?.toISOString()).toBe('2030-05-05T23:59:59.999Z')
  })

  it('si cancella da 3 mesi dopo la consegna', () => {
    expect(cancellabileDal('2026-07-10T09:00:00.000Z').toISOString()).toBe(
      '2026-10-10T09:00:00.000Z',
    )
  })
})

describe('Elenco degli account nel pannello', () => {
  it('cancella solo dopo la scelta e la conferma', async () => {
    const f = rispondi(ELENCO)
    const { container } = render(<AccountStudenti />)
    fireEvent.click(await screen.findByRole('checkbox', { name: /Nome Prova/ }))
    fireEvent.click(screen.getByRole('button', { name: /Cancella i selezionati/ }))
    expect(f).toHaveBeenCalledTimes(1)
    expect(await axeViolations(container)).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: 'Sì, cancella' }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('1 account'))
    expect(f.mock.calls[1][0]).toBe('/api/account-studenti/cancella')
    expect(f.mock.calls[1][1]?.body).toBe('{"ids":[7]}')
  })

  it('con la cancellazione spenta l’elenco si legge soltanto', async () => {
    rispondi({ ...ELENCO, cancellazioneAttiva: false })
    const { container } = render(<AccountStudenti />)
    const casella = (await screen.findByRole('checkbox')) as HTMLInputElement
    expect(casella.disabled).toBe(true)
    expect(screen.queryByRole('button', { name: /Cancella i selezionati/ })).toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })
})
