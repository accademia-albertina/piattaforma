import { describe, expect, it } from 'vitest'

import { decodificaEntitaHtml, togliCommenti, togliTag } from '@/lib/wp-import/html-testo'

describe('Pulizia dell’HTML importato da WordPress', () => {
  it('toglie anche i tag annidati che una sola passata lascerebbe', () => {
    expect(togliTag('<p>Ciao <b>mondo</b></p>')).toBe('Ciao mondo')
    expect(togliTag('<scr<script>ipt>alert(1)')).not.toContain('<script')
  })

  it('toglie i commenti, anche spezzati in due', () => {
    expect(togliCommenti('a<!-- x -->b')).toBe('ab')
    expect(togliCommenti('<!<!-- -->-- y -->z')).toBe('z')
  })

  it('decodifica le entità una volta sola', () => {
    expect(decodificaEntitaHtml('Arte &amp; Design &#8211; l&#8217;Accademia')).toBe(
      'Arte & Design – l’Accademia',
    )
    expect(decodificaEntitaHtml('&amp;lt;script&amp;gt;')).toBe('&lt;script&gt;')
    expect(decodificaEntitaHtml('&nbsp;&quot;x&quot;&#x41;&sconosciuta;')).toBe(
      ' "x"A&sconosciuta;',
    )
  })
})
