/**
 * Due siti nella stessa applicazione: Accademia e Pinacoteca (Fede, 2026-12-23).
 * Parte “pura”, usata da proxy, pagine e test: dal dominio richiesto si ricava il sito.
 */

/** Cartella delle pagine della Pinacoteca in src/app; con un dominio proprio non si vede. */
export const RADICE_PINACOTECA = '/pinacoteca'

/** File di public/ e di Next comuni ai due siti: passano così come sono. */
const COMUNI = /^\/(?:_next|fonts|brand)\//

const senzaPorta = (host: string | null | undefined) =>
  (host ?? '').trim().toLowerCase().replace(/:\d+$/, '')

/** Domini della Pinacoteca: il primo è il principale. */
export const dominiPinacoteca = (valore = process.env.PINACOTECA_DOMINI): string[] =>
  (valore ?? '').split(',').map(senzaPorta).filter(Boolean)

export const eDominioPinacoteca = (
  host: string | null | undefined,
  domini: string[] = dominiPinacoteca(),
) => domini.includes(senzaPorta(host))

/** Prefisso dei link interni: vuoto sul dominio della Pinacoteca, /pinacoteca in anteprima. */
export const basePinacoteca = (host: string | null | undefined, domini?: string[]) =>
  eDominioPinacoteca(host, domini) ? '' : RADICE_PINACOTECA

/** In anteprima e in sviluppo la Pinacoteca si vede anche senza un dominio proprio. */
export const inAnteprima = () =>
  Boolean(process.env.ANTEPRIMA_PASSWORD) || process.env.NODE_ENV !== 'production'

/** Home della Pinacoteca per la barra dell’Accademia; assente finché il sito non è visibile. */
export function linkPinacoteca(domini = dominiPinacoteca(), anteprima = inAnteprima()) {
  if (domini[0]) return `https://${domini[0]}`
  return anteprima ? RADICE_PINACOTECA : undefined
}

/** Indirizzi del sito WordPress della Pinacoteca → pagine nuove. */
const VECCHI: Record<string, string> = {
  '/home': '/',
  '/prezzi': '/visita',
  '/organizzazione': '/la-pinacoteca',
  '/la-nostra-storia': '/la-pinacoteca',
  '/collezione-permanente': '/collezione',
  '/i-cartoni-gaudenziani': '/cartoni-gaudenziani',
  '/visite-guidate-e-attivita-didattiche': '/scuole-e-famiglie',
  '/rivelazioni-e-confronti-tra-i-tesori-dellalbertina': '/mostre/rivelazioni-e-confronti',
  '/oscar-piattella-il-respiro-della-luce': '/mostre/oscar-piattella-il-respiro-della-luce',
  '/world-press-photo': '/mostre/world-press-photo',
  '/la_musica_della_luce': '/mostre/la-musica-della-luce',
  '/i-workshop-di-disegno-e-di-pittura': '/mostre/workshop-di-pittura-per-adulti',
  '/la-presentazione-di-un-nuovo-restauro': '/approfondimenti/esau-e-giacobbe-un-restauro',
  '/incisione': '/approfondimenti/le-tecniche-dell-incisione',
  '/portfolio-item/giovan-pietro-rizzoli-detto-giampietrino': '/collezione/giampietrino',
  '/portfolio-item/gregorio-preti-mattia-preti': '/collezione/gregorio-e-mattia-preti',
}

const daVecchioIndirizzo = (percorso: string) =>
  VECCHI[percorso] ??
  percorso.match(/^\/portfolio-item\/([\w-]+)$/)?.[1].replace(/^/, '/collezione/')

export type Esito = { tipo: 'avanti' } | { tipo: 'redirect' | 'riscrivi'; verso: string }

export function smista({
  host,
  percorso,
  anteprima,
  domini = dominiPinacoteca(),
}: {
  host: string | null | undefined
  percorso: string
  /** Vero in anteprima e in sviluppo: /pinacoteca si vede anche senza dominio. */
  anteprima: boolean
  domini?: string[]
}): Esito {
  const dentro = percorso === RADICE_PINACOTECA || percorso.startsWith(`${RADICE_PINACOTECA}/`)
  // Una sola barra iniziale: "//altro.it" diventerebbe un redirect verso un altro sito
  const resto = percorso.slice(RADICE_PINACOTECA.length).replace(/^\/*/, '/')

  if (eDominioPinacoteca(host, domini)) {
    if (COMUNI.test(percorso)) return { tipo: 'avanti' }
    const senzaBarra = percorso.replace(/(.)\/+$/, '$1')
    const nuovo = daVecchioIndirizzo(senzaBarra)
    const pulito = nuovo ?? (dentro ? resto : percorso)
    if (senzaPorta(host) !== domini[0])
      return { tipo: 'redirect', verso: `https://${domini[0]}${pulito}` }
    if (nuovo || dentro) return { tipo: 'redirect', verso: pulito }
    return {
      tipo: 'riscrivi',
      verso: percorso === '/' ? RADICE_PINACOTECA : `${RADICE_PINACOTECA}${percorso}`,
    }
  }

  if (!dentro || anteprima) return { tipo: 'avanti' }
  if (domini[0]) return { tipo: 'redirect', verso: `https://${domini[0]}${resto}` }
  return { tipo: 'riscrivi', verso: '/pagina-non-trovata' }
}
