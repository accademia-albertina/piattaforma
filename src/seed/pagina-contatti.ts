/**
 * Pagina Contatti ridisegnata (Fede, 2026-12-22): le sedi con la foto della facciata in
 * apertura, i recapiti in riga, il modulo con foto e “Come arrivare” a fianco, poi uffici e mappa. Trasforma una volta sola il testo importato dal sito
 * attuale (“Come raggiungere l'Accademia”, “Docenti”) nei blocchi Sedi e Recapiti: se il blocco
 * Sedi c'è già o quel testo non si trova più, l'admin ha già messo mano alla pagina e non si tocca.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Payload } from 'payload'

import { PERCORSI } from '@/lib/percorsi'
import type { Pagina } from '@/payload-types'

type Nodo = { type?: string; tag?: string; text?: string; children?: Nodo[]; [k: string]: unknown }
type Blocco = NonNullable<Pagina['blocchi']>[number]

const dirname = path.dirname(fileURLToPath(import.meta.url))
const REPERTORIO = path.resolve(dirname, '../assets/repertorio')

export const TITOLO_COME_ARRIVARE = "Come raggiungere l'Accademia"

/** Testo del nodo con gli a capo (linebreak → \n). */
const righe = (n: Nodo): string =>
  n.type === 'text'
    ? (n.text ?? '')
    : n.type === 'linebreak'
      ? '\n'
      : (n.children ?? []).map(righe).join('')

const normale = (s: string) => s.replace(/[’‘]/g, "'").trim().toLowerCase()

const radice = (b: Blocco): Nodo | null =>
  b.blockType === 'testo' ? ((b.testo as unknown as { root: Nodo }).root ?? null) : null

const conTitolo = (b: Blocco, titolo: string) =>
  radice(b)?.children?.some((n) => n.type === 'heading' && normale(righe(n)) === normale(titolo)) ??
  false

/**
 * Foto di repertorio caricata in Media una volta sola, con un nome suo (cercata per nome):
 * “facciata.webp” in Media è già la foto panoramica della home.
 */
