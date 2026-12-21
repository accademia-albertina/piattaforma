import { IconaScuola } from '../IconaScuola/IconaScuola'

import styles from './ScuoleCorso.module.css'

/** Nomi corti per la colonna della tabella; il nome intero resta al passaggio. */
const NOMI_BREVI: Record<string, string> = {
  'comunicazione-e-valorizzazione-del-patrimonio-artistico-contemporaneo': 'Comunicazione',
  'didattica-dellarte': 'Didattica',
  'progettazione-artistica-per-limpresa': 'Progettazione',
  'nuove-tecnologie-dellarte': 'Nuove tecnologie',
  'cinema-fotografia-e-audiovisivo': 'Cinema',
}

export type ScuolaBreve = { id: number | string; nome: string; slug?: string | null }

type Props = {
  scuole: ScuolaBreve[]
  /** Numero di scuole dell'Accademia: se il corso è in tutte si scrive “Tutte le scuole”. */
  totale?: number
  /** Icone mostrate da computer prima di “+N” (da telefono si vedono tutte, con il nome). */
  max?: number
  /** Fino a quante scuole si scrive anche il nome accanto all'icona, da computer. */
  conNome?: number
}

/**
 * Scuole di un corso con le icone ufficiali (Fede 2026-11-18: dove si parla di scuole, le icone).
 * Da computer icona e nome corto se le scuole sono poche, altrimenti solo le icone (nome al
 * passaggio e per i lettori di schermo); da telefono, dove la tabella diventa una scheda, icona e
 * nome intero una sotto l'altra.
 */
export function ScuoleCorso({ scuole, totale, max = 4, conNome = 2 }: Props) {
  if (!scuole.length) return <span className={styles.vuoto}>–</span>
  if (totale && scuole.length >= totale) return <span>Tutte le scuole</span>
  const altre = scuole.length - max
  return (
    <ul className={`${styles.elenco} ${scuole.length <= conNome ? styles.conNome : ''}`}>
      {scuole.map((s, i) => (
        <li key={s.id} title={s.nome} className={i >= max ? styles.oltre : undefined}>
          {s.slug ? <IconaScuola scuola={s.slug} size={24} className={styles.icona} /> : null}
          <span className={styles.nome}>
            <span className={styles.breve}>{(s.slug && NOMI_BREVI[s.slug]) || s.nome}</span>
            <span className={styles.intero}>{s.nome}</span>
          </span>
        </li>
      ))}
      {altre > 0 ? (
        <li
          className={styles.piu}
          aria-hidden="true"
          title={scuole
            .slice(max)
            .map((s) => s.nome)
            .join(', ')}
        >
          +{altre}
        </li>
      ) : null}
    </ul>
  )
}
