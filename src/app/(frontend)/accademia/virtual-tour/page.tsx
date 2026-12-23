import type { Metadata } from 'next'
import Link from 'next/link'

import scalone from '@/assets/repertorio/scalone.webp'
import { Breadcrumbs, TestataPagina, VirtualTour } from '@/components'
import { PERCORSI, URL_TOUR } from '@/lib/percorsi'

import styles from './tour.module.css'

// Header e footer leggono i menu dal database a ogni richiesta.
export const dynamic = 'force-dynamic'

const SOMMARIO =
  'Cammina a 360 gradi tra aule, laboratori e spazi storici della sede di via Accademia Albertina 6.'

export const metadata: Metadata = {
  title: 'Virtual tour',
  description: SOMMARIO,
  alternates: { canonical: PERCORSI.virtualTour },
}

/** Il tour resta sul suo hosting (tour.albertina-academy.it): qui è solo incorporato. */
export default function VirtualTourPage() {
  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Accademia', href: '/accademia' },
          { label: 'Virtual tour' },
        ]}
      />
      <TestataPagina occhiello="Accademia" titolo="Virtual tour" sommario={SOMMARIO} />
      <VirtualTour src={URL_TOUR} immagine={scalone} />
      <p className={styles.sedi}>
        Cerchi un’aula o un ufficio? In <Link href="/accademia/storia-e-sedi">Storia e sedi</Link>{' '}
        trovi la planimetria con l’elenco, piano per piano.
      </p>
    </div>
  )
}
