import Link from 'next/link'

import { evidenzia, type Risultato } from '@/lib/ricerca-testo'
import { formatData } from '@/utilities/format'

import styles from './ElencoRisultati.module.css'

export type ElencoRisultatiProps = {
  risultati: Risultato[]
  /** Testo cercato: le parole trovate sono evidenziate nel titolo. */
  q: string
  /** Livello dei titoli dei risultati (h2 sotto l'h1, h3 dentro un gruppo). */
  headingLevel?: 2 | 3
  /** Mostra il tipo di contenuto sopra il titolo (nella vista con tutti i tipi mescolati). */
  etichette?: Partial<Record<Risultato['tipo'], string>>
}

function Evidenziato({ testo, q }: { testo: string; q: string }) {
  return evidenzia(testo, q).map((p, i) =>
    p.trovato ? (
      <mark key={i} className={styles.trovato}>
        {p.testo}
      </mark>
    ) : (
      p.testo
    ),
  )
}

/** Elenco dei risultati della ricerca interna: titolo, data o tipo, una riga di dettaglio. */
export function ElencoRisultati({
  risultati,
  q,
  headingLevel = 3,
  etichette,
}: ElencoRisultatiProps) {
  const Titolo = `h${headingLevel}` as const
  return (
    <ul className={styles.elenco}>
      {risultati.map((r) => {
        const meta = [etichette?.[r.tipo], r.data ? formatData(r.data) : null].filter(Boolean)
        return (
          <li key={`${r.tipo}-${r.href}`} className={styles.risultato}>
            {meta.length > 0 ? <p className={styles.meta}>{meta.join(' · ')}</p> : null}
            <Titolo className={styles.titolo}>
              <Link href={r.href} className={styles.link}>
                <Evidenziato testo={r.titolo} q={q} />
              </Link>
            </Titolo>
            {r.dettaglio ? (
              <p className={styles.dettaglio}>
                <Evidenziato testo={r.dettaglio} q={q} />
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
