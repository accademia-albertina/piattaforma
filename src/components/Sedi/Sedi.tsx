import { ArrowUpRight, MapPin } from 'lucide-react'
import type { ReactNode } from 'react'

import styles from './Sedi.module.css'

export type Sede = {
  nome: string
  /** Una riga per a capo, es. “Via Accademia Albertina 6\n10123 Torino (TO)”. */
  indirizzo: string
  foto?: { src: string; alt: string; width?: number; height?: number } | null
  /** Nota breve sotto l'indirizzo (es. cosa c'è nella sede). */
  nota?: string | null
}

export type SediProps = {
  titolo?: string
  /** Testo accanto al titolo (come arrivare, mezzi pubblici…). */
  intro?: ReactNode
  sedi: Sede[]
}

/** Indirizzo da cercare su Google Maps: le righe dell'indirizzo una dopo l'altra. */
const cercaMappa = (indirizzo: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    indirizzo.split('\n').join(', '),
  )}`

/** Le sedi dell'Accademia con foto, indirizzo e link alle indicazioni (pagina Contatti). */
export function Sedi({ titolo = 'Le sedi', intro, sedi }: SediProps) {
  return (
    <section className={styles.sedi} aria-labelledby="sedi-titolo">
      <div className={styles.testa}>
        <h2 id="sedi-titolo" className={styles.titolo}>
          {titolo}
        </h2>
        {intro ? <div className={styles.intro}>{intro}</div> : null}
      </div>
      <ul className={styles.elenco} data-numero={sedi.length}>
        {sedi.map((s) => (
          <li key={s.nome} className={styles.sede}>
            {s.foto ? (
              // eslint-disable-next-line @next/next/no-img-element -- come le altre immagini dei blocchi
              <img
                className={styles.foto}
                src={s.foto.src}
                alt={s.foto.alt}
                width={s.foto.width}
                height={s.foto.height}
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <div className={styles.dati}>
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
                <MapPin size={16} strokeWidth={1.5} aria-hidden />
                Apri in Google Maps
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden />
                <span className="visually-hidden"> (si apre in una nuova scheda)</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
