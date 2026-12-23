'use client'

import { ArrowUpRight } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { Button } from '../Button/Button'

import styles from './VirtualTour.module.css'

export type VirtualTourProps = {
  /** Indirizzo del tour (deve essere ammesso da frame-src in next.config.ts). */
  src: string
  immagine: StaticImageData
}

/**
 * Virtual tour a 360° dentro la pagina. Si carica solo al clic: sono circa 9 MB, e su telefono
 * il riquadro con la foto lascia scorrere la pagina finché non si decide di entrare.
 */
export function VirtualTour({ src, immagine }: VirtualTourProps) {
  const [attivo, setAttivo] = useState(false)
  const riquadro = useRef<HTMLIFrameElement>(null)

  // Il pulsante sparisce: il focus passa al tour, che si usa anche con le frecce
  useEffect(() => {
    if (attivo) riquadro.current?.focus()
  }, [attivo])

  return (
    <div className={styles.tour}>
      <div className={styles.riquadro}>
        {attivo ? (
          <iframe
            ref={riquadro}
            src={src}
            title="Virtual tour dell’Accademia Albertina"
            allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            <Image
              src={immagine}
              alt=""
              fill
              sizes="(min-width: 82.5rem) 1320px, 100vw"
              className={styles.foto}
              priority
            />
            <div className={styles.invito}>
              <Button variant="light" size="lg" onPress={() => setAttivo(true)}>
                Entra nel tour
              </Button>
              <p>Il tour pesa circa 9 MB: se puoi, usa il Wi-Fi.</p>
            </div>
          </>
        )}
      </div>
      <p className={styles.nota}>
        <a href={src} target="_blank" rel="noopener">
          Apri il tour a tutta pagina
          <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
          <span className="visually-hidden"> (si apre in una nuova scheda)</span>
        </a>
      </p>
    </div>
  )
}
