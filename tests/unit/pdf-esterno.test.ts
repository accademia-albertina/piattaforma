// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { GET } from '@/app/anteprima-esterna/route'
import { indirizzoValido, ipPubblico } from '@/lib/pdf-esterno'

describe('PDF di altri siti: difese della rotta /anteprima-esterna', () => {
  it('riconosce gli indirizzi IP non pubblici', () => {
    for (const ip of [
      '127.0.0.1',
      '10.1.2.3',
      '172.20.0.1',
      '192.168.1.10',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '::1',
      '::',
      'fd00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:0:7f00:1',
      '::7f00:1',
      '64:ff9b::7f00:1',
      '64:ff9b:1::7f00:1',
      '2001::1',
      '2002:7f00:1::',
      'fec0::1',
      'ff02::1',
    ]) {
      expect(ipPubblico(ip), ip).toBe(false)
    }
    for (const ip of ['8.8.8.8', '151.101.1.69', '2a00:1450:4002:402::200e']) {
      expect(ipPubblico(ip), ip).toBe(true)
    }
    expect(ipPubblico('non-un-ip')).toBe(false)
  })

  it('accetta solo indirizzi web pubblici sulle porte standard', () => {
    expect(indirizzoValido('https://example.org/a.pdf').hostname).toBe('example.org')
    expect(indirizzoValido('http://example.org:80/a.pdf').hostname).toBe('example.org')
    for (const cattivo of [
      null,
      'non un indirizzo',
      'file:///etc/passwd',
      'ftp://example.org/a.pdf',
      'https://utente:pw@example.org/a.pdf',
      'https://example.org:8080/a.pdf',
      'http://127.0.0.1/a.pdf',
      'http://[::1]/a.pdf',
      'http://[::ffff:127.0.0.1]/a.pdf',
      'http://[::127.0.0.1]/a.pdf',
      'http://[2002:7f00:1::]/a.pdf',
      'http://localhost./a.pdf',
      'http://169.254.169.254/latest/meta-data',
      'http://localhost/a.pdf',
      'http://metadata.google.internal/a.pdf',
    ]) {
      expect(() => indirizzoValido(cattivo), String(cattivo)).toThrow()
    }
  })

  it('rifiuta le richieste da altri siti e gli indirizzi non validi', async () => {
    const daFuori = await GET(
      new Request('https://sito.test/anteprima-esterna?url=https%3A%2F%2Fexample.org%2Fa.pdf', {
        headers: { 'sec-fetch-site': 'cross-site' },
      }),
    )
    expect(daFuori.status).toBe(403)
    const interno = await GET(
      new Request('https://sito.test/anteprima-esterna?url=http%3A%2F%2F127.0.0.1%2Fa.pdf', {
        headers: { 'sec-fetch-site': 'same-origin' },
      }),
    )
    expect(interno.status).toBe(400)
  })
})
