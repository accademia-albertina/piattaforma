'use client'

import { useState } from 'react'

import { Button } from '../Button/Button'
import { ProfiloStudio, type ProfiloStudioProps } from './ProfiloStudio'

import styles from './ProfiloStudio.module.css'

export type PercorsoStudenteProps = Omit<ProfiloStudioProps, 'onAnnulla'> & {
  profilo: NonNullable<ProfiloStudioProps['profilo']>
  /** “Pittura”, “Scenografia – Teatro”. */
  scuolaNome: string
  /** “2° anno”, “fuori corso (1° anno)”. */
  annoDiCorso: string
  /** Lo studente può ancora cambiarlo da solo (nessuna iscrizione, non compilato dalla segreteria). */
  modificabile: boolean
}

/** Riepilogo del profilo di studio con “Modifica” finché lo studente può cambiarlo da solo. */
export function PercorsoStudente({
  scuolaNome,
  annoDiCorso,
  modificabile,
  ...props
}: PercorsoStudenteProps) {
  const [modifica, setModifica] = useState(false)
  if (modifica) return <ProfiloStudio {...props} onAnnulla={() => setModifica(false)} />
  const { profilo, livello } = props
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
      {modificabile ? (
        <Button variant="secondary" onPress={() => setModifica(true)}>
          Modifica il percorso
        </Button>
      ) : (
        <p className={styles.descrizione}>
          Per cambiare scuola, indirizzo o anno scrivi alla segreteria didattica.
        </p>
      )}
    </div>
  )
}
