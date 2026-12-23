import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { COOKIE_STATO } from '@/auth/google'
import { BannerCookie } from '@/components/Consenso/BannerCookie'
import { ContenutoEsterno } from '@/components/Consenso/ContenutoEsterno'
import { GestoreConsenso } from '@/components/Consenso/GestoreConsenso'
import { PreferenzeCookie } from '@/components/Consenso/PreferenzeCookie'
import { TabellaCookie } from '@/components/Consenso/TabellaCookie'
import { COOKIE_STATO_DRIVE } from '@/lib/drive/api'
import { apriPreferenzeCookie, leggiConsenso, salvaConsenso } from '@/lib/consenso/browser'
import * as elenco from '@/lib/consenso/elenco'
import {
  COOKIE_CONSENSO,
  GIORNI_CONSENSO,
  VERSIONE_CONSENSO,
  leggiValore,
  nuovoConsenso,
  serveBanner,
  serviziStatistica,
} from '@/lib/consenso/regole'

import { axeViolations } from './axe'

const cancellaCookie = () => {
  for (const c of document.cookie.split('; ')) {
    const nome = c.split('=')[0]
    if (nome) document.cookie = `${nome}=; Path=/; Max-Age=0`
  }
}

beforeEach(cancellaCookie)
afterEach(() => {
  cleanup()
  cancellaCookie()
})

describe('consenso: regole', () => {
  it('la scelta vale 6 mesi e solo per la versione attuale', () => {
    const c = nuovoConsenso({ esterni: true, statistiche: false }, new Date('2027-01-01'))
    const valore = encodeURIComponent(JSON.stringify(c))
    expect(leggiValore(valore, new Date('2027-03-01'))?.scelte).toEqual({
      esterni: true,
      statistiche: false,
    })
    const scadenza = new Date(Date.parse('2027-01-01') + (GIORNI_CONSENSO + 1) * 86_400_000)
    expect(leggiValore(valore, scadenza)).toBeNull()
    const vecchia = encodeURIComponent(JSON.stringify({ ...c, v: VERSIONE_CONSENSO - 1 }))
    expect(leggiValore(vecchia)).toBeNull()
    expect(leggiValore('non-json')).toBeNull()
    expect(leggiValore(null)).toBeNull()
  })

  it('statistiche spente senza ID validi: niente banner', () => {
    expect(serviziStatistica({})).toEqual({})
    expect(serviziStatistica({ ga: 'abc', clarity: 'X Y' })).toEqual({})
    expect(serveBanner(serviziStatistica({}))).toBe(false)
    const s = serviziStatistica({ ga: 'G-ABC123XYZ', clarity: 'abc123def' })
    expect(s).toEqual({ ga: 'G-ABC123XYZ', clarity: 'abc123def' })
    expect(serveBanner(s)).toBe(true)
  })

  it('i nomi dei cookie nella Cookie policy sono quelli usati dal codice', () => {
    expect(elenco.COOKIE_STATO).toBe(COOKIE_STATO)
    expect(elenco.COOKIE_STATO_DRIVE).toBe(COOKIE_STATO_DRIVE)
    const necessari = elenco.NECESSARI.voci.map((v) => v.nome)
    expect(necessari).toContain(COOKIE_CONSENSO)
    expect(necessari).toContain('payload-token')
    expect(elenco.categorie({}).map((c) => c.id)).toEqual(['necessari', 'esterni'])
    expect(elenco.categorie({ ga: 'G-ABC123' }).map((c) => c.id)).toEqual([
      'necessari',
      'esterni',
      'statistiche',
    ])
  })

  it('salva la scelta nel cookie e la rilegge', () => {
    expect(leggiConsenso()).toBeNull()
    salvaConsenso({ esterni: false, statistiche: true })
    expect(document.cookie).toContain(`${COOKIE_CONSENSO}=`)
    expect(leggiConsenso()?.scelte).toEqual({ esterni: false, statistiche: true })
  })

  it('al ritiro del consenso cancella i cookie di statistica', () => {
    salvaConsenso({ esterni: false, statistiche: true })
    document.cookie = '_ga=GA1.1.123; Path=/'
    document.cookie = '_clck=abc; Path=/'
    salvaConsenso({ esterni: false, statistiche: false })
    expect(document.cookie).not.toContain('_ga=')
    expect(document.cookie).not.toContain('_clck=')
  })
})