export async function foto(payload: Payload, origine: string, file: string, alt: string) {
  const { docs } = await payload.find({
    collection: 'media',
    // Se il file c'era già sul disco Payload aggiunge -1, -2…
    where: { filename: { like: file.replace(/\.webp$/, '') } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  if (docs[0]) return docs[0].id
  const m = await payload.create({
    collection: 'media',
    context: { importazione: true },
    data: { alt },
    file: (() => {
      const data = readFileSync(path.join(REPERTORIO, origine))
      return { data, mimetype: 'image/webp', name: file, size: data.length }
    })(),
    overrideAccess: true,
  })
  return m.id
}

/** Dal testo “Come raggiungere”: introduzione, sedi (titoli “Sede …”), telefono, PEO e PEC. */
export function leggiComeArrivare(r: Nodo) {
  const figli = r.children ?? []
  const intro: Nodo[] = []
  const sedi: { nome: string; indirizzo: string }[] = []
  let telefono = ''
  let peo = ''
  let pec = ''
  let primoSottotitolo = false
  figli.forEach((n, i) => {
    if (n.type === 'heading' && n.tag === 'h2') return
    if (n.type === 'heading') {
      primoSottotitolo = true
      const t = righe(n).trim()
      const dopo = figli[i + 1] && figli[i + 1].type !== 'heading' ? righe(figli[i + 1]) : ''
      if (/^sede/i.test(t)) {
        const indirizzo = dopo
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean)
          .join('\n')
        if (indirizzo) sedi.push({ nome: t, indirizzo })
      } else if (/^telefono/i.test(t)) telefono = dopo.trim()
      else if (/^mail/i.test(t)) {
        peo = /PEO:\s*(\S+)/i.exec(dopo)?.[1] ?? ''
        pec = /PEC:\s*(\S+)/i.exec(dopo)?.[1] ?? ''
      }
      return
    }
    if (!primoSottotitolo) intro.push(n)
  })
  return { intro, sedi, telefono, peo, pec }
}

const titoloComeArrivare: Nodo = {
  type: 'heading',
  tag: 'h3',
  format: '',
  indent: 0,
  version: 1,
  direction: null,
  children: [
    {
      type: 'text',
      text: 'Come arrivare',
      format: 0,
      mode: 'normal',
      style: '',
      detail: 0,
      version: 1,
    },
  ],
}

const FOTO: Record<'centrale' | 'incet', [string, string, string]> = {
  centrale: [
    'facciata.webp',
    'sede-centrale.webp',
    'Facciata della sede centrale in via Accademia Albertina',
  ],
  incet: ['cortile-incet.webp', 'sede-ex-incet.webp', 'Il cortile coperto della sede Ex-Incet'],
}

export async function paginaContatti(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'pagine',
    where: { percorso: { equals: 'contatti' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const p = docs[0]
  if (!p?.blocchi || p.blocchi.some((b) => b.blockType === 'sedi')) return
  const arrivare = p.blocchi.find((b) => conTitolo(b, TITOLO_COME_ARRIVARE))
  const r = arrivare && radice(arrivare)
  if (!arrivare || !r) return
  const letto = leggiComeArrivare(r)
  if (letto.sedi.length === 0) return

  const carica = (chiave: keyof typeof FOTO) =>
    foto(payload, ...FOTO[chiave]).catch((e) => {
      payload.logger.error(`Contatti: foto ${chiave} non caricata: ${(e as Error).message}`)
      return null
    })
  const [centrale, incet] = await Promise.all([carica('centrale'), carica('incet')])

  // Testo “Docenti” e il link all'elenco che lo segue diventano un recapito
  const iDocenti = p.blocchi.findIndex((b) => conTitolo(b, 'Docenti'))
  const via = new Set<Blocco>([arrivare])
  if (iDocenti >= 0) {
    via.add(p.blocchi[iDocenti])
    const dopo = p.blocchi[iDocenti + 1]
    if (dopo?.blockType === 'link' && dopo.voci.length === 1) via.add(dopo)
  }

  const recapiti = [
    letto.telefono && {
      etichetta: 'Telefono',
      testo: letto.telefono,
      link: `tel:${letto.telefono.replace(/[^\d+]/g, '')}`,
    },
    letto.peo && { etichetta: 'PEO', testo: letto.peo, link: `mailto:${letto.peo}` },
    letto.pec && { etichetta: 'PEC', testo: letto.pec, link: `mailto:${letto.pec}` },
    iDocenti >= 0 && { etichetta: 'Docenti', testo: 'Elenco docenti', link: PERCORSI.docenti },
  ].filter((x): x is { etichetta: string; testo: string; link: string } => Boolean(x))

  const bloccoSedi = {
    blockType: 'sedi' as const,
    titolo: 'Le sedi',
    foto: centrale,
    voci: letto.sedi,
  }

  const resto = p.blocchi.filter((b) => !via.has(b))
  const modulo = resto.find((b) => b.blockType === 'moduloContatti')
  if (modulo?.blockType === 'moduloContatti' && !modulo.recapiti?.length) {
    modulo.recapiti = recapiti
    modulo.foto = incet
    modulo.didascalia = 'Il cortile coperto della sede Ex-Incet'
    // “Come raggiungere l'Accademia” va accanto al modulo, con un titolo più breve
    if (letto.intro.length)
      modulo.testo = {
        root: { ...r, children: [titoloComeArrivare, ...letto.intro] },
      } as unknown as typeof modulo.testo
  }
  // Ordine: sedi, modulo con i recapiti, poi il resto (uffici…), mappa in fondo
  const ordinati = [
    bloccoSedi,
    ...(modulo ? [modulo] : []),
    ...resto.filter((b) => b !== modulo && b.blockType !== 'mappa'),
    ...resto.filter((b) => b.blockType === 'mappa'),
  ] as Pagina['blocchi']

  await payload.update({
    collection: 'pagine',
    id: p.id,
    data: { blocchi: ordinati },
    depth: 0,
    overrideAccess: true,
    context: { importazione: true, disableRevalidate: true },
  })
  payload.logger.info('Revisione: pagina Contatti con sedi e recapiti.')
}
