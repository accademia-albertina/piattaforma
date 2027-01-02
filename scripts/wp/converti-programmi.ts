/**
 * Converte i programmi dei corsi del sito WordPress (campi ACF del post type "corso") nel formato
 * Lexical di Payload e scrive src/seed/programmi-wp.json.gz. Uso:
 *   pnpm payload run scripts/wp/converti-programmi.ts <programmi.json>
 *
 * Il JSON di partenza (un elemento per corso della piattaforma: corso, wpId, docente, wpModificato,
 * descrizione, bibliografia, altreInformazioni, esoneri, revisioni) si estrae in sola lettura dal
 * database di produzione (wpey_posts / wpey_postmeta, chiavi descrizione_corso, bibliografia,
 * altre_informazioni, previsti_esoneri, previsti_revisioni). L'abbinamento corso della piattaforma
 * ↔ post WordPress usa titolo, docente, livello e testo dell'importazione di ottobre (corsi-demo).
 * Copia dell'estrazione del 22/12/2026: piattaforma-dati/programmi-wp/ nei file del progetto.
 */
import config from '@payload-config'
import { JSDOM } from 'jsdom'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

import { funzioniEditor } from '@/fields/editor'
import { siNo, wpautop } from '@/lib/programmi-wp'
import { togliTag } from '@/lib/wp-import/html-testo'

import { correggiLink, type Nodo, pulisci } from './html'

type Grezzo = {
  corso: number
  wpId: number
  docente: string
  wpModificato: string
  descrizione: string
  bibliografia: string
  altreInformazioni: string
  esoneri: string
  revisioni: string
}

const file = process.argv.at(-1)!
const grezzi: Grezzo[] = JSON.parse(readFileSync(file, 'utf8'))
// Stesso editor dei campi (con le tabelle), così il testo convertito passa la validazione
const editorConfig = await editorConfigFactory.fromFeatures({
  config: await config,
  features: funzioniEditor,
})

const lexical = (html: string) => {
  const pulito = pulisci(wpautop(html))
  if (!togliTag(pulito).replace(/&nbsp;|\s/g, '')) return null
  const contenuto = convertHTMLToLexical({ editorConfig, html: pulito, JSDOM })
  correggiLink(contenuto.root as unknown as Nodo)
  return contenuto
}

const programmi = grezzi.map((g) => ({
  corso: g.corso,
  wpId: g.wpId,
  docente: g.docente,
  wpModificato: g.wpModificato,
  descrizione: lexical(g.descrizione),
  bibliografia: lexical(g.bibliografia),
  altreInformazioni: lexical(g.altreInformazioni),
  esoneri: siNo(g.esoneri),
  revisioni: siNo(g.revisioni),
}))

const out = new URL('../../src/seed/programmi-wp.json.gz', import.meta.url)
writeFileSync(out, gzipSync(JSON.stringify(programmi)))
console.log(`${programmi.length} programmi scritti in src/seed/programmi-wp.json.gz`)
process.exit(0)