describe('BannerCookie', () => {
  it('Accetta e Rifiuta hanno lo stesso peso, la X rifiuta, è accessibile', async () => {
    const onAccetta = vi.fn()
    const onRifiuta = vi.fn()
    const { container } = render(
      <BannerCookie
        strumenti={['Google Analytics']}
        onAccetta={onAccetta}
        onRifiuta={onRifiuta}
        onPersonalizza={() => {}}
      />,
    )
    const rifiuta = screen.getByRole('button', { name: 'Rifiuta' })
    const accetta = screen.getByRole('button', { name: 'Accetta' })
    expect(rifiuta.className).toBe(accetta.className)
    fireEvent.click(screen.getByRole('button', { name: /Chiudi e rifiuta/ }))
    expect(onRifiuta).toHaveBeenCalledTimes(1)
    fireEvent.click(accetta)
    expect(onAccetta).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', { name: 'Cookie policy' }).getAttribute('href')).toBe(
      '/cookie-policy',
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('PreferenzeCookie', () => {
  it('un interruttore per categoria facoltativa, i necessari sempre attivi', async () => {
    const onSalva = vi.fn()
    render(
      <PreferenzeCookie
        isOpen
        onOpenChange={() => {}}
        categorie={elenco.categorie({ ga: 'G-ABC123' })}
        scelte={null}
        onSalva={onSalva}
      />,
    )
    const dialogo = screen.getByRole('dialog', { name: 'Preferenze cookie' })
    expect(within(dialogo).getByText('Sempre attivi')).toBeTruthy()
    const interruttori = within(dialogo).getAllByRole('switch')
    expect(interruttori).toHaveLength(2)
    expect(interruttori.every((i) => !(i as HTMLInputElement).checked)).toBe(true)
    fireEvent.click(within(dialogo).getByRole('switch', { name: /Statistiche/ }))
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Salva le scelte' }))
    expect(onSalva).toHaveBeenCalledWith({ esterni: false, statistiche: true })
    expect(await axeViolations(dialogo)).toEqual([])
  })
})

describe('GestoreConsenso', () => {
  it('senza statistiche configurate non mostra il banner, ma il pannello si apre dal footer', async () => {
    render(<GestoreConsenso servizi={{}} />)
    expect(screen.queryByRole('region', { name: 'Cookie e statistiche' })).toBeNull()
    act(() => apriPreferenzeCookie())
    expect(await screen.findByRole('dialog', { name: 'Preferenze cookie' })).toBeTruthy()
  })

  it('con le statistiche configurate chiede una volta e ricorda il rifiuto', () => {
    render(<GestoreConsenso servizi={{ ga: 'G-ABC123' }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Rifiuta' }))
    expect(screen.queryByRole('region', { name: 'Cookie e statistiche' })).toBeNull()
    expect(leggiConsenso()?.scelte).toEqual({ esterni: false, statistiche: false })
    // nessuno script di statistica caricato
    expect(document.getElementById('stat-ga')).toBeNull()
  })
})

describe('ContenutoEsterno', () => {
  const mappa = () => (
    <ContenutoEsterno servizio="Google Maps" cosa="la mappa" azione="Mostra la mappa">
      <iframe title="Mappa di prova" src="about:blank" />
    </ContenutoEsterno>
  )

  it('niente iframe finché non si apre; “Mostra la mappa” vale solo questa volta', async () => {
    const { container } = render(mappa())
    expect(screen.queryByTitle('Mappa di prova')).toBeNull()
    expect(await axeViolations(container)).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: 'Mostra la mappa' }))
    expect(screen.getByTitle('Mappa di prova')).toBeTruthy()
    expect(leggiConsenso()).toBeNull()
  })

  it('l’alternativa (link al servizio) c’è solo finché il contenuto non è aperto', async () => {
    const { container } = render(
      <ContenutoEsterno
        servizio="Google Maps"
        cosa="la mappa"
        azione="Mostra la mappa"
        alternativa={<a href="https://www.google.com/maps">Apri in Google Maps</a>}
      >
        <iframe title="Mappa di prova" src="about:blank" />
      </ContenutoEsterno>,
    )
    expect(screen.getByRole('link', { name: 'Apri in Google Maps' })).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: 'Mostra la mappa' }))
    expect(screen.getByTitle('Mappa di prova')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Apri in Google Maps' })).toBeNull()
  })

  it('“Mostra sempre” salva il consenso e mostra subito le altre mappe', () => {
    render(mappa())
    fireEvent.click(screen.getByRole('button', { name: 'Mostra sempre mappe e video' }))
    expect(leggiConsenso()?.scelte.esterni).toBe(true)
    cleanup()
    render(mappa())
    expect(screen.getByTitle('Mappa di prova')).toBeTruthy()
  })
})

describe('TabellaCookie', () => {
  it('elenca i cookie usati davvero e dice che non ci sono statistiche', async () => {
    const { container } = render(<TabellaCookie servizi={{}} />)
    expect(screen.getByRole('heading', { name: /Necessari/ })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /Mappe e video/ })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /Statistiche/ })).toBeNull()
    expect(screen.getByText(/non usa strumenti di statistica/)).toBeTruthy()
    expect(screen.getByText(COOKIE_CONSENSO)).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })

  it('con Google Analytics e Clarity aggiunge le statistiche', () => {
    render(<TabellaCookie servizi={{ ga: 'G-ABC123', clarity: 'abc123def' }} />)
    expect(screen.getByRole('heading', { name: /Statistiche/ })).toBeTruthy()
    expect(screen.getByText('_clck')).toBeTruthy()
  })
})
