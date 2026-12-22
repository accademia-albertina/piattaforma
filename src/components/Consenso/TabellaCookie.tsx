import { categorie } from '@/lib/consenso/elenco'
import { serviziStatistica, type ServiziStatistica } from '@/lib/consenso/regole'

import { PulsantePreferenzeCookie } from './PulsantePreferenzeCookie'

import styles from './TabellaCookie.module.css'

/**
 * Cookie e servizi del sito per categoria, dalla stessa fonte del pannello delle preferenze
 * (src/lib/consenso/elenco.ts): la Cookie policy dice sempre ciò che il sito usa davvero.
 */
export function TabellaCookie({
  livello = 2,
  servizi = serviziStatistica(),
}: {
  livello?: 2 | 3
  servizi?: ServiziStatistica
}) {
  const H = `h${livello}` as 'h2' | 'h3'
  const elenco = categorie(servizi)
  return (
    <div className={styles.tabella}>
      {elenco.map((c) => (
        <section key={c.id} className={styles.categoria} aria-labelledby={`cookie-${c.id}`}>
          <H id={`cookie-${c.id}`} className={styles.titolo}>
            {c.titolo}{' '}
            <span className={styles.consenso}>
              {c.obbligatoria ? 'senza consenso' : 'solo con il tuo consenso'}
            </span>
          </H>
          <p>{c.descrizione}</p>
          <table>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Fornitore</th>
                <th scope="col">A cosa serve</th>
                <th scope="col">Durata</th>
              </tr>
            </thead>
            <tbody>
              {c.voci.map((v) => (
                <tr key={v.nome}>
                  <th scope="row" data-etichetta="Nome">
                    <code>{v.nome}</code>
                  </th>
                  <td data-etichetta="Fornitore">{v.fornitore}</td>
                  <td data-etichetta="A cosa serve">{v.finalita}</td>
                  <td data-etichetta="Durata">{v.durata}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {c.informative?.length ? (
            <p className={styles.informative}>
              {c.informative.map((i, n) => (
                <span key={i.url}>
                  {n ? ' · ' : ''}
                  <a href={i.url} target="_blank" rel="noopener noreferrer">
                    {i.nome}
                    <span className="visually-hidden"> (si apre in una nuova scheda)</span>
                  </a>
                </span>
              ))}
            </p>
          ) : null}
        </section>
      ))}
      {elenco.every((c) => c.id !== 'statistiche') ? (
        <p>
          Il sito non usa strumenti di statistica né cookie di profilazione o pubblicità.
        </p>
      ) : null}
      <p className={styles.azione}>
        <PulsantePreferenzeCookie className="btn btn-primario">
          Cambia le preferenze cookie
        </PulsantePreferenzeCookie>
      </p>
    </div>
  )
}
