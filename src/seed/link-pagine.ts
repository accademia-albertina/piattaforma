import type { Payload } from 'payload'

import type { Navigazione } from '@/payload-types'
import { isTourEsterno, PERCORSI } from '@/lib/percorsi'

/**
 * Indirizzi provvisori del menu → indirizzi veri delle pagine importate dal sito attuale
 * (gli stessi di albertina-academy.it, così i link esterni e i motori di ricerca non si rompono).
 */
export const PERCORSI_PAGINE: Record<string, { url: string; etichetta?: string }> = {
  '/accademia/saluto-del-direttore': { url: '/accademia/il-saluto-del-direttore' },
  '/didattica/offerta-formativa': { url: PERCORSI.scuole, etichetta: 'Scuole' },
  '/studenti/segreteria': { url: '/studente/segreteria-didattica' },
  '/studenti/stage-e-tirocinio': { url: '/studente/stage-tirocinio' },
  '/studenti/modulistica': { url: '/studente/modulistica' },
  '/studenti/tasse': { url: '/studente/tasse' },
  '/studenti/consulta': { url: '/studente/consulta' },
  '/studenti/tesi': { url: '/studente/tesi' },
  '/studenti/borse-di-studio': { url: '/studente/borse-di-studio' },
  '/studenti/sportelli': { url: '/studente/sportelli' },
  '/studenti/tutoraggio-interculturale': { url: '/studente/tutoraggio-interculturale' },
  '/privacy': { url: '/privacy-policy' },
  '/cookie': { url: '/cookie-policy' },
  '/note-legali': { url: '/termini-e-condizioni' },
  '/segnalazioni-accessibilita': { url: '/segnalazioni-di-accessibilita' },
  '/troubleshooting': { url: '/assistenza', etichetta: 'Assistenza' },
}

type Voce = NonNullable<Navigazione['footerLink']>[number]

function sistema(voci: Voce[] | null | undefined) {
  let cambiato = false
  const nuove = (voci ?? []).map((v) => {
    const nuovo =
      v.tipo === 'percorso' &&
      v.url === '/dottorati' &&
      v.etichetta === 'Dottorati Accademia Albertina'
        ? { url: '/dottorati/albertina' }
        : v.tipo === 'percorso' && v.url
          ? PERCORSI_PAGINE[v.url]
          : undefined
    if (!nuovo) return v
    cambiato = true
    return { ...v, url: nuovo.url, etichetta: nuovo.etichetta ?? v.etichetta }
  })
  return { voci: nuove, cambiato }
}

/** Colonne del menu con «Virtual tour» dopo «Storia e sedi», o null se c’è già o manca il gruppo. */
export function conVirtualTour(colonne: Navigazione['colonne']): Navigazione['colonne'] | null {
  const gruppi = (colonne ?? []).flatMap((c) => c.gruppi ?? [])
  const accademia = gruppi.find((g) => g.titolo === 'Accademia')
  if (!accademia || (accademia.voci ?? []).some((v) => v.url === PERCORSI.virtualTour)) return null
  const voci = [...(accademia.voci ?? [])]
  const sedi = voci.findIndex((v) => v.etichetta === 'Storia e sedi')
  voci.splice(sedi + 1 || voci.length, 0, {
    etichetta: 'Virtual tour',
    tipo: 'percorso',
    url: PERCORSI.virtualTour,
  })
  return (colonne ?? []).map((c) => ({
    ...c,
    gruppi: (c.gruppi ?? []).map((g) => (g === accademia ? { ...g, voci } : g)),
  }))
}

const ELENCHI = [
  'footerLink',
  'footerLegale',
  'inEvidenza',
  'serviziSinistra',
  'serviziDestra',
] as const

/** Aggiorna il menu già salvato nel database con gli indirizzi veri delle pagine. */
export async function aggiornaLinkPagine(payload: Payload) {
  const n = await payload.findGlobal({ slug: 'navigazione', depth: 0, overrideAccess: true })
  let cambiato = false
  const colonne = (n.colonne ?? []).map((c) => ({
    ...c,
    gruppi: (c.gruppi ?? []).map((g) => {
      const r = sistema(g.voci)
      cambiato ||= r.cambiato
      return { ...g, voci: r.voci }
    }),
  }))
  const data: Record<string, unknown> = { colonne }
  for (const k of ELENCHI) {
    const r = sistema(n[k] as Voce[] | null | undefined)
    cambiato ||= r.cambiato
    data[k] = r.voci
  }
  // Il Design System sta tra i link in fondo al footer, come sul sito attuale
  const legale = data.footerLegale as Voce[]
  if (!legale.some((v) => v.url === '/design-system')) {
    data.footerLegale = [
      ...legale,
      { etichetta: 'Design System', tipo: 'percorso', url: '/design-system' },
    ]
    cambiato = true
  }
  // Lo Stato del sito (monitoraggio) sta in fondo al footer, dopo il Design System
  const inFondo = data.footerLegale as Voce[]
  if (!inFondo.some((v) => v.url === PERCORSI.statoSito)) {
    data.footerLegale = [
      ...inFondo,
      { etichetta: 'Stato del sito', tipo: 'percorso', url: PERCORSI.statoSito },
    ]
    cambiato = true
  }
  // Il virtual tour ha una pagina sua: la voce entra nel menu Accademia una volta sola, finché
  // nel footer c’è ancora il vecchio link esterno (che poi permalink.ts porta alla pagina).
  const conTour = (n.footerLink ?? []).some((v) => isTourEsterno(v.url ?? ''))
  const colonneTour = conTour ? conVirtualTour(data.colonne as Navigazione['colonne']) : null
  if (colonneTour) {
    data.colonne = colonneTour
    cambiato = true
  }
  // I Crediti chiudono il footer (Fede, 2026-12-23)
  const conStato = data.footerLegale as Voce[]
  if (!conStato.some((v) => v.url === PERCORSI.crediti)) {
    data.footerLegale = [
      ...conStato,
      { etichetta: 'Crediti', tipo: 'percorso', url: PERCORSI.crediti },
    ]
    cambiato = true
  }
  if (!cambiato) return
  await payload.updateGlobal({ slug: 'navigazione', data, overrideAccess: true })
  payload.logger.info('Menu: link alle pagine istituzionali aggiornati.')
}
