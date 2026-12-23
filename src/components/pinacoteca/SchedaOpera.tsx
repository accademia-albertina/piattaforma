import Image, { type StaticImageData } from 'next/image'

import styles from './SchedaOpera.module.css'

export type SchedaOperaProps = {
  autore: string
  titolo: string
  tecnica: string
  immagine: StaticImageData
  alt: string
}

/** Opera con didascalia da museo. L’immagine è sempre intera: un quadro non si ritaglia. */
export function SchedaOpera({ autore, titolo, tecnica, immagine, alt }: SchedaOperaProps) {
  return (
    <figure className={styles.opera}>
      <div className={styles.parete}>
        <Image src={immagine} alt={alt} sizes="(min-width: 64rem) 310px, 45vw" />
      </div>
      <figcaption>
        <h3>{autore}</h3>
        <p className={styles.titolo}>{titolo}</p>
        <p className={styles.tecnica}>{tecnica}</p>
      </figcaption>
    </figure>
  )
}
