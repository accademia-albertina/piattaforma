import { describe, expect, it } from 'vitest'

import { sostituisciLinkMorto } from '@/seed/link-morti-wp'

const testo = (text: string) => ({ type: 'text', text, format: 0, mode: 'normal' })
const VECCHIO = 'REGOLAMENTO-IDENTITA-DI-GENERE.pdf'

describe('Link a PDF non più esistenti', () => {
  it('cambia l’indirizzo di un link nel testo', () => {
    const blocchi = [
      {
        blockType: 'fisarmonica',
        voci: [
          {
            testo: {
              root: {
                children: [
                  {
                    type: 'paragraph',
                    children: [
                      {
                        type: 'link',
                        fields: {
                          url: 'https://www.albertina.academy/wp-content/uploads/2021/07/2-Istruzioni-inserimento-domanda-di-ammissione-21_22.pdf',
                        },
                        children: [testo('istruzioni')],
                      },
                    ],
                  },
                ],
              },
            },
          },
        ],
      },
    ]
    const n = sostituisciLinkMorto(
      blocchi,
      '2-Istruzioni-inserimento-domanda-di-ammissione-21_22.pdf',
      '/api/media/file/istruzioni-2026.pdf',
    )
    expect(n).toBe(1)
    expect(JSON.stringify(blocchi)).toContain('"url":"/api/media/file/istruzioni-2026.pdf"')
    expect(JSON.stringify(blocchi)).toContain('"text":"istruzioni"')
  })

  it('trasforma un indirizzo scritto nel testo in un link con un nome leggibile', () => {
    const paragrafo = {
      type: 'paragraph',
      children: [
        testo(
          `Per il regolamento in vigore: https://www.albertina.academy/wp-content/uploads/2021/12/${VECCHIO}`,
        ),
      ],
    }
    const n = sostituisciLinkMorto(
      [{ testo: { root: { children: [paragrafo] } } }],
      VECCHIO,
      '/api/media/file/alias.pdf',
      'Regolamento identità alias',
    )
    expect(n).toBe(1)
    expect(paragrafo.children.map((c) => (c as { type: string }).type)).toEqual([
      'text',
      'link',
      'text',
    ])
    expect(JSON.stringify(paragrafo)).toContain('"text":"Regolamento identità alias"')
    expect(JSON.stringify(paragrafo)).not.toContain(VECCHIO)
  })

  it('senza il link morto non cambia niente', () => {
    expect(sostituisciLinkMorto([{ a: { children: [testo('niente')] } }], VECCHIO, '/x')).toBe(0)
  })
})
