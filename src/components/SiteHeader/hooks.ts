import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

// Ambienti senza matchMedia (es. jsdom nei test) usano il valore del server.
const supportato = () => typeof window.matchMedia === 'function'

/**
 * Vero quando la media query è soddisfatta. Sul server (e al primo render del client)
 * vale `serverValue`, così l'idratazione non va in conflitto.
 */
export function useMediaQuery(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supportato()) return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => (supportato() ? window.matchMedia(query).matches : serverValue),
    () => serverValue,
  )
}

/**
 * Pixel da scorrere prima che la barra rossa diventi compatta, e sotto cui torna normale.
 * Entrambe oltre la barra dei servizi (36px): la barra rossa è già attaccata in alto e
 * spostarla in su non scopre spazio vuoto sotto.
 */
const SOGLIA = 72
const RITORNO = 44

/** Oltre questo punto la testata sparisce scendendo: prima si è ancora in cima alla pagina. */
const INIZIO = 240
/** Quanto bisogna muoversi perché la testata cambi: ignora i tremolii del dito o del trackpad. */
const SCENDENDO = 24
const SALENDO = 8

/**
 * Stato della testata mentre si scorre.
 * - `compatto`: oltre la soglia l’header si fa più basso (logo più piccolo, meno spazio).
 * - `nascosta`: scendendo sparisce e lascia spazio alla pagina; basta risalire di poco e torna.
 *   Con `ferma` (menu aperto) resta visibile. Quando è nascosta <html> ha
 *   `data-testata-nascosta`: ciò che sta attaccato sotto la testata sale con lei (tokens.css).
 */
export function useTestata(ferma = false): { compatto: boolean; nascosta: boolean } {
  const [compatto, setCompatto] = useState(false)
  const [giu, setGiu] = useState(false)

  useEffect(() => {
    let inAttesa = false
    // Punto da cui si misura il movimento: segue lo scorrimento finché la direzione non cambia
    let appoggio = window.scrollY
    let nascosta = false
    const aggiorna = () => {
      inAttesa = false
      // Isteresi: evita lo sfarfallio quando ci si ferma proprio sulla soglia
      setCompatto((prima) => (prima ? window.scrollY > RITORNO : window.scrollY > SOGLIA))

      // Il rimbalzo di iPhone porta fuori dai limiti della pagina: non è una risalita
      const fondo = document.documentElement.scrollHeight - window.innerHeight
      const y = Math.max(0, Math.min(window.scrollY, fondo))
      if (y < INIZIO) nascosta = false
      else if (!nascosta && y - appoggio > SCENDENDO) nascosta = true
      else if (nascosta && appoggio - y > SALENDO) nascosta = false
      appoggio = nascosta ? Math.max(appoggio, y) : Math.min(appoggio, y)
      if (y < INIZIO) appoggio = y
      setGiu(nascosta)
    }
    const onScroll = () => {
      if (inAttesa) return
      inAttesa = true
      requestAnimationFrame(aggiorna)
    }
    aggiorna()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const nascosta = giu && !ferma
  useEffect(() => {
    document.documentElement.toggleAttribute('data-testata-nascosta', nascosta)
    return () => document.documentElement.removeAttribute('data-testata-nascosta')
  }, [nascosta])

  return { compatto, nascosta }
}
