'use client'

import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components'

import styles from './SfogliaSlide.module.css'

export type Slide = {
  /** Indirizzo dell'immagine della slide (16:9). */
  src: string
  /** Altre misure della stessa immagine (srcset), così il browser sceglie quella nitida per lo schermo. */
  srcSet?: string
  /** Titolo della slide: testo alternativo dell'immagine. */
  titolo: string
  /** Testo completo della slide, per chi non vede l'immagine o vuole copiarlo. */
  testo: string
}

type Props = {
  slides: Slide[]
  /** Nome della presentazione, per lo screen reader. */
  titolo: string
}

/** La slide occupa la larghezza dello schermo; a schermo intero può superare il contenitore. */
const MISURE = '100vw'

/** Numero della slide nell'indirizzo (#12), così si può condividere una slide precisa. */
const leggiHash = () => window.location.hash
const hashServer = () => ''
function ascoltaHash(avvisa: () => void) {
  window.addEventListener('hashchange', avvisa)
  return () => window.removeEventListener('hashchange', avvisa)
}

function indiceDaHash(hash: string, totale: number): number {
  const n = Number.parseInt(hash.slice(1), 10)
  return Number.isFinite(n) && n >= 1 && n <= totale ? n - 1 : 0
}

/**
 * Presentazione sfogliabile: una slide alla volta, con pulsanti, frecce della tastiera sui
 * comandi (← → Inizio Fine), schermo intero e testo della slide sotto l'immagine.
 */
export function SfogliaSlide({ slides, titolo }: Props) {
  const hash = useSyncExternalStore(ascoltaHash, leggiHash, hashServer)
  const [schermoIntero, setSchermoIntero] = useState(false)
  const cornice = useRef<HTMLDivElement>(null)
  const totale = slides.length
  const indice = indiceDaHash(hash, totale)
  const slide = slides[indice]

  useEffect(() => {
    const alCambio = () => setSchermoIntero(document.fullscreenElement === cornice.current)
    document.addEventListener('fullscreenchange', alCambio)
    return () => document.removeEventListener('fullscreenchange', alCambio)
  }, [])

  // Carica in anticipo la slide successiva, così il passaggio è immediato
  useEffect(() => {
    const prossima = slides[indice + 1]
    if (!prossima) return
    const immagine = new window.Image()
    if (prossima.srcSet) {
      immagine.sizes = MISURE
      immagine.srcset = prossima.srcSet
    }
    immagine.src = prossima.src
  }, [indice, slides])

  const vai = useCallback(
    (n: number) => {
      const nuovo = Math.min(Math.max(n, 0), totale - 1)
      // replaceState non aggiunge una voce alla cronologia per ogni slide
      window.history.replaceState(null, '', `#${nuovo + 1}`)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    },
    [totale],
  )

  // Frecce della tastiera quando il fuoco è sui comandi della presentazione
  useEffect(() => {
    const nodo = cornice.current
    if (!nodo) return
    const tasti = (e: KeyboardEvent) => {
      const destinazioni: Record<string, number> = {
        ArrowRight: indice + 1,
        ArrowLeft: indice - 1,
        PageDown: indice + 1,
        PageUp: indice - 1,
        Home: 0,
        End: totale - 1,
      }
      const destinazione = destinazioni[e.key]
      if (destinazione === undefined) return
      e.preventDefault()
      vai(destinazione)
    }
    nodo.addEventListener('keydown', tasti)
    return () => nodo.removeEventListener('keydown', tasti)
  }, [indice, totale, vai])

  const cambiaSchermo = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void cornice.current?.requestFullscreen?.()
  }

  if (!slide) return null

  return (
    <section className={styles.sfoglia} aria-roledescription="presentazione" aria-label={titolo}>
      <div ref={cornice} className={styles.cornice}>
        <div
          className={styles.schermo}
          role="group"
          aria-roledescription="slide"
          aria-label={`${indice + 1} di ${totale}: ${slide.titolo}`}
        >
          {/* Immagini statiche già ottimizzate (AVIF): niente elaborazione sul server */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.src}
            srcSet={slide.srcSet}
            sizes={slide.srcSet ? MISURE : undefined}
            alt={slide.titolo}
            width={2880}
            height={1620}
            className={styles.immagine}
          />
        </div>

        <div className={styles.comandi}>
          <Button
            className={styles.comando}
            onPress={() => vai(indice - 1)}
            isDisabled={indice === 0}
            aria-label="Slide precedente"
          >
            <ChevronLeft size={22} strokeWidth={1.5} aria-hidden />
          </Button>
          <p className={styles.contatore} aria-live="polite">
            {indice + 1} <span aria-hidden="true">/</span>
            <span className="visually-hidden">di</span> {totale}
          </p>
          <Button
            className={styles.comando}
            onPress={() => vai(indice + 1)}
            isDisabled={indice === totale - 1}
            aria-label="Slide successiva"
          >
            <ChevronRight size={22} strokeWidth={1.5} aria-hidden />
          </Button>
          <Button
            className={`${styles.comando} ${styles.schermoIntero}`}
            onPress={cambiaSchermo}
            aria-label={schermoIntero ? 'Esci dallo schermo intero' : 'Schermo intero'}
          >
            {schermoIntero ? (
              <Minimize2 size={20} strokeWidth={1.5} aria-hidden />
            ) : (
              <Maximize2 size={20} strokeWidth={1.5} aria-hidden />
            )}
          </Button>
        </div>
        <div
          className={styles.avanzamento}
          role="presentation"
          style={{ transform: `scaleX(${(indice + 1) / totale})` }}
        />
      </div>

      <Disclosure className={styles.testo}>
        <Heading level={2} className={styles.titoloTesto}>
          <Button slot="trigger" className={styles.apriTesto}>
            Testo della slide
          </Button>
        </Heading>
        <DisclosurePanel>
          <p className={styles.trascrizione}>{slide.testo}</p>
        </DisclosurePanel>
      </Disclosure>
    </section>
  )
}
