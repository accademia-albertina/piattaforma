import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { Breadcrumbs, SegnalaProblema, TestataPagina } from '@/components'
import { paginaInterna, TIPI_SEGNALAZIONE } from '@/lib/moduli'
import { payloadClient } from '@/lib/payload'
import { PERCORSI } from '@/lib/percorsi'

import styles from './segnala.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Segnala un problema',
  description:
    'Hai trovato un errore, un link che non funziona o un problema di accessibilità sul sito? Segnalacelo.',
  // Il link in fondo a ogni pagina aggiunge ?da=…: per Google è sempre la stessa pagina
  alternates: { canonical: PERCORSI.segnalaProblema },
}

type Props = { searchParams: Promise<{ da?: string; tipo?: string }> }

/** Modulo “Segnala un problema”: ci si arriva dal link in fondo a ogni pagina (?da=). */
export default async function SegnalaUnProblema({ searchParams }: Props) {
  const { da, tipo } = await searchParams
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const tipoValido = TIPI_SEGNALAZIONE.find((t) => t.value === tipo)?.value

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Contatti', href: PERCORSI.contatti },
          { label: 'Segnala un problema' },
        ]}
      />
      <TestataPagina
        occhiello="Contatti"
        titolo="Segnala un problema"
        sommario="Un’informazione sbagliata, un link che non si apre, una pagina difficile da usare con il lettore di schermo: dicci cosa non va e lo sistemiamo."
      />
      <SegnalaProblema
        pagina={paginaInterna(da)}
        tipo={tipoValido}
        email={user?.email ?? undefined}
      />
      <p className={styles.piede}>
        Per domande su iscrizioni, esami o documenti scrivi all’ufficio giusto dalla pagina{' '}
        <Link href={`${PERCORSI.contatti}#richiedi-informazioni`}>Contatti</Link>: le segnalazioni
        servono solo per i problemi del sito.
      </p>
    </div>
  )
}
