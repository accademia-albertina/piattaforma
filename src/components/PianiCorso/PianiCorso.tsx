import { AMBITI } from '@/lib/offerta-formativa'

import { IconaScuola } from '../IconaScuola/IconaScuola'

import styles from './PianiCorso.module.css'

export type VocePianoCorso = {
  id?: string | null
  scuola: { nome: string; slug?: string | null } | null
  livello: 'triennio' | 'biennio'
  indirizzo?: string | null
  ordinamento?: string | null
  denominazione: string
  anno: '1' | '2' | '3' | 'scelta'
  ambito?: string | null
  cfa?: number | null
}

const LIVELLO = { triennio: 'Laurea', biennio: 'Laurea magistrale' } as const
const ANNO = { '1': 'Primo', '2': 'Secondo', '3': 'Terzo', scelta: 'A scelta' } as const
const AMBITO = Object.fromEntries(AMBITI.map((a) => [a.value, a.label]))

type Props = {
  voci: VocePianoCorso[]
  /** Id del titolo della sezione che contiene la tabella. */
  titoloId?: string
  /** Titolo del corso: se ogni voce ha lo stesso nome, la colonna Insegnamento non serve. */
  titoloCorso?: string
}

/**
 * In quali piani di studio compare un corso (dall'offerta formativa della vicedirezione):
 * scuola con la sua icona, indirizzo, livello, anno, ambito e crediti.
 */
export function PianiCorso({ voci, titoloId, titoloCorso }: Props) {
  if (!voci.length) return null
  const conCfa = voci.some((v) => v.cfa)
  const conNome = voci.some((v) => v.denominazione !== titoloCorso)
  return (
    <table className={styles.tabella} aria-labelledby={titoloId}>
      <thead>
        <tr>
          <th scope="col">Scuola</th>
          <th scope="col">Livello</th>
          <th scope="col">Anno</th>
          {conNome ? <th scope="col">Insegnamento</th> : null}
          <th scope="col">Ambito</th>
          {conCfa ? (
            <th scope="col" className={styles.num}>
              <abbr title="Crediti formativi accademici">CFA</abbr>
            </th>
          ) : null}
        </tr>
      </thead>
      <tbody>
        {voci.map((v, i) => (
          <tr key={v.id ?? i}>
            <th scope="row">
              <span className={styles.scuola}>
                {v.scuola?.slug ? (
                  <IconaScuola scuola={v.scuola.slug} size={24} className={styles.icona} />
                ) : null}
                <span>
                  {v.scuola?.nome ?? '–'}
                  {v.indirizzo || v.ordinamento ? (
                    <span className={styles.dettaglio}>
                      {[
                        v.indirizzo,
                        v.ordinamento ? `immatricolati dall’A.A. ${v.ordinamento}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  ) : null}
                </span>
              </span>
            </th>
            <td data-label="Livello">{LIVELLO[v.livello]}</td>
            <td data-label="Anno">{ANNO[v.anno]}</td>
            {conNome ? <td data-label="Insegnamento">{v.denominazione}</td> : null}
            <td data-label="Ambito">{v.ambito ? AMBITO[v.ambito] : '–'}</td>
            {conCfa ? (
              <td data-label="CFA" className={styles.num}>
                {v.cfa ?? '–'}
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
