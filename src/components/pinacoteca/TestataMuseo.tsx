import Image, { type StaticImageData } from 'next/image'
import type { ReactNode } from 'react'

import { Breadcrumbs, type Crumb } from '../Breadcrumbs/Breadcrumbs'

import styles from './TestataMuseo.module.css'

export type TestataMuseoProps = {
  occhiello: string
  titolo: string
  sommario?: string
  /** Foto d’ambiente dietro il titolo. Mai un’opera: i quadri non si ritagliano. */
  sfondo?: StaticImageData
  briciole: Crumb[]
  children?: ReactNode
}

/** Apertura delle pagine interne: fascia scura che sale sotto la testata trasparente. */
export function TestataMuseo({
  occhiello,
  titolo,
  sommario,
  sfondo,
  briciole,
  children,
}: TestataMuseoProps) {
  return (
    <>
      <div className={styles.fascia} data-con-foto={sfondo ? true : undefined}>
        {sfondo && (
          <Image
            src={sfondo}
            alt=""
            fill
            priority
            sizes="(max-width: 48rem) 160vw, 100vw"
            className={styles.sfondo}
          />
        )}
        <div className={`container ${styles.interno}`}>
          <p className="eyebrow">{occhiello}</p>
          <h1>{titolo}</h1>
          {sommario && <p className={styles.sommario}>{sommario}</p>}
          {children}
        </div>
      </div>
      <div className={`container ${styles.briciole}`}>
        <Breadcrumbs items={briciole} />
      </div>
    </>
  )
}
