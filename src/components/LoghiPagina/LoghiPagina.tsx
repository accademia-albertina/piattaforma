import type { Logo } from '@/lib/loghi-pagine'

import styles from './LoghiPagina.module.css'

type Props = {
  /** Nome della fascia per i lettori di schermo (es. "Programma Erasmus+…"). */
  etichetta: string
  loghi: Logo[]
}

/** Fascia di loghi in fondo a una pagina: programma, finanziatori, organi (es. Erasmus+). */
export function LoghiPagina({ etichetta, loghi }: Props) {
  return (
    <aside className={styles.loghi} aria-label={etichetta}>
      <ul>
        {loghi.map((l) => (
          <li key={l.src}>
            {/* eslint-disable-next-line @next/next/no-img-element -- loghi statici già ottimizzati */}
            <img src={l.src} alt={l.alt} width={l.width} height={l.height} loading="lazy" />
          </li>
        ))}
      </ul>
    </aside>
  )
}
