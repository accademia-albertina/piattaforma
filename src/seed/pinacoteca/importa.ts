/**
 * Prima importazione nel pannello di opere, mostre e approfondimenti della Pinacoteca
 * (2026-12-23). Ogni raccolta si riempie solo se è vuota: poi si modifica dal pannello.
 * Le immagini, la parte lenta, si caricano prima delle schede: se l'avvio si interrompe, al
 * successivo si riprende e i file già caricati non si duplicano.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'

import { htmlInLexical } from '@/lib/wp-import/contenuti/converti'

import { APPROFONDIMENTI, EVENTI } from './articoli'
import { COLLEZIONE } from './collezione'

const CARTELLA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'immagini')

const testoHtml = (t: string) =>
  t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')

/** «## » titolo, «- » voce di elenco, _corsivo_ e [link](indirizzo) → HTML. */
export function blocchiInHtml(blocchi: string[]) {
  return blocchi
    .map((b) => {
      if (b.startsWith('## ')) return `<h2>${testoHtml(b.slice(3))}</h2>`
      if (b.startsWith('- ')) return `<ul><li>${testoHtml(b.slice(2))}</li></ul>`
      return `<p>${testoHtml(b)}</p>`
    })
    .join('')
    .replaceAll('</ul><ul>', '')
}

async function carica(payload: Payload, file: string, alt?: string) {
  const name = `pinacoteca-${file}`
  const { docs } = await payload.find({
    collection: 'media',
    where: { filename: { equals: name } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (docs[0]) return docs[0].id
  const data = readFileSync(path.join(CARTELLA, file))
  const creato = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, name, mimetype: 'image/webp', size: data.length },
    overrideAccess: true,
    context: { importazione: true },
  })
  return creato.id
}

export async function importaPinacoteca(payload: Payload) {
  const opzioni = { overrideAccess: true, context: { importazione: true } } as const
  const testo = async (blocchi: string[]) =>
    blocchi.length
      ? ((await htmlInLexical(blocchiInHtml(blocchi), payload.config)) as never)
      : undefined
  const vuota = async (collection: 'opere' | 'mostre') =>
    (await payload.count({ collection, overrideAccess: true })).totalDocs === 0

  if (await vuota('opere')) {
    const immagini = new Map<string, number>()
    for (const o of COLLEZIONE.flatMap((s) => s.opere))
      if (o.immagine) immagini.set(o.immagine, await carica(payload, o.immagine, o.alt))
    for (const [i, s] of COLLEZIONE.entries())
      await payload.create({
        collection: 'opere',
        data: {
          autore: s.autore,
          slug: s.slug,
          vita: s.vita,
          provenienza: s.provenienza,
          dipinti: s.opere.map((o) => ({
            titolo: o.titolo,
            tecnica: o.tecnica,
            inventario: o.inventario,
            immagine: o.immagine ? immagini.get(o.immagine) : undefined,
          })),
          testo: await testo(s.testo),
          inHome: Boolean(s.inHome),
          ordine: (i + 1) * 10,
          _status: 'published',
        },
        ...opzioni,
      })
    payload.logger.info(`Pinacoteca: ${COLLEZIONE.length} schede della collezione importate.`)
  }

  if (await vuota('mostre')) {
    const immagini = new Map<string, number>()
    for (const a of [...EVENTI, ...APPROFONDIMENTI])
      if (a.immagine) immagini.set(a.immagine, await carica(payload, a.immagine, a.alt))
    const giorno = (d?: string) => (d ? `${d}T12:00:00.000Z` : undefined)
    // All'indietro: gli elenchi vanno dall'ultimo inserito
    for (const e of [...EVENTI, ...APPROFONDIMENTI].reverse()) {
      const comuni = {
        titolo: e.titolo,
        slug: e.slug,
        sommario: e.testo,
        testo: await testo(e.corpo),
        immagine: e.immagine ? immagini.get(e.immagine) : undefined,
        _status: 'published' as const,
      }
      await payload.create({
        collection: 'mostre',
        data:
          'tipo' in e
            ? {
                ...comuni,
                tipo: e.tipo,
                inizio: giorno(e.inizio),
                fine: giorno(e.fine),
                luogo: e.luogo,
                sito: e.href,
              }
            : {
                ...comuni,
                tipo: 'approfondimento',
                video: e.video?.map((id) => ({ indirizzo: `https://youtu.be/${id}` })),
              },
        ...opzioni,
      })
    }
    payload.logger.info('Pinacoteca: mostre, eventi e approfondimenti importati.')
  }
}
