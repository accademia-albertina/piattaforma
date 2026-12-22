'use client'

import { MessageSquareWarning } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { PERCORSI, percorsoSegnala } from '@/lib/percorsi'

import styles from './SegnalaPagina.module.css'

/**
 * Riga in fondo a ogni pagina del sito, sopra il footer: porta a “Segnala un problema” con la
 * pagina già compilata (come il modulo in fondo alle pagine del sito WordPress).
 */
export function SegnalaPagina({ percorso }: { percorso?: string }) {
  const attuale = usePathname()
  const qui = percorso ?? attuale
  if (!qui || qui.startsWith(PERCORSI.segnalaProblema)) return null
  return (
    <aside className={`${styles.fascia} non-stampare`} aria-label="Segnalazioni">
      <div className={`container ${styles.dentro}`}>
        <p>Hai trovato un errore o qualcosa che non funziona in questa pagina?</p>
        <Link href={percorsoSegnala(qui)} className={styles.link}>
          <MessageSquareWarning size={18} strokeWidth={1.5} aria-hidden />
          Segnala un problema
        </Link>
      </div>
    </aside>
  )
}
