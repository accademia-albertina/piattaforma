'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'

import type { TitoloIndice } from '@/lib/indice-pagina'

import styles from './IndicePagina.module.css'

type Props = { titoli: TitoloIndice[] }

/**
 * "In questa pagina": indice dei titoli di una pagina lunga. Da computer è una colonna a destra
 * che resta visibile mentre si scorre e segna la sezione che si sta leggendo; da telefono è un
 * menu a tendina chiuso sotto la testata (le due versioni non sono mai visibili insieme).
 */
export function IndicePagina({ titoli }: Props) {
  const [attivo, setAttivo] = useState<string | null>(null)

  useEffect(() => {
    const elementi = titoli
      .map((t) => document.getElementById(t.id))
      .filter((e): e is HTMLElement => Boolean(e))
    if (!elementi.length) return
    // La sezione attiva è l'ultimo titolo passato sopra la metà alta dello schermo
    // Si misura a ogni scorrimento (una volta per fotogramma): con un salto lungo, es. “Torna
    // su”, un IntersectionObserver sui soli titoli non si accorge del cambio.
    let fotogramma = 0
    const aggiorna = () => {
      fotogramma = 0
      const soglia = window.innerHeight * 0.35
      let corrente = elementi[0].id
      for (const e of elementi) if (e.getBoundingClientRect().top <= soglia) corrente = e.id
      setAttivo(corrente)
    }
    const richiedi = () => {
      if (!fotogramma) fotogramma = requestAnimationFrame(aggiorna)
    }
    richiedi()
    window.addEventListener('scroll', richiedi, { passive: true })
    window.addEventListener('resize', richiedi)
    return () => {
      cancelAnimationFrame(fotogramma)
      window.removeEventListener('scroll', richiedi)
      window.removeEventListener('resize', richiedi)
    }
  }, [titoli])

  const voci = (
    <ol>
      {titoli.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} aria-current={attivo === t.id ? 'location' : undefined}>
            {t.testo}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <>
      <nav className={styles.colonna} aria-labelledby="indice-pagina-titolo">
        <h2 id="indice-pagina-titolo" className={styles.titolo}>
          In questa pagina
        </h2>
        {voci}
      </nav>
      <details className={styles.tendina}>
        <summary>
          In questa pagina
          <ChevronDown size={18} strokeWidth={1.5} aria-hidden className={styles.freccia} />
        </summary>
        <nav aria-label="In questa pagina">{voci}</nav>
      </details>
    </>
  )
}
