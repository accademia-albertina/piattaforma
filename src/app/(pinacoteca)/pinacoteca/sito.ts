import type { Metadata } from 'next'
import { headers } from 'next/headers'

import { URL_SITO } from '@/lib/seo'
import { basePinacoteca, dominiPinacoteca, RADICE_PINACOTECA } from '@/lib/siti'

/** Indirizzo pubblico della Pinacoteca, per canonical, anteprime social e sitemap. */
export function urlPinacoteca() {
  const [dominio] = dominiPinacoteca()
  return dominio ? `https://${dominio}` : `${URL_SITO}${RADICE_PINACOTECA}`
}

/** Prefisso dei link interni: vuoto sul dominio della Pinacoteca, /pinacoteca in anteprima. */
export async function radicePinacoteca() {
  return basePinacoteca((await headers()).get('host'))
}

export async function homePinacoteca() {
  return (await radicePinacoteca()) || '/'
}

/** Titolo, descrizione e indirizzo canonico di una pagina interna. */
export function metadatiPagina(percorso: string, title: string, description: string): Metadata {
  const url = `${urlPinacoteca()}${percorso}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  }
}
