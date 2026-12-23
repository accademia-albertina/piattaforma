import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import styles from './Recapiti.module.css'

export type Recapito = {
  etichetta: string
  testo: string
  /** tel:, mailto:, percorso del sito (/…) o indirizzo esterno (https://…). */
  link?: string | null
}

export type RecapitiProps = {
  titolo?: string
  voci: Recapito[]
  /** Testo sotto l'elenco (come arrivare, mezzi pubblici…). */
  children?: ReactNode
}

const esterno = (l: string) => /^https?:\/\//.test(l)

function Valore({ testo, link }: Recapito) {
  if (!link) return <>{testo}</>
  if (link.startsWith('/')) return <Link href={link}>{testo}</Link>
  if (esterno(link))
    return (
      <a href={link} target="_blank" rel="noopener noreferrer">
        {testo}
        <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
        <span className="visually-hidden"> (si apre in una nuova scheda)</span>
      </a>
    )
  return <a href={link}>{testo}</a>
}

/** Recapiti principali (telefono, PEO, PEC…) accanto al modulo della pagina Contatti. */
export function Recapiti({ titolo = 'Recapiti', voci, children }: RecapitiProps) {
  return (
    <div className={styles.recapiti}>
      <h2 className={styles.titolo}>{titolo}</h2>
      <dl className={styles.elenco}>
        {voci.map((v, i) => (
          <div key={`${v.etichetta}-${i}`} className={styles.voce}>
            <dt>{v.etichetta}</dt>
            <dd>
              <Valore {...v} />
            </dd>
          </div>
        ))}
      </dl>
      {children ? <div className={styles.testo}>{children}</div> : null}
    </div>
  )
}
