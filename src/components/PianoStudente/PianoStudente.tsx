import Link from 'next/link'

import styles from './PianoStudente.module.css'

export type CorsoNelPiano = {
  id: number
  titolo: string
  href: string
  docenti?: string
  iscritto?: boolean
}

export type VoceNelPiano = {
  id: string
  denominazione: string
  cfa?: number | null
  /** Nessun docente per la scuola dello studente: corsi dello stesso insegnamento altrove. */
  ripiego?: boolean
  corsi: CorsoNelPiano[]
}

export type GruppoPiano = { titolo: string; voci: VoceNelPiano[] }

export type PianoStudenteProps = {
  gruppi: GruppoPiano[]
  /** Corso fuori piano scelto come esame a scelta. */
  esameAScelta?: { titolo: string; href: string } | null
  /** Livello del titolo dei gruppi (anni). */
  livelloTitolo?: 3 | 4
}

/**
 * Il piano di studi dello studente in “La mia area”: insegnamenti per anno, con i corsi con cui
 * seguirli (docenti alternativi compresi) e l'esame a scelta.
 */
export function PianoStudente({ gruppi, esameAScelta, livelloTitolo = 3 }: PianoStudenteProps) {
  const Titolo = `h${livelloTitolo}` as const
  return (
    <div className={styles.piano}>
      {gruppi.map((g) => (
        <section key={g.titolo} className={styles.gruppo} aria-label={g.titolo}>
          <Titolo className={styles.titoloGruppo}>{g.titolo}</Titolo>
          <ul className={styles.voci}>
            {g.voci.map((v) => (
              <li key={v.id} className={styles.voce}>
                <p className={styles.insegnamento}>
                  {v.denominazione}
                  {v.cfa ? <span className={styles.cfa}> · {v.cfa} CFA</span> : null}
                </p>
                {v.corsi.length === 0 ? (
                  <p className={styles.nota}>Docente non ancora assegnato.</p>
                ) : (
                  <>
                    {v.ripiego ? (
                      <p className={styles.nota}>
                        Per la tua scuola non c’è ancora un docente: puoi seguirlo con uno di questi
                        corsi.
                      </p>
                    ) : v.corsi.length > 1 ? (
                      <p className={styles.nota}>Scegli uno dei docenti.</p>
                    ) : null}
                    <ul className={styles.corsi}>
                      {v.corsi.map((c) => (
                        <li key={c.id}>
                          <Link href={c.href}>{c.titolo}</Link>
                          {c.docenti ? (
                            <span className={styles.docenti}> · {c.docenti}</span>
                          ) : null}
                          {c.iscritto ? <span className={styles.iscritto}>Iscritto</span> : null}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className={styles.gruppo} aria-label="Esame a scelta">
        <Titolo className={styles.titoloGruppo}>Esame a scelta</Titolo>
        {esameAScelta ? (
          <p className={styles.voce}>
            <Link href={esameAScelta.href}>{esameAScelta.titolo}</Link>
          </p>
        ) : (
          <p className={styles.voce}>
            Non ancora scelto. Puoi scegliere un corso fuori dal tuo piano, dello stesso livello: la
            prima iscrizione a un corso fuori piano vale come esame a scelta.
          </p>
        )}
      </section>
    </div>
  )
}
