import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ usePathname: () => '/avvisi' }))

import { ModuloContatti, SegnalaPagina, SegnalaProblema } from '@/components'
import {
  azzeraLimiti,
  consentiInvio,
  ipDi,
  indirizzi,
  INVII_PER_ORA,
  paginaInterna,
  paragrafiDi,
  pulisci,
  riga,
  sembraSpam,
  UFFICI_PREDEFINITI,
} from '@/lib/moduli'
import { percorsoSegnala } from '@/lib/percorsi'

import { axeViolations } from './axe'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const UFFICI = UFFICI_PREDEFINITI.map((u) => ({ id: u.nome, nome: u.nome }))

describe('Regole dei moduli', () => {
  it('pulisce i testi e tiene solo gli indirizzi interni', () => {
    expect(pulisci('  ciao\u0007 ', 10)).toBe('ciao')
    expect(pulisci('abcdef', 3)).toBe('abc')
    expect(riga('a\nb\tc', 20)).toBe('a b c')
    expect(paginaInterna('/avvisi/x?y=1')).toBe('/avvisi/x?y=1')
    expect(paginaInterna('https://esempio.it')).toBe('')
    expect(paginaInterna('//esempio.it')).toBe('')
    expect(paragrafiDi('uno\ndue\n\n\ntre')).toEqual(['uno\ndue', 'tre'])
    expect(indirizzi('A@albertina.academy; b@x.it, non-valida, a@albertina.academy')).toEqual([
      'a@albertina.academy',
      'b@x.it',
    ])
  })

  it('riconosce lo spam: campo trappola o invio troppo veloce', () => {
    const adesso = 1_000_000
    expect(sembraSpam({ sitoWeb: 'http://spam' }, adesso)).toBe(true)
    expect(sembraSpam({ apertoIl: adesso - 1000 }, adesso)).toBe(true)
    expect(sembraSpam({ apertoIl: adesso - 10_000, sitoWeb: '' }, adesso)).toBe(false)
  })

  it('l’indirizzo di chi invia è quello di Cloudflare, non quello dichiarato', () => {
    const ip = (h: Record<string, string>) => ipDi(new Headers(h))
    expect(ip({ 'cf-connecting-ip': '8.8.8.8', 'x-forwarded-for': '1.1.1.1' })).toBe('8.8.8.8')
    expect(ip({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' })).toBe('1.1.1.1')
    // Stessa rete /64: stesso utente
    expect(ip({ 'cf-connecting-ip': '2a01:e0a:1:2::5' })).toBe('2a01:e0a:1:2')
    expect(ip({ 'cf-connecting-ip': '2a01:e0a:1:2:aaaa:b:c:d' })).toBe('2a01:e0a:1:2')
    expect(ip({ 'cf-connecting-ip': '2a01::1' })).toBe('2a01:0:0:0')
  })

  it('limita gli invii per IP e per modulo', () => {
    azzeraLimiti()
    for (let i = 0; i < INVII_PER_ORA; i++)
      expect(consentiInvio('contatti', '1.2.3.4', i)).toBe(true)
    expect(consentiInvio('contatti', '1.2.3.4', 10)).toBe(false)
    expect(consentiInvio('segnalazioni', '1.2.3.4', 10)).toBe(true)
    expect(consentiInvio('contatti', '5.6.7.8', 10)).toBe(true)
    // Dopo un'ora si riparte
    expect(consentiInvio('contatti', '1.2.3.4', 60 * 60 * 1000 + 5)).toBe(true)
  })

  it('costruisce il link alla segnalazione con la pagina di provenienza', () => {
    expect(percorsoSegnala('/avvisi')).toBe('/contatti/segnala-un-problema?da=%2Favvisi')
    expect(percorsoSegnala(null, 'accessibilita')).toBe(
      '/contatti/segnala-un-problema?tipo=accessibilita',
    )
  })
})

describe('Modulo Richiedi informazioni', () => {
  it('è accessibile', async () => {
    const { container } = render(<ModuloContatti uffici={UFFICI} />)
    expect(await axeViolations(container)).toEqual([])
    expect(screen.getByRole('heading', { name: 'Richiedi informazioni' })).toBeTruthy()
    expect(screen.getAllByText('Ufficio').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'Informativa privacy' }).getAttribute('href')).toBe(
      '/privacy-policy#moduli-di-contatto',
    )
  })

  it('compila nome ed email di chi ha fatto l’accesso', () => {
    render(<ModuloContatti uffici={UFFICI} utente={{ nome: 'Giulia Bianchi', email: '1t@x.it' }} />)
    expect((screen.getByLabelText('Nome e cognome') as HTMLInputElement).value).toBe(
      'Giulia Bianchi',
    )
  })

  it('invia all’API e mostra la conferma', async () => {
    const fetch = vi.fn(async () => Response.json({ ok: true, ufficio: 'Biblioteca' }))
    vi.stubGlobal('fetch', fetch)
    const { container } = render(<ModuloContatti uffici={UFFICI} api="/api/prova" />)
    fireEvent.change(container.querySelector('select[name="ufficio"]')!, {
      target: { value: 'Biblioteca' },
    })
    fireEvent.change(screen.getByLabelText('Nome e cognome'), { target: { value: 'Mario Rossi' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'mario@esempio.it' },
    })
    fireEvent.change(screen.getByLabelText('Oggetto'), { target: { value: 'Orari' } })
    fireEvent.change(screen.getByLabelText('Messaggio'), { target: { value: 'Quando aprite?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Invia il messaggio' }))
    await waitFor(() => expect(screen.getByText('Messaggio inviato')).toBeTruthy())
    const corpo = JSON.parse(
      (fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string,
    )
    expect(corpo).toMatchObject({ ufficio: 'Biblioteca', nome: 'Mario Rossi', oggetto: 'Orari' })
    expect(screen.getByText(/L’abbiamo mandato a Biblioteca/)).toBeTruthy()
  })
})

describe('Controlli prima dell’invio', () => {
  it('Richiedi informazioni: errori sotto i campi, niente invio, poi spariscono correggendo', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    render(<ModuloContatti uffici={UFFICI} />)
    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'non-valida' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Invia il messaggio' }))
    await waitFor(() => expect(screen.getByText('Scegli l’ufficio a cui scrivere.')).toBeTruthy())
    expect(screen.getByText('L’indirizzo email non è valido.')).toBeTruthy()
    expect(screen.getByText('Scrivi il messaggio.')).toBeTruthy()
    expect(fetch).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Messaggio'), { target: { value: 'Ciao' } })
    await waitFor(() => expect(screen.queryByText('Scrivi il messaggio.')).toBeNull())
  })
})

describe('Segnala un problema', () => {
  it('è accessibile, con la pagina già compilata', async () => {
    const { container } = render(<SegnalaProblema pagina="/avvisi" tipo="link" />)
    expect(await axeViolations(container)).toEqual([])
    expect((screen.getByLabelText(/^Pagina/) as HTMLInputElement).value).toBe('/avvisi')
    expect(
      (screen.getByRole('radio', { name: 'Un link o un file che non si apre' }) as HTMLInputElement)
        .checked,
    ).toBe(true)
  })

  it('senza tipo non invia', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    render(<SegnalaProblema />)
    fireEvent.change(screen.getByLabelText('Descrivi il problema'), {
      target: { value: 'Il PDF non si apre' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Invia la segnalazione' }))
    await waitFor(() =>
      expect(screen.getByText('Scegli che tipo di problema hai trovato.')).toBeTruthy(),
    )
    expect(fetch).not.toHaveBeenCalled()
  })

  it('link in fondo alla pagina con la provenienza', async () => {
    const { container } = render(<SegnalaPagina />)
    expect(await axeViolations(container)).toEqual([])
    expect(screen.getByRole('link', { name: 'Segnala un problema' }).getAttribute('href')).toBe(
      '/contatti/segnala-un-problema?da=%2Favvisi',
    )
  })
})
