import type { Metadata } from 'next'

import type { Media } from '@/payload-types'
import { srcImmagine } from '@/utilities/srcImmagine'
import { tronca } from '@/utilities/lexicalText'

/**
 * Titoli, descrizioni e anteprime social delle pagine pubbliche.
 *
 * Next sostituisce per intero `openGraph` quando una pagina lo definisce (non lo unisce a
 * quello del layout): per non perdere immagine, nome del sito e lingua usa sempre `metadati()`.
 */

export const NOME_SITO = 'Accademia Albertina di Belle Arti di Torino'

export const DESCRIZIONE_SITO =
  'Accademia di Belle Arti di Torino dal 1678: corsi di Laurea e Laurea Magistrale, ammissioni, avvisi, orari e servizi per gli studenti.'

export const URL_SITO = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
)

/** Indirizzo completo di una pagina del sito: sitemap e dati strutturati non accettano i relativi. */
export const urlAssoluto = (percorso: string) =>
  percorso === '/' ? `${URL_SITO}/` : `${URL_SITO}${percorso}`

/** Google mostra circa 155-160 caratteri: oltre taglia a metà frase. */
export const LUNGHEZZA_DESCRIZIONE = 160

/**
 * Prima descrizione che dice davvero qualcosa. Molti testi cominciano (e finiscono) con un titolo
 * come "PROGRAMMA" o "Curriculum vitae (PDF)": sotto i 50 caratteri si passa alla successiva.
 */
export const descrizioneUtile = (...testi: (string | null | undefined)[]) =>
  testi.find((t) => t && t.trim().length >= 50) ?? testi.at(-1)

type Immagine = { url: string; width?: number | null; height?: number | null; alt?: string | null }

const IMMAGINE_PREDEFINITA = {
  url: '/brand/anteprima-social.jpg',
  width: 1200,
  height: 630,
  alt: NOME_SITO,
}

/** Parti comuni a tutte le anteprime social; il layout le usa da sole. */
export const OPEN_GRAPH_BASE = {
  type: 'website',
  locale: 'it_IT',
  siteName: NOME_SITO,
  images: [IMMAGINE_PREDEFINITA],
} satisfies Metadata['openGraph']

/** File del pannello come immagine social; null se manca, non è una foto o è troppo piccolo. */
export function immagineSocial(m: number | Media | null | undefined): Immagine | null {
  if (typeof m !== 'object' || !m?.url || !m.width || !m.height) return null
  if (!m.mimeType?.startsWith('image/') || m.mimeType === 'image/svg+xml') return null
  // Sotto i 200 px Facebook e WhatsApp scartano l'immagine
  if (m.width < 200 || m.height < 200) return null
  return { url: srcImmagine(m.url), width: m.width, height: m.height, alt: m.alt }
}

export function metadati({
  titolo,
  descrizione,
  percorso,
  immagine,
  pubblicatoIl,
  modificatoIl,
  bozza,
}: {
  titolo: string
  descrizione?: string | null
  percorso: string
  immagine?: Immagine | null
  /** Solo per gli avvisi: l'anteprima diventa quella di un articolo, con la data. */
  pubblicatoIl?: string
  modificatoIl?: string
  /** Bozza vista dal pannello: fuori dai motori di ricerca. */
  bozza?: boolean
}): Metadata {
  const description = tronca(
    descrizione?.replace(/\s+/g, ' ').trim() || DESCRIZIONE_SITO,
    LUNGHEZZA_DESCRIZIONE,
  )
  const foto = immagine
    ? {
        url: immagine.url,
        ...(immagine.width && immagine.height
          ? { width: immagine.width, height: immagine.height }
          : {}),
        alt: immagine.alt || titolo,
      }
    : IMMAGINE_PREDEFINITA
  // Ritratti e copertine sono verticali: nel riquadro largo verrebbero tagliati
  const larga = !foto.width || !foto.height || foto.width > foto.height
  return {
    title: titolo,
    description,
    alternates: { canonical: percorso },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      ...(pubblicatoIl
        ? { type: 'article', publishedTime: pubblicatoIl, modifiedTime: modificatoIl }
        : {}),
      url: percorso,
      title: titolo,
      description,
      images: [foto],
    },
    twitter: { card: larga ? 'summary_large_image' : 'summary' },
    ...(bozza ? { robots: { index: false } } : {}),
  }
}
