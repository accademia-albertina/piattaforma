/**
 * Manifesto degli Studi (Didattica → Manifesto degli studi): testo del manifesto in vigore nella
 * pagina, diviso per titoli, più il PDF ufficiale da aprire o scaricare (Fede, 2026-12-21).
 * Si applica una volta per manifesto: se la pagina ha già il PDF di questo anno non cambia niente,
 * così le modifiche fatte poi nel pannello restano.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Payload } from 'payload'

import { aggiornaTerminologiaLexical } from '@/lib/terminologia'
import { htmlInLexical, pulisciHtml } from '@/lib/wp-import/contenuti/converti'
import type { Pagina } from '@/payload-types'

import { VOCI_MANIFESTO } from './testo'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Anno accademico del manifesto in questa cartella. */
export const ANNO = '2026/2027'
const FILE = 'Manifesto_degli_Studi_2026-2027'
const PERCORSO = 'didattica/manifesto-degli-studi'

const CONTESTO = { importazione: true, disableRevalidate: true }

const INTRO = `<p>Il Manifesto degli Studi dell’anno accademico ${ANNO} raccoglie l’offerta formativa e le regole per iscrizioni, tasse, frequenza, esami e carriera. Qui sotto il testo completo, diviso per titoli; il documento ufficiale si apre e si scarica in fondo alla pagina.</p>`

async function lexical(html: string, payload: Payload) {
  return aggiornaTerminologiaLexical(await htmlInLexical(pulisciHtml(html), payload.config))
}

const ALT = `Manifesto degli Studi ${ANNO}`

/**
 * Il PDF già caricato si cerca anche per testo alternativo: se nella cartella dei file c'è già un
 * file con lo stesso nome Payload ne aumenta il numero finale (…2026-2027 → …2026-2028) e per solo
 * nome non si ritrova; a ogni avvio il PDF si ricaricava e la pagina tornava quella di partenza.
 */
async function filePdf(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'media',
    where: { or: [{ filename: { like: FILE } }, { alt: { equals: ALT } }] },
    sort: 'id',
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  if (docs[0]) return docs[0]
  return payload.create({
    collection: 'media',
    context: { importazione: true },
    data: { alt: ALT },
    filePath: path.join(dirname, `${FILE}.pdf`),
    overrideAccess: true,
  })
}

export async function aggiornaManifesto(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'pagine',
    where: { percorso: { equals: PERCORSO } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const pagina = docs[0]
  if (!pagina) return
  // Per nome del documento, non per file: dal WP può arrivare una copia dello stesso PDF
  const giaFatto = (pagina.blocchi ?? []).some((b) => b.blockType === 'documento' && b.nome === ALT)
  if (giaFatto) return
  const pdf = await filePdf(payload)

  const voci = []
  for (const v of VOCI_MANIFESTO)
    voci.push({ titolo: v.titolo, testo: (await lexical(v.html, payload)) as never })

  const blocchi: Pagina['blocchi'] = [
    { blockType: 'testo', testo: (await lexical(INTRO, payload)) as never },
    { blockType: 'fisarmonica', voci },
    {
      blockType: 'documento',
      nome: ALT,
      descrizione: 'Versione ufficiale, in PDF.',
      file: pdf.id,
      anteprima: false,
    },
  ]
  await payload.update({
    collection: 'pagine',
    id: pagina.id,
    data: { blocchi },
    depth: 0,
    overrideAccess: true,
    context: CONTESTO,
  })
  payload.logger.info(`Manifesto degli Studi ${ANNO} pubblicato nella pagina.`)
}
