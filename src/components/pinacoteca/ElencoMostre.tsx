import { ArrowUpRight } from 'lucide-react'

import { ETICHETTE_STATO, type Mostra, ordinaMostre, periodoMostra } from '@/lib/mostre'

import styles from './ElencoMostre.module.css'

/** Mostre in ordine di interesse per chi visita; lo stato si aggiorna da solo con le date. */
export function ElencoMostre({
  mostre,
  oggi,
  radice,
}: {
  mostre: Mostra[]
  oggi: string
  /** Indirizzo dell’elenco: i titoli portano a <radice>/<slug>. */
  radice?: string
}) {
  return (
    <ul className={styles.elenco}>
      {ordinaMostre(mostre, oggi).map((m) => (
        <li key={m.titolo} data-stato={m.stato}>
          <p className={styles.quando}>
            <span className={styles.stato}>{ETICHETTE_STATO[m.stato]}</span>
            {periodoMostra(m)}
          </p>
          <div>
            <h3>{radice && m.slug ? <a href={`${radice}/${m.slug}`}>{m.titolo}</a> : m.titolo}</h3>
            <p>{m.testo}</p>
          </div>
          <div className={styles.dove}>
            {m.luogo && <p>{m.luogo}</p>}
            {m.href && (
              <a href={m.href} target="_blank" rel="noopener noreferrer">
                Sito della mostra
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />
                <span className="visually-hidden">: {m.titolo} (si apre in una nuova scheda)</span>
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
