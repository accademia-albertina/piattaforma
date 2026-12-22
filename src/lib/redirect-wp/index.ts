/**
 * Indirizzi del sito WordPress attuale (albertina-academy.it) → indirizzi della piattaforma.
 *
 * Al lancio albertina-academy.it punterà qui: chi arriva da un link vecchio, da un preferito o
 * da Google deve finire sulla pagina giusta con un redirect permanente. Nessuno di questi
 * indirizzi (/avviso/…, /corso/…, /docente/…) esiste sulla piattaforma, quindi la regola è già
 * attiva e si prova sull’anteprima. La chiama la pagina generica ([...percorso]) solo quando
 * non trova una pagina con quell’indirizzo.
 *
 * Dati fissi, presi da WordPress il 2026-12-22:
 * - alias-wp.json: i redirect attivi di Rank Math (vecchio indirizzo WP → indirizzo WP);
 * - corsi-wp.json: slug del corso su WP → slug del corso sulla piattaforma, oppure { q } per
 *   aprire l’elenco dei corsi filtrato per titolo quando non c’è un corso corrispondente
 *   (rigenerabile con scripts/wp/redirect-corsi.mjs).
 * Avvisi, trasparenza, scuole e Albertina Press hanno lo stesso slug di WP: si cercano nel
 * database. I docenti passano dagli slug WordPress dei profili (src/seed/docenti-wp.ts).
 */
import { CATEGORIE_AVVISI } from '@/access/avvisi'
import { SEZIONI_ALBO } from '@/lib/albo'
import { PERCORSI, percorsoAvviso, percorsoCorso, percorsoScuola } from '@/lib/percorsi'
import {
  mappaPercorsi,
  nuovoPercorso,
  type MappaPercorsi,
} from '@/lib/wp-import/contenuti/pagine-html'

import ALIAS from './alias-wp.json'
import CORSI from './corsi-wp.json'

/** Collezioni in cui si cerca uno slug arrivato da WordPress. */
export type CollezioneWp = 'avvisi' | 'trasparenza' | 'scuole' | 'pubblicazioni'

/** Restituisce lo slug esistente (fra i candidati) o null. Iniettata per i test. */
export type CercaSlug = (collezione: CollezioneWp, candidati: string[]) => Promise<string | null>

const alias = ALIAS as Record<string, string>
const corsi = CORSI as Record<string, string | { q: string }>

/** Lo slug sulla piattaforma è tagliato a 96 caratteri (src/utilities/slugify.ts). */
const candidati = (slug: string) => [...new Set([slug, slug.slice(0, 96).replace(/-+$/, '')])]

const SEZIONI_ALBO_WP: Record<string, string> = { 'bandi-di-gara-e-avvisi': 'bandi-di-gara' }

/** Pagine di servizio di WordPress senza equivalente diretto. */
const SERVIZIO: Record<string, string> = {
  login: '/area-riservata',
  'registrazione-studente': '/area-riservata',
  'recupero-password': '/area-riservata',
  'wp-login.php': '/area-riservata',
  'wp-admin': '/admin',
  modulistica: '/studente/modulistica',
  guida: '/guide',
  feed: PERCORSI.avvisi,
}

function corso(slug: string, sezione: 'corso' | 'esame' | 'iscrizione-corso') {
  const voce = corsi[slug]
  if (typeof voce === 'string') return percorsoCorso(voce) + (sezione === 'esame' ? '#esami' : '')
  if (voce) return `${PERCORSI.corsi}?${new URLSearchParams({ q: voce.q })}`
  return sezione === 'esame' ? PERCORSI.esami : PERCORSI.corsi
}

let mappa: MappaPercorsi | null = null
async function mappaPagine() {
  if (!mappa) {
    // Import dinamico: legge un file compresso con fs, solo lato server e solo se serve
    const { slugDocentiWp } = await import('@/seed/docenti-wp')
    mappa = mappaPercorsi([], slugDocentiWp())
  }
  return mappa
}

/**
 * Indirizzo nuovo per un percorso di WordPress (segmenti senza barre), o null se non c’è un
 * equivalente (la pagina resta “non trovata”). Non restituisce mai lo stesso percorso.
 */
export async function indirizzoDaWp(
  segmenti: string[],
  cerca: CercaSlug,
  pagine?: MappaPercorsi,
): Promise<string | null> {
  let originale: string
  try {
    originale = segmenti
      .map((s) => decodeURIComponent(s))
      .join('/')
      .toLowerCase()
      .replace(/^\/+|\/+$/g, '')
  } catch {
    return null
  }
  if (!originale) return null
  const p = alias[originale] ?? originale
  const [primo, slug, ...resto] = p.split('/')
  const nuovo = await (async (): Promise<string | null> => {
    if (slug && resto.length === 0) {
      switch (primo) {
        case 'avviso': {
          const s = await cerca('avvisi', candidati(slug))
          return s ? percorsoAvviso(s) : PERCORSI.avvisi
        }
        case 'amm-trasparente': {
          const s = await cerca('trasparenza', candidati(slug))
          return s ? `${PERCORSI.trasparenza}/${s}` : PERCORSI.trasparenza
        }
        case 'scuola': {
          const s = await cerca('scuole', candidati(slug))
          return s ? percorsoScuola(s) : PERCORSI.scuole
        }
        case 'pubblicazione-ap': {
          const s = await cerca('pubblicazioni', candidati(slug))
          return s ? `${PERCORSI.albertinaPress}/${s}` : PERCORSI.albertinaPress
        }
        case 'corso':
        case 'esame':
        case 'iscrizione-corso':
          return corso(slug, primo)
        case 'calendario':
          return slug.includes('esami') ? PERCORSI.esami : PERCORSI.calendari
        case 'categoria':
          return (CATEGORIE_AVVISI as readonly string[]).includes(slug)
            ? `${PERCORSI.avvisi}?categoria=${slug}`
            : PERCORSI.avvisi
        case 'albo': {
          const s = SEZIONI_ALBO_WP[slug] ?? slug
          return (SEZIONI_ALBO as readonly string[]).includes(s)
            ? `${PERCORSI.albo}/${s}`
            : PERCORSI.albo
        }
      }
    }
    if (SERVIZIO[primo]) return SERVIZIO[primo]
    const noto = nuovoPercorso(p, pagine ?? (await mappaPagine()))
    return noto ? `/${noto}` : null
  })()
  return nuovo && nuovo !== `/${originale}` ? nuovo : null
}
