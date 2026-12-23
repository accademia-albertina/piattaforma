import { Expand } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'

import styles from './ImmagineOpera.module.css'

export type ImmagineOperaProps = {
  immagine: StaticImageData
  alt: string
  /** Titolo mostrato nel visualizzatore, es. «Filippo Lippi, San Gregorio». */
  titolo: string
  sizes: string
  priority?: boolean
}

/** Opera intera che si apre ingrandita nel visualizzatore del sito (serve <Visualizzatore />). */
export function ImmagineOpera({ immagine, alt, titolo, sizes, priority }: ImmagineOperaProps) {
  return (
    <a
      // Nei test l'import di un'immagine è una stringa
      href={typeof immagine === 'string' ? immagine : immagine.src}
      data-anteprima="immagine"
      data-titolo={titolo}
      className={styles.opera}
    >
      <Image src={immagine} alt={alt} sizes={sizes} priority={priority} />
      <span className={styles.invito}>
        <Expand size={16} strokeWidth={1.5} aria-hidden />
        Ingrandisci<span className="visually-hidden">: {titolo}</span>
      </span>
    </a>
  )
}
