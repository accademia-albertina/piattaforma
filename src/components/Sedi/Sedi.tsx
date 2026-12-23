import { ArrowUpRight } from 'lucide-react'

import styles from './Sedi.module.css'

export type Sede = {
  nome: string
  /** Una riga per a capo, es. “Via Accademia Albertina 6\n10123 Torino (TO)”. */
  indirizzo: string
  /** Nota breve sotto l'indirizzo (es. cosa c'è nella sede). */
  nota?: string | null
}

export type SediProps = {
  titolo?: string
  /** Foto larga dietro al riquadro degli indirizzi. */
  foto?: { src: string; alt: string; width?: number; height?: number } | null
  sedi: Sede[]
}

/** Indirizzo da cercare su Google Maps: le righe dell'indirizzo una dopo l'altra. */
const cercaMappa = (indirizzo: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    indirizzo.split('\n').join(', '),
  )}`

/**
 * Le sedi dell'Accademia (pagina Contatti): foto larga con il riquadro bianco degli indirizzi,
 * come la copertina dei Crediti. Senza foto restano gli indirizzi.
 */
export function Sedi({ titolo = 'Le sedi', foto, sedi }: SediProps) {
  return (
    <section
      className={styles.sedi}
      aria-labelledby="sedi-titolo"
      data-con-foto={foto ? true : undefined}
    >
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element -- come le altre immagini dei blocchi
        <img
          className={styles.foto}
          src={foto.src}
          alt={foto.alt}
          width={foto.width}
          height={foto.height}
          decoding="async"
          fetchPriority="high"
        />
      ) : null}
      <div className={styles.riquadro}>
        <h2 id="sedi-titolo" className={styles.titolo}>
          {titolo}
        </h2>
        <ul className={styles.elenco}>
          {sedi.map((s) => (
            <li key={s.nome}>
              <h3 className={styles.nome}>{s.nome}</h3>
              <address className={styles.indirizzo}>
                {s.indirizzo.split('\n').map((r, i) => (
                  <span key={i}>{r}</span>
                ))}
              </address>
              {s.nota ? <p className={styles.nota}>{s.nota}</p> : null}
              <a
                className={styles.indicazioni}
                href={cercaMappa(s.indirizzo)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Apri in Google Maps
                <span className="visually-hidden">: {s.nome} (si apre in una nuova scheda)</span>
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
