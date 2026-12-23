import { describe, expect, it } from 'vitest'

import { LINK_ISIDATA } from '@/lib/isidata'
import { aggiornaIndirizzoIsidata } from '@/seed/link-isidata'

describe('Indirizzo di Isidata', () => {
  it.each([
    'https://servizi13.isidata.net/SSDidatticheAC/MainGeneraleRes.aspx',
    'https://www.servizi2.isidata.net/home/ServiziStudenti.aspx',
    'http://www.servizi2.isidata.net/SSdidatticheac/Allievi/LoginAllievi.aspx',
    'www.servizi2.isidata.net/SSdidatticheac/Allievi/LoginAllievi.aspx',
  ])('sostituisce %s', (url) => {
    expect(aggiornaIndirizzoIsidata(url)).toBe(LINK_ISIDATA)
  })

  it('cambia link e testo dentro i blocchi, senza toccare il resto', () => {
    const blocchi = [
      {
        testo: {
          children: [
            { type: 'link', fields: { url: 'https://servizi13.isidata.net/', newTab: true } },
            { type: 'text', text: 'Vai su www.servizi2.isidata.net/home. Poi accedi.', format: 0 },
          ],
        },
        pagina: null,
      },
    ]
    expect(aggiornaIndirizzoIsidata(blocchi)).toEqual([
      {
        testo: {
          children: [
            { type: 'link', fields: { url: LINK_ISIDATA, newTab: true } },
            { type: 'text', text: `Vai su ${LINK_ISIDATA}. Poi accedi.`, format: 0 },
          ],
        },
        pagina: null,
      },
    ])
  })

  it('lascia gli indirizzi validi', () => {
    for (const url of [
      LINK_ISIDATA,
      'https://servizi1.isidata.net/home/Index.aspx',
      'http://www.isidata.net',
    ])
      expect(aggiornaIndirizzoIsidata(url)).toBe(url)
  })
})
