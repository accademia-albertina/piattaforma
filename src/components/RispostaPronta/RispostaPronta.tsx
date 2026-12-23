import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { Testo } from '@/components/Testo/Testo'
import { PERCORSI } from '@/lib/percorsi'
import type { Domanda } from '@/payload-types'

import styles from './RispostaPronta.module.css'

export type RispostaProntaProps = {
  domanda: string
  href: string
  risposta: Domanda['risposta']
}

/** In cima ai risultati della ricerca: la domanda frequente che risponde a ciò che si è scritto. */
export function RispostaPronta({ domanda, href, risposta }: RispostaProntaProps) {
  return (
    <section className={styles.riquadro} aria-labelledby="risposta-pronta">
      <p className={styles.etichetta}>Dalle domande frequenti</p>
      <h2 id="risposta-pronta" className={styles.domanda}>
        <Link href={href}>{domanda}</Link>
      </h2>
      <Testo data={risposta} />
      <Link href={PERCORSI.domande} className={styles.tutte}>
        Tutte le domande frequenti
        <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
      </Link>
    </section>
  )
}
