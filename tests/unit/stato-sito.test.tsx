import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BarraDisponibilita } from '@/components'
import {
  calcolaStatoSito,
  descriviCausa,
  durataLeggibile,
  mezzanotteRoma,
  percentuale,
  type IncidenteGrezzo,
  type MonitorGrezzo,
} from '@/lib/stato-sito'

import { axeViolations } from './axe'

const ADESSO = Date.parse('2026-12-22T14:00:00+01:00')
const sito: MonitorGrezzo = { id: 1, nome: 'Sito', stato: 'UP', creatoIl: '2026-01-01T00:00:00Z' }
const fermo = (o: Partial<IncidenteGrezzo>): IncidenteGrezzo => ({
  id: 'x',
  monitorId: 1,
  tipo: 'Downtime',
  causa: 444444,
  inizio: '2026-12-21T10:00:00+01:00',
  fine: '2026-12-21T10:30:00+01:00',
  ...o,
})

describe('Stato del sito: calcoli', () => {
  it('la mezzanotte segue il fuso di Roma, anche col cambio d’ora', () => {
    expect(new Date(mezzanotteRoma(ADESSO)).toISOString()).toBe('2026-12-21T23:00:00.000Z')
    expect(new Date(mezzanotteRoma(Date.parse('2026-07-10T01:30:00+02:00'))).toISOString()).toBe(
      '2026-07-09T22:00:00.000Z',
    )
    // 29 marzo 2026: l'ora legale inizia alle 2 di notte.
    expect(new Date(mezzanotteRoma(Date.parse('2026-03-29T12:00:00+02:00'))).toISOString()).toBe(
      '2026-03-28T23:00:00.000Z',
    )
  })

  it('senza disservizi: 100% e 90 tacche verdi', () => {
    const stato = calcolaStatoSito([sito], [], ADESSO)
    expect(stato.riepilogo).toBe('operativo')
    const [s] = stato.servizi
    expect(s.giorni).toHaveLength(90)
    expect(s.disponibilita90g).toBe(100)
    expect(s.giorni.every((g) => g.disservizioMinuti === 0)).toBe(true)
    expect(s.giorni.at(-1)!.data).toBe('2026-12-21T23:00:00.000Z')
  })

  it('un fermo di 30 minuti finisce nel giorno giusto e nelle percentuali', () => {
    const stato = calcolaStatoSito([sito], [fermo({})], ADESSO)
    const [s] = stato.servizi
    expect(s.giorni.at(-2)!.disservizioMinuti).toBe(30)
    expect(s.giorni.at(-2)!.disponibilita).toBeCloseTo(100 - (30 / 1440) * 100)
    expect(s.disponibilita24h).toBe(100)
    expect(s.disponibilita30g).toBeCloseTo(100 - (30 / (30 * 1440)) * 100)
    expect(stato.disservizi).toEqual([
      expect.objectContaining({ servizio: 'Sito', durataMinuti: 30, descrizione: 'Il server non ha risposto' }),
    ])
  })

  it('fermi sovrapposti non si contano due volte; i rallentamenti non contano', () => {
    const stato = calcolaStatoSito(
      [sito],
      [
        fermo({ id: 'a' }),
        fermo({ id: 'b', inizio: '2026-12-21T10:15:00+01:00', fine: '2026-12-21T10:45:00+01:00' }),
        fermo({ id: 'c', tipo: 'SlowResponse', inizio: '2026-12-20T10:00:00+01:00' }),
      ],
      ADESSO,
    )
    expect(stato.servizi[0].giorni.at(-2)!.disservizioMinuti).toBe(45)
    expect(stato.servizi[0].giorni.at(-3)!.disservizioMinuti).toBe(0)
    expect(stato.disservizi.map((d) => d.id)).toEqual(['b', 'a'])
  })

  it('un disservizio in corso dura fino ad adesso e cambia il riepilogo', () => {
    const giu = { ...sito, stato: 'DOWN' }
    const stato = calcolaStatoSito([giu], [fermo({ inizio: '2026-12-22T13:00:00+01:00', fine: null })], ADESSO)
    expect(stato.riepilogo).toBe('disservizio')
    expect(stato.disservizi[0]).toMatchObject({ fine: null, durataMinuti: 60 })
    expect(stato.servizi[0].giorni.at(-1)!.disservizioMinuti).toBe(60)
  })

  it('prima della creazione del monitor non ci sono dati', () => {
    const nuovo = { ...sito, creatoIl: '2026-12-22T13:40:00+01:00' }
    const [s] = calcolaStatoSito([nuovo], [], ADESSO).servizi
    expect(s.giorni.slice(0, 89).every((g) => g.disponibilita === null)).toBe(true)
    expect(s.giorni.at(-1)!.disponibilita).toBe(100)
  })

  it('un servizio in pausa non nasconde un disservizio, né lo inventa', () => {
    const pausa = { ...sito, id: 2, stato: 'PAUSED' }
    expect(calcolaStatoSito([sito, pausa], [], ADESSO).riepilogo).toBe('operativo')
    expect(calcolaStatoSito([{ ...sito, stato: 'DOWN' }, pausa], [], ADESSO).riepilogo).toBe('disservizio')
  })

  it('testi in italiano', () => {
    expect(durataLeggibile(45)).toBe('45 minuti')
    expect(durataLeggibile(61)).toBe('1 ora e 1 minuto')
    expect(durataLeggibile(1500)).toBe('1 giorno e 1 ora')
    expect(percentuale(99.987)).toBe('99,98%')
    expect(percentuale(100)).toBe('100%')
    expect(percentuale(null)).toBe('—')
    expect(descriviCausa(503)).toBe('Errore del server (codice 503)')
    expect(descriviCausa(333333)).toBe('Nessuna risposta entro il tempo limite')
  })
})

