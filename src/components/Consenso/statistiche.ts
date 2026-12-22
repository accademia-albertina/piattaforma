'use client'

/**
 * Carica Google Analytics 4 e Microsoft Clarity SOLO dopo il consenso alle statistiche.
 * Prima del consenso nessuno script, nessuna richiesta, nessun cookie (nemmeno i “ping”
 * senza cookie della modalità di consenso di Google: è la scelta più prudente).
 * Al ritiro del consenso: segnali “denied” ai due strumenti e cookie cancellati.
 */
import type { ServiziStatistica } from '@/lib/consenso/regole'

type Finestra = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] }
  [k: `ga-disable-${string}`]: boolean | undefined
}

const caricati = new Set<string>()

function script(src: string, id: string) {
  if (document.getElementById(id)) return
  const s = document.createElement('script')
  s.id = id
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

function avviaGa(id: string) {
  const w = window as unknown as Finestra
  w[`ga-disable-${id}`] = false
  if (!caricati.has('ga')) {
    w.dataLayer = w.dataLayer || []
    // gtag vuole proprio l'oggetto `arguments`
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments)
    }
    // Modalità di consenso v2: niente pubblicità, solo statistiche (il sì c'è già)
    w.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
    })
    w.gtag('js', new Date())
    w.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 180 * 24 * 60 * 60,
    })
    script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`, 'stat-ga')
    caricati.add('ga')
  } else {
    w.gtag?.('consent', 'update', { analytics_storage: 'granted' })
  }
}

function avviaClarity(id: string) {
  const w = window as unknown as Finestra
  if (!caricati.has('clarity')) {
    const coda: unknown[] = []
    const clarity = ((...args: unknown[]) => {
      coda.push(args)
    }) as Finestra['clarity'] & object
    clarity.q = coda
    w.clarity = w.clarity || clarity
    script(`https://www.clarity.ms/tag/${encodeURIComponent(id)}`, 'stat-clarity')
    caricati.add('clarity')
  }
  // Consenso API v2 di Clarity: obbligatoria per i visitatori europei dal 31/10/2025
  w.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
}

export function applicaStatistiche(servizi: ServiziStatistica, consentito: boolean) {
  const w = window as unknown as Finestra
  if (consentito) {
    if (servizi.ga) avviaGa(servizi.ga)
    if (servizi.clarity) avviaClarity(servizi.clarity)
    return
  }
  if (servizi.ga) {
    w[`ga-disable-${servizi.ga}`] = true
    w.gtag?.('consent', 'update', { analytics_storage: 'denied' })
  }
  if (servizi.clarity && caricati.has('clarity'))
    w.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
}
