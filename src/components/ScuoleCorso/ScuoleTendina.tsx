'use client'

import type { ReactNode } from 'react'
import { Button, Disclosure, DisclosurePanel } from 'react-aria-components'

import styles from './ScuoleCorso.module.css'

type Props = {
  /** Icone mostrate a tendina chiusa (decorative). */
  icone: ReactNode
  /** Elenco delle scuole con il nome, mostrato a tendina aperta. */
  children: ReactNode
  numero: number
}

/**
 * Da telefono, con più scuole: a tendina chiusa solo le icone e la freccia, aperta l'elenco con i
 * nomi interi (Fede 2026-12-22: la scheda del corso si allungava troppo).
 */
export function ScuoleTendina({ icone, children, numero }: Props) {
  return (
    <Disclosure className={styles.tendina}>
      <Button slot="trigger" className={styles.apri}>
        <span className={styles.iconeChiuse}>{icone}</span>
        <span className="visually-hidden">{numero} scuole</span>
        <svg
          className={styles.freccia}
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </Button>
      <DisclosurePanel>{children}</DisclosurePanel>
    </Disclosure>
  )
}