describe('BarraDisponibilita', () => {
  it('riassume i 90 giorni per gli screen reader, senza violazioni axe', async () => {
    const [s] = calcolaStatoSito([sito], [fermo({})], ADESSO).servizi
    const { container } = render(<BarraDisponibilita nome="Sito" giorni={s.giorni} />)
    expect(screen.getByRole('img', { name: 'Sito, ultimi 90 giorni: 1 giorno con disservizi' })).toBeTruthy()
    expect(container.querySelector('[title*="fermo per 30 minuti"]')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })

  it('con un solo giorno di dati dice “oggi”', () => {
    const nuovo = { ...sito, creatoIl: '2026-12-22T13:40:00+01:00' }
    const [s] = calcolaStatoSito([nuovo], [], ADESSO).servizi
    render(<BarraDisponibilita nome="Nuovo" giorni={s.giorni} />)
    expect(screen.getByRole('img', { name: 'Nuovo, oggi: nessun disservizio' })).toBeTruthy()
  })
})

describe('lettura da UptimeRobot', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  const importa = async () => (await import('@/lib/uptimerobot')).leggiMonitoraggio

  it('senza chiave non chiama nessuno', async () => {
    vi.stubEnv('UPTIMEROBOT_API_KEY', '')
    const chiamate = vi.fn()
    vi.stubGlobal('fetch', chiamate)
    expect(await (await importa())()).toEqual({ stato: 'non-configurato' })
    expect(chiamate).not.toHaveBeenCalled()
  })

  it('tiene solo i campi necessari e non segue link esterni', async () => {
    vi.stubEnv('UPTIMEROBOT_API_KEY', 'chiave-finta')
    const fetchFinto = vi.fn(async (url: string) => {
      const corpo = url.includes('/monitors')
        ? {
            data: [{ id: 7, friendlyName: 'Sito', status: 'UP', createDateTime: '2026-01-01T00:00:00Z', httpPassword: 'segreta', apiKey: 'k' }],
            nextLink: 'https://altro.example/monitors?cursor=2',
          }
        : { data: [{ id: 123, type: 'Downtime', cause: 503, startedAt: '2026-12-21T09:00:00Z', resolvedAt: null, monitor: { id: 7 } }] }
      return new Response(JSON.stringify(corpo), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchFinto)
    const dati = await (await importa())()
    expect(dati).toEqual({
      stato: 'ok',
      monitor: [{ id: 7, nome: 'Sito', stato: 'UP', creatoIl: '2026-01-01T00:00:00Z' }],
      incidenti: [{ id: '123', monitorId: 7, tipo: 'Downtime', causa: 503, inizio: '2026-12-21T09:00:00Z', fine: null }],
    })
    expect(fetchFinto).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(dati)).not.toContain('segreta')
    const [, opzioni] = fetchFinto.mock.calls[0] as unknown as [string, RequestInit]
    expect((opzioni.headers as Record<string, string>).Authorization).toBe('Bearer chiave-finta')
  })

  it('se l’API risponde con un errore la pagina lo dice, senza rompersi', async () => {
    vi.stubEnv('UPTIMEROBOT_API_KEY', 'chiave-finta')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 429 })))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await (await importa())()).toEqual({ stato: 'errore' })
  })
})
