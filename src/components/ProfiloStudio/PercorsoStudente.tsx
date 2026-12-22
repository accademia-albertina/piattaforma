import styles from './ProfiloStudio.module.css'

export type PercorsoStudenteProps = {
  /** “Laurea” o “Laurea magistrale”. */
  livello: string
  profilo: { scuola: number; indirizzo?: string | null; immatricolazione: string }
  /** “Pittura”, “Scenografia – Teatro”. */
  scuolaNome: string
  /** “2° anno”, “fuori corso (1° anno)”. */
  annoDiCorso: string
}

/** Riepilogo del profilo di studio: la scelta è definitiva, la corregge solo la segreteria. */
export function PercorsoStudente({
  livello,
  profilo,
  scuolaNome,
  annoDiCorso,
}: PercorsoStudenteProps) {
  return (
    <div className={styles.riepilogo}>
      <dl className={styles.dati}>
        <div>
          <dt>Scuola</dt>
          <dd>
            {scuolaNome}
            {profilo.indirizzo ? ` – ${profilo.indirizzo}` : ''}
          </dd>
        </div>
        <div>
          <dt>Livello</dt>
          <dd>{livello}</dd>
        </div>
        <div>
          <dt>Immatricolazione</dt>
          <dd>
            {profilo.immatricolazione}, oggi {annoDiCorso}
          </dd>
        </div>
      </dl>
      <p className={styles.descrizione}>
        Se c’è un errore scrivi alla segreteria didattica: solo lei può correggerlo.
      </p>
    </div>
  )
}
