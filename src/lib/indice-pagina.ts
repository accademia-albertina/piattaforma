/**
 * Indice "In questa pagina" (proposta 1 delle rifiniture, 22/12/2026): i titoli di sezione di
 * una pagina a blocchi, con gli stessi id che hanno sulla pagina, per i link diretti.
 * - Testo: i titoli 1 e 2 al primo livello (Testo rende il titolo 1 come titolo 2), id dal testo
 *   come in components/Testo;
 * - blocchi con un titolo proprio (Sezione di components/Blocchi): id `b<id del blocco>-titolo`.
 */
import type { Pagina } from '@/payload-types'

import { lexicalToText } from '@/utilities/lexicalText'
import { slugify } from '@/utilities/slugify'

type Blocco = NonNullable<Pagina['blocchi']>[number]
type Nodo = { type?: string; tag?: string; children?: Nodo[] }

export type TitoloIndice = { id: string; testo: string }

/** Blocchi che mostrano il loro titolo come titolo 2 con un id (Sezione). */
const CON_SEZIONE = new Set([
  'galleria',
  'link',
  'fisarmonica',
  'contatti',
  'guidaStudenti',
  'avvisiAmmissioni',
  'tabellaCookie',
])

export function titoliPagina(blocchi: Blocco[]): TitoloIndice[] {
  const out: TitoloIndice[] = []
  blocchi.forEach((b, i) => {
    if (b.blockType === 'testo') {
      const radice = (b.testo as unknown as { root?: Nodo } | null)?.root
      for (const n of radice?.children ?? []) {
        if (n.type !== 'heading' || (n.tag !== 'h1' && n.tag !== 'h2')) continue
        const testo = lexicalToText({ root: { children: [n] } }, 200).trim()
        const id = slugify(testo)
        if (testo && id) out.push({ id, testo })
      }
      return
    }
    const titolo = 'titolo' in b ? (b.titolo as string | null | undefined) : null
    if (titolo && CON_SEZIONE.has(b.blockType))
      out.push({ id: `b${b.id ?? i}-titolo`, testo: titolo })
  })
  return out
}

/** Sotto questo numero di titoli l'indice non serve. */
export const MINIMO_TITOLI_INDICE = 3
