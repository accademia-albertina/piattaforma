'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import { Button as AriaButton } from 'react-aria-components'

import { Button } from '../Button/Button'

import styles from './Consenso.module.css'

export type BannerCookieProps = {
  /** Nomi degli strumenti di statistica attivi, es. ['Google Analytics', 'Microsoft Clarity']. */
  strumenti: string[]
  onAccetta: () => void
  onRifiuta: () => void
  onPersonalizza: () => void
}

/**
 * Banner dei cookie (Garante, linee guida 2021): Accetta e Rifiuta con lo stesso peso, la X
 * vale come rifiuto, link alla Cookie policy e alle scelte per categoria. Non blocca la pagina.
 * Fondo scuro come il footer (e come il banner del sito WordPress, scelta di Fede 2026-12-22).
 */
export function BannerCookie({ strumenti, onAccetta, onRifiuta, onPersonalizza }: BannerCookieProps) {
  const elenco = strumenti.length ? ` (${strumenti.join(' e ')})` : ''
  return (
    <section className={styles.banner} aria-labelledby="banner-cookie-titolo" data-banner-cookie>
      <div className={`container ${styles.bannerInterno}`}>
        <div className={styles.bannerTesto}>
          <h2 id="banner-cookie-titolo" className={styles.bannerTitolo}>
            Cookie e statistiche
          </h2>
          <p>
            Usiamo solo i cookie tecnici necessari al sito. Con il tuo consenso useremo anche
            strumenti di statistica{elenco} per capire come migliorarlo e mostreremo mappe e video
            di Google senza chiedertelo ogni volta. Puoi cambiare idea quando vuoi da “Preferenze
            cookie”, in fondo a ogni pagina. <Link href="/cookie-policy">Cookie policy</Link>
          </p>
        </div>
        <div className={styles.bannerAzioni}>
          <Button variant="light" onPress={onRifiuta}>
            Rifiuta
          </Button>
          <Button variant="light" onPress={onAccetta}>
            Accetta
          </Button>
          <Button variant="ghost" onPress={onPersonalizza} className={styles.personalizza}>
            Scegli cosa attivare
          </Button>
        </div>
        <AriaButton
          className={styles.chiudi}
          onPress={onRifiuta}
          aria-label="Chiudi e rifiuta i cookie facoltativi"
        >
          <X size={20} strokeWidth={1.75} aria-hidden />
        </AriaButton>
      </div>
    </section>
  )
}
