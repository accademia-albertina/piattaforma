import { Download } from 'lucide-react'
import type { Metadata } from 'next'

import { Breadcrumbs, SfogliaSlide, TestataPagina } from '@/components'
import { PRESENTAZIONE } from '@/content/crediti'
import testi from '@/content/presentazione-slide.json'
import { PERCORSI } from '@/lib/percorsi'

import styles from './presentazione.module.css'

// Header e footer leggono il menu dal database a ogni richiesta, come nelle altre pagine
export const dynamic = 'force-dynamic'

const SOMMARIO =
  'Com’è nato, come funziona e dove sta andando il sito dell’Accademia: la ricerca, il design system, le funzioni per studenti, docenti e uffici.'

export const metadata: Metadata = {
  title: `Presentazione: ${PRESENTAZIONE.titolo}`,
  description: SOMMARIO,
  alternates: { canonical: PERCORSI.presentazione },
}

const SLIDE = testi.map((t, i) => ({
  ...t,
  src: `${PRESENTAZIONE.cartellaSlide}/${String(i + 1).padStart(3, '0')}.webp`,
}))

export default function PresentazionePage() {
  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Crediti', href: PERCORSI.crediti },
          { label: 'Presentazione' },
        ]}
      />
      <TestataPagina occhiello="Crediti" titolo={PRESENTAZIONE.titolo} sommario={SOMMARIO}>
        <a href={PRESENTAZIONE.pdf} download className="btn btn-secondario">
          <Download size={18} strokeWidth={1.75} aria-hidden />
          Scarica il PDF <span className={styles.peso}>({SLIDE.length} slide, 11 MB)</span>
        </a>
      </TestataPagina>
      <SfogliaSlide slides={SLIDE} titolo={PRESENTAZIONE.titolo} />
    </div>
  )
}
