import {
  CATEGORIA_AMMISSIONI,
  CATEGORIA_LABELS,
  CATEGORIE_AVVISI,
  CATEGORIE_PER_RUOLO,
  CATEGORIE_SOLO_ARCHIVIO,
  type CategoriaAvviso,
} from '@/access/avvisi'
import { ROLE_LABELS, type Role } from '@/access/roles'

import styles from './TabellaCategorie.module.css'

/** Dove compare un avviso della categoria (regole di src/lib/avvisi.ts e della home). */
function doveCompare(c: CategoriaAvviso): string {
  if (c === 'in-evidenza') return 'In cima allo slider della homepage, oltre che in /avvisi.'
  if (c === CATEGORIA_AMMISSIONI)
    return 'Pagina Ammissioni, sotto la scuola, e /avvisi. Non in homepage.'
  if (CATEGORIE_SOLO_ARCHIVIO.includes(c)) return 'Solo in /avvisi.'
  return '/avvisi, homepage e pagine delle scuole scelte.'
}

/** Ruoli che possono pubblicare la categoria; l'amministratore le ha tutte. */
export function ruoliDellaCategoria(c: CategoriaAvviso): string[] {
  const ruoli = (Object.entries(CATEGORIE_PER_RUOLO) as [Role, CategoriaAvviso[]][])
    .filter(([, categorie]) => categorie.includes(c))
    .map(([r]) => ROLE_LABELS[r])
  if (c === CATEGORIA_AMMISSIONI) ruoli.push('Coordinatori di scuola (solo la propria)')
  return [...ruoli, ROLE_LABELS.admin]
}

/**
 * Chi può pubblicare ogni categoria di avvisi e dove compare (roadmap, voce 31). Si ricava
 * da CATEGORIE_PER_RUOLO, quindi resta allineata ai permessi veri. `evidenzia` sono le
 * categorie di chi legge, segnate nella tabella.
 */
export function TabellaCategorie({ evidenzia = [] }: { evidenzia?: CategoriaAvviso[] }) {
  const mie = new Set(evidenzia)
  return (
    // Contenitore scorrevole raggiungibile da tastiera (WCAG 2.1.1)
    <div
      className={styles.contenitore}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      role="region"
      aria-labelledby="tabella-categorie"
    >
      <table className={styles.tabella}>
        <caption id="tabella-categorie">
          Categorie degli avvisi: chi le pubblica e dove compaiono
        </caption>
        <thead>
          <tr>
            <th scope="col">Categoria</th>
            <th scope="col">Chi può pubblicarla</th>
            <th scope="col">Dove compare</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIE_AVVISI.map((c) => (
            <tr key={c} data-mia={mie.has(c) ? true : undefined}>
              <th scope="row">
                {CATEGORIA_LABELS[c]}
                {mie.has(c) ? <span className={styles.mia}> · la usi anche tu</span> : null}
              </th>
              <td>{ruoliDellaCategoria(c).join(', ')}</td>
              <td>{doveCompare(c)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
