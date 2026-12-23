'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'

import { consentiCategoria, useConsensoCategoria } from '@/lib/consenso/browser'

import { Button } from '../Button/Button'

import styles from './Consenso.module.css'

export type ContenutoEsternoProps = {
  /** Es. “Google Maps”. */
  servizio: string
  /** Cosa si carica, al singolare: “la mappa”. */
  cosa: string
  /** Testo del pulsante, es. “Mostra la mappa”. */
  azione: string
  children: ReactNode
  /** Mostrato solo finché il contenuto non è aperto, es. il link al servizio in una nuova scheda. */
  alternativa?: ReactNode
  className?: string
}

/**
 * Segnaposto per i contenuti di terze parti (mappe, ecc.): niente richieste a Google finché
 * la persona non lo apre o non ha scelto di mostrare sempre mappe e video. Il clic su
 * “Mostra” vale per questa volta; “Mostra sempre” salva il consenso “Mappe e video”.
 */
export function ContenutoEsterno({
  servizio,
  cosa,
  azione,
  children,
  alternativa,
  className,
}: ContenutoEsternoProps) {
  const { consentito, pronto } = useConsensoCategoria('esterni')
  const [aperto, setAperto] = useState(false)

  if (consentito || aperto) return <>{children}</>

  return (
    <>
      <div className={[styles.segnaposto, className].filter(Boolean).join(' ')}>
        <div className={styles.segnapostoInterno}>
          <p>
            Per mostrare {cosa} carichiamo un contenuto di {servizio}: da quel momento Google può
            usare cookie e ricevere il tuo indirizzo IP.{' '}
            <Link href="/cookie-policy">Cookie policy</Link>
          </p>
          <div className={styles.segnapostoAzioni}>
            <Button variant="primary" onPress={() => setAperto(true)} isDisabled={!pronto}>
              {azione}
            </Button>
            <Button
              variant="ghost"
              onPress={() => consentiCategoria('esterni')}
              isDisabled={!pronto}
            >
              Mostra sempre mappe e video
            </Button>
          </div>
        </div>
      </div>
      {alternativa}
    </>
  )
}
