import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import styles from './SchedaDottorando.module.css'

type Props = {
  nome: string
  href: string
  /** Riga sopra il nome: curriculum o ciclo. */
  dettaglio?: string | null
  progetto?: string | null
  /** Livello del titolo con il nome (h3 dentro un gruppo, h2 da solo). */
  livello?: 2 | 3
}

/**
 * Riga di un dottorando nell'elenco: nome, progetto di ricerca e freccia al profilo.
 * La foto sta solo nel profilo (roadmap, voce 30): nell'elenco conta il progetto.
 */
export function SchedaDottorando({ nome, href, dettaglio, progetto, livello = 3 }: Props) {
  const Titolo = `h${livello}` as const
  return (
    <Link href={href} className={styles.scheda}>
      <div className={styles.testo}>
        {dettaglio ? <p className={styles.dettaglio}>{dettaglio}</p> : null}
        <Titolo className={styles.nome}>{nome}</Titolo>
        {progetto ? <p className={styles.progetto}>{progetto}</p> : null}
      </div>
      <ArrowRight className={styles.freccia} size={20} strokeWidth={1.5} aria-hidden />
    </Link>
  )
}
