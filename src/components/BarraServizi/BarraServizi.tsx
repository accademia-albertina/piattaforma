import type { VoceMenu } from '@/lib/navigazione'

import { MenuLink } from '../MenuLink/MenuLink'

import styles from './BarraServizi.module.css'

export type DueSiti = {
  attuale: 'accademia' | 'pinacoteca'
  /** Home dell’Accademia. */
  accademia: string
  /** Home della Pinacoteca. */
  pinacoteca: string
}

export type BarraServiziProps = {
  /** Passaggio fra i due siti: prende il posto a sinistra. Se assente la barra ha solo i servizi. */
  siti?: DueSiti
  sinistra?: VoceMenu[]
  destra: VoceMenu[]
}

/**
 * L’unica barra rosso scuro in cima, uguale nei due siti (Fede, 2026-12-23: mai due barre
 * una sopra l’altra). A sinistra si passa da un sito all’altro, a destra ci sono i servizi.
 */
export function BarraServizi({ siti, sinistra = [], destra }: BarraServiziProps) {
  const voci = (elenco: VoceMenu[], classe = '') => (
    <ul className={`${styles.elenco} ${classe}`}>
      {elenco.map((v) => (
        <li key={v.href}>
          <MenuLink voce={v} />
        </li>
      ))}
    </ul>
  )
  const sito = (nome: DueSiti['attuale'], label: string) => (
    <li>
      {/* Link normali: si cambia sito, di solito anche dominio */}
      <a href={siti![nome]} aria-current={siti!.attuale === nome ? 'true' : undefined}>
        {label}
      </a>
    </li>
  )

  return (
    <div className={styles.barra}>
      <div className={`container ${styles.riga}`}>
        {siti ? (
          <nav aria-label="Siti dell’Accademia">
            <ul className={`${styles.elenco} ${styles.siti}`}>
              {sito('accademia', 'Accademia')}
              {sito('pinacoteca', 'Pinacoteca')}
            </ul>
          </nav>
        ) : null}
        <nav
          aria-label="Servizi"
          className={styles.servizi}
          data-con-siti={siti ? true : undefined}
        >
          {sinistra.length ? voci(sinistra, styles.secondarie) : null}
          {voci(destra, styles.principali)}
        </nav>
      </div>
    </div>
  )
}
