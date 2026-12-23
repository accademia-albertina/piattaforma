import { headers } from 'next/headers'

import { URL_SITO } from '@/lib/seo'
import { basePinacoteca, dominiPinacoteca, RADICE_PINACOTECA } from '@/lib/siti'

/** Indirizzo pubblico della Pinacoteca, per canonical, anteprime social e sitemap. */
export function urlPinacoteca() {
  const [dominio] = dominiPinacoteca()
  return dominio ? `https://${dominio}` : `${URL_SITO}${RADICE_PINACOTECA}`
}

/** Home della Pinacoteca per i link interni: dipende dal dominio da cui si guarda. */
export async function homePinacoteca() {
  return basePinacoteca((await headers()).get('host')) || '/'
}
