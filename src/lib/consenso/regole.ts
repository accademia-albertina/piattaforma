/**
 * Consenso ai cookie e ai contenuti di terze parti, senza fornitori esterni (Fede, 2026-12-22).
 * Regole del Garante (Linee guida cookie del 10 giugno 2021, in vigore dal 10 gennaio 2022):
 * - i cookie tecnici non chiedono consenso; tutto il resto parte solo dopo un sì esplicito;
 * - “Rifiuta” è facile quanto “Accetta”, e la X del banner vale come rifiuto;
 * - la scelta (anche il rifiuto) si ricorda e il banner non si ripropone prima di 6 mesi,
 *   a meno che cambino le condizioni (nuovi strumenti o fornitori: si alza VERSIONE_CONSENSO);
 * - le preferenze si cambiano quando si vuole (link “Preferenze cookie” nel footer).
 *
 * Parte “pura”: niente DOM, la usano server, browser e test.
 */

/** Cookie tecnico di prima parte che ricorda le scelte. */
export const COOKIE_CONSENSO = 'albertina-consenso'

/**
 * Alzala quando cambiano categorie, strumenti o fornitori che chiedono consenso: le scelte
 * salvate con una versione diversa non valgono più e il banner ricompare.
 */
export const VERSIONE_CONSENSO = 1

/** Dopo quanti giorni la scelta scade e si chiede di nuovo (6 mesi, minimo del Garante). */
export const GIORNI_CONSENSO = 180

export const CATEGORIE_FACOLTATIVE = ['esterni', 'statistiche'] as const
export type CategoriaFacoltativa = (typeof CATEGORIE_FACOLTATIVE)[number]
export type Scelte = Record<CategoriaFacoltativa, boolean>

export type Consenso = {
  /** VERSIONE_CONSENSO al momento della scelta. */
  v: number
  /** Quando è stata fatta la scelta (ISO): serve a documentarla e a farla scadere. */
  data: string
  scelte: Scelte
}

export const NESSUNA_SCELTA: Scelte = { esterni: false, statistiche: false }
export const TUTTE: Scelte = { esterni: true, statistiche: true }

/**
 * Strumenti di statistica configurati (Google Analytics 4, Microsoft Clarity). Le variabili
 * NEXT_PUBLIC_* sono fissate al momento della build: vuote = strumento spento, niente banner.
 */
export type ServiziStatistica = { ga?: string; clarity?: string }

const ID_GA = /^G-[A-Z0-9]{4,20}$/
const ID_CLARITY = /^[a-z0-9]{6,20}$/

export function serviziStatistica(
  env: { ga?: string | undefined; clarity?: string | undefined } = {
    ga: process.env.NEXT_PUBLIC_GA_ID,
    clarity: process.env.NEXT_PUBLIC_CLARITY_ID,
  },
): ServiziStatistica {
  const ga = env.ga?.trim()
  const clarity = env.clarity?.trim()
  return {
    ...(ga && ID_GA.test(ga) ? { ga } : {}),
    ...(clarity && ID_CLARITY.test(clarity) ? { clarity } : {}),
  }
}

export const statisticheAttive = (s: ServiziStatistica) => Boolean(s.ga || s.clarity)

/**
 * Il banner serve solo se il sito usa strumenti che chiedono consenso a ogni visita (le
 * statistiche). Mappe e video di Google si caricano solo al clic sul loro segnaposto, che è
 * già una scelta esplicita: da soli non giustificano un banner.
 */
export const serveBanner = (s: ServiziStatistica) => statisticheAttive(s)

/** Valore del cookie → consenso, o null se manca, è illeggibile, vecchio o scaduto. */
export function leggiValore(
  valore: string | null | undefined,
  adesso = new Date(),
): Consenso | null {
  if (!valore) return null
  try {
    const dati = JSON.parse(decodeURIComponent(valore)) as Partial<Consenso>
    if (dati?.v !== VERSIONE_CONSENSO || typeof dati.data !== 'string') return null
    const quando = Date.parse(dati.data)
    if (Number.isNaN(quando)) return null
    if (adesso.getTime() - quando > GIORNI_CONSENSO * 86_400_000) return null
    const s = (dati.scelte ?? {}) as Partial<Scelte>
    return {
      v: VERSIONE_CONSENSO,
      data: dati.data,
      scelte: { esterni: s.esterni === true, statistiche: s.statistiche === true },
    }
  } catch {
    return null
  }
}

export function nuovoConsenso(scelte: Scelte, adesso = new Date()): Consenso {
  return {
    v: VERSIONE_CONSENSO,
    data: adesso.toISOString(),
    scelte: { esterni: scelte.esterni === true, statistiche: scelte.statistiche === true },
  }
}

/** Intestazione del cookie (senza dati personali: solo le scelte e la data). */
export function scriviValore(c: Consenso, sicuro: boolean) {
  const valore = encodeURIComponent(JSON.stringify(c))
  return `${COOKIE_CONSENSO}=${valore}; Path=/; Max-Age=${GIORNI_CONSENSO * 86_400}; SameSite=Lax${sicuro ? '; Secure' : ''}`
}

/** Cookie degli strumenti di statistica, da cancellare quando il consenso viene tolto. */
export const COOKIE_STATISTICHE = /^(_ga|_ga_.+|_gid|_gat.*|_clck|_clsk)$/
