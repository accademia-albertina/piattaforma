// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { basePinacoteca, dominiPinacoteca, linkPinacoteca, smista } from '@/lib/siti'

const domini = ['museo.test', 'www.museo.test']
const vai = (host: string, percorso: string, extra = {}) =>
  smista({ host, percorso, anteprima: false, domini, ...extra })

describe('due siti, una applicazione', () => {
  it('legge i domini dalla variabile, il primo è il principale', () => {
    expect(dominiPinacoteca(' Museo.test , www.museo.test:443 ,')).toEqual(domini)
    expect(dominiPinacoteca('')).toEqual([])
  })

  it('sul dominio della Pinacoteca rispondono solo le sue pagine', () => {
    expect(vai('museo.test', '/')).toEqual({ tipo: 'riscrivi', verso: '/pinacoteca' })
    expect(vai('MUSEO.test:3000', '/visita').tipo).toBe('riscrivi')
    // Pannello, API e pagine dell’Accademia finiscono nella 404 della Pinacoteca
    for (const p of ['/admin', '/api/users/me', '/avvisi', '/robots.txt'])
      expect(vai('museo.test', p)).toEqual({ tipo: 'riscrivi', verso: `/pinacoteca${p}` })
    expect(vai('museo.test', '/fonts/x.woff2')).toEqual({ tipo: 'avanti' })
  })

  it('un solo indirizzo per pagina: niente /pinacoteca e niente domini secondari', () => {
    expect(vai('museo.test', '/pinacoteca/visita')).toEqual({ tipo: 'redirect', verso: '/visita' })
    expect(vai('www.museo.test', '/visita')).toEqual({
      tipo: 'redirect',
      verso: 'https://museo.test/visita',
    })
  })

  it('non si lascia portare su altri siti con le doppie barre', () => {
    expect(vai('museo.test', '/pinacoteca//altro.test')).toEqual({
      tipo: 'redirect',
      verso: '/altro.test',
    })
  })

  it('gli indirizzi del vecchio sito della Pinacoteca portano alle pagine nuove', () => {
    const verso = (p: string) => vai('museo.test', p)
    expect(verso('/prezzi/')).toEqual({ tipo: 'redirect', verso: '/visita' })
    expect(verso('/portfolio-item/filippo-lippi')).toEqual({
      tipo: 'redirect',
      verso: '/collezione/filippo-lippi',
    })
    expect(vai('www.museo.test', '/incisione')).toEqual({
      tipo: 'redirect',
      verso: 'https://museo.test/approfondimenti/le-tecniche-dell-incisione',
    })
    expect(vai('accademia.test', '/prezzi')).toEqual({ tipo: 'avanti' })
  })

  it('sul dominio dell’Accademia non cambia nulla', () => {
    for (const p of ['/', '/avvisi', '/admin', '/pinacoteca-storica'])
      expect(vai('accademia.test', p)).toEqual({ tipo: 'avanti' })
  })

  it('/pinacoteca sull’Accademia: visibile in anteprima, altrimenti redirect o 404', () => {
    expect(vai('accademia.test', '/pinacoteca', { anteprima: true })).toEqual({ tipo: 'avanti' })
    expect(vai('accademia.test', '/pinacoteca/visita')).toEqual({
      tipo: 'redirect',
      verso: 'https://museo.test/visita',
    })
    expect(vai('accademia.test', '/pinacoteca', { domini: [] }).tipo).toBe('riscrivi')
  })

  it('i link interni hanno il prefisso solo in anteprima', () => {
    expect(basePinacoteca('museo.test', domini)).toBe('')
    expect(basePinacoteca('accademia.test', domini)).toBe('/pinacoteca')
  })
})

describe('link nella barra dell’Accademia', () => {
  it('porta al dominio, o a /pinacoteca in anteprima; altrimenti non c’è', () => {
    expect(linkPinacoteca(domini, false)).toBe('https://museo.test')
    expect(linkPinacoteca([], true)).toBe('/pinacoteca')
    expect(linkPinacoteca([], false)).toBeUndefined()
  })
})

describe('proxy', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('la password dell’anteprima protegge anche il dominio della Pinacoteca', async () => {
    vi.resetModules()
    vi.stubEnv('ANTEPRIMA_PASSWORD', 'segreta')
    vi.stubEnv('PINACOTECA_DOMINI', 'museo.test')
    const { proxy } = await import('@/proxy')
    const richiesta = (authorization?: string) =>
      new NextRequest('http://museo.test/', {
        headers: { host: 'museo.test', ...(authorization ? { authorization } : {}) },
      })
    expect(proxy(richiesta()).status).toBe(401)
    const res = proxy(richiesta(`Basic ${btoa('albertina:segreta')}`))
    expect(res.headers.get('x-middleware-rewrite')).toBe('http://museo.test/pinacoteca')
    expect(res.headers.get('x-robots-tag')).toContain('noindex')
  })
})
