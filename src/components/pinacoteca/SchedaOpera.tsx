import { ArrowRight } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'

import styles from './SchedaOpera.module.css'

export type SchedaOperaProps = {
  autore: string
  titolo: string
  tecnica: string
  /** Assente se la riproduzione non è libera: resta la didascalia. */
  immagine?: StaticImageData
  alt?: string
  /** Pagina dell’opera. */
  href?: string
}

/** Opera con didascalia da museo. L’immagine è sempre intera: un quadro non si ritaglia. */
export function SchedaOpera({ autore, titolo, tecnica, immagine, alt, href }: SchedaOperaProps) {
  return (
    <figure className={styles.opera} data-link={href ? true : undefined}>
      <div className={styles.parete}>
        {immagine ? (
          <Image src={immagine} alt={alt ?? ''} sizes="(min-width: 64rem) 310px, 45vw" />
        ) : (
          <p className={styles.senzaFoto}>Riproduzione non disponibile</p>
        )}
      </div>
      <figcaption>
        <h3>{href ? <a href={href}>{autore}</a> : autore}</h3>
        <p className={styles.titolo}>{titolo}</p>
        <p className={styles.tecnica}>{tecnica}</p>
        {href && (
          <p className={styles.invito} aria-hidden="true">
            Scopri l’opera <ArrowRight size={16} strokeWidth={1.5} />
          </p>
        )}
      </figcaption>
    </figure>
  )
}
