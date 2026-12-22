import { IconaScuola } from '../IconaScuola/IconaScuola'

import styles from './ScuoleCorso.module.css'
import { ScuoleTendina } from './ScuoleTendina'

/**
 * Nomi corti per la colonna della tabella, dove lo spazio è poco (Fede 2026-12-22: PAI e NTA come
 * sigle). Il nome intero resta per i lettori di schermo, al passaggio e da telefono.
 */
const NOMI_BREVI: Record<string, string> = {
  'comunicazione-e-valorizzazione-del-patrimonio-artistico-contemporaneo': 'Comunicazione',
  'didattica-dellarte': 'Didattica',
  'progettazione-artistica-per-limpresa': 'PAI',
  'nuove-tecnologie-dellarte': 'NTA',
  'cinema-fotografia-e-audiovisivo': 'Cinema',
}

export type ScuolaBreve = { id: number | string; nome: string; slug?: string | null }

type Props = {
  scuole: ScuolaBreve[]
  /** Numero di scuole dell'Accademia: se il corso è in tutte si scrive “Tutte le scuole”. */
  totale?: number
}

function Elenco({ scuole, className }: { scuole: ScuolaBreve[]; className?: string }) {
  return (
    <ul className={`${styles.elenco} ${className ?? ''}`}>
      {scuole.map((s) => {
        const breve = (s.slug && NOMI_BREVI[s.slug]) || s.nome
        return (
          <li key={s.id} title={s.nome}>
            {s.slug ? <IconaScuola scuola={s.slug} size={20} className={styles.icona} /> : null}
            {breve === s.nome ? (
              <span>{s.nome}</span>
            ) : (
              <>
                <span className={styles.breve} aria-hidden="true">
                  {breve}
                </span>
                <span className={styles.intero}>{s.nome}</span>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Scuole di un corso con le icone ufficiali (Fede 2026-11-18: dove si parla di scuole, le icone).
 * Ogni icona ha sempre il suo nome accanto, una scuola per riga, così una scuola sola e quattro
 * scuole si leggono allo stesso modo (Fede 2026-12-22: le sole icone in fila confondevano).
 * Da computer il nome è corto; da telefono è intero e, con più scuole, l'elenco sta in una tendina.
 */
export function ScuoleCorso({ scuole, totale }: Props) {
  if (!scuole.length) return <span className={styles.vuoto}>–</span>
  if (totale && scuole.length >= totale) return <span>Tutte le scuole</span>
  if (scuole.length === 1) return <Elenco scuole={scuole} className={styles.una} />
  return (
    <>
      <Elenco scuole={scuole} className={styles.soloComputer} />
      <div className={styles.soloTelefono}>
        <ScuoleTendina
          numero={scuole.length}
          icone={scuole.map((s) =>
            s.slug ? (
              <IconaScuola key={s.id} scuola={s.slug} size={20} className={styles.icona} />
            ) : null,
          )}
        >
          <Elenco scuole={scuole} />
        </ScuoleTendina>
      </div>
    </>
  )
}
