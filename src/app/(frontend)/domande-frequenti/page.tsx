import type { Metadata } from 'next'
import Link from 'next/link'

import { ARGOMENTI_DOMANDE } from '@/collections/Domande'
import { Breadcrumbs, Fisarmonica, IndicePagina, TestataPagina } from '@/components'
import { Testo } from '@/components/Testo/Testo'
import { payloadClient } from '@/lib/payload'
import { PERCORSI } from '@/lib/percorsi'
import { metadati } from '@/lib/seo'

import styles from './domande.module.css'

export const dynamic = 'force-dynamic'

const SOMMARIO =
  'Le risposte brevi alle domande più comuni su ammissioni, tasse, esami, tesi e servizi, con il link alla pagina completa.'

export const metadata: Metadata = metadati({
  titolo: 'Domande frequenti',
  descrizione: SOMMARIO,
  percorso: PERCORSI.domande,
})

export default async function DomandeFrequentiPage() {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'domande',
    where: { _status: { equals: 'published' } },
    sort: ['ordine', 'domanda'],
    pagination: false,
    depth: 1,
    overrideAccess: false,
  })
  const argomenti = ARGOMENTI_DOMANDE.map((a) => ({
    id: `argomento-${a.value}`,
    testo: a.label,
    voci: docs
      .filter((d) => d.argomento === a.value)
      .map((d) => ({
        id: d.slug ?? String(d.id),
        titolo: d.domanda,
        contenuto: <Testo data={d.risposta} />,
      })),
  })).filter((a) => a.voci.length > 0)

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Domande frequenti' }]} />
      <TestataPagina titolo="Domande frequenti" sommario={SOMMARIO} />

      <div className={styles.corpo}>
        <div className={styles.indice}>
          <IndicePagina titoli={argomenti.map(({ id, testo }) => ({ id, testo }))} />
        </div>
        <div className={styles.principale}>
          {argomenti.map((a) => (
            <section key={a.id} className={styles.argomento} aria-labelledby={a.id}>
              <h2 id={a.id}>{a.testo}</h2>
              <Fisarmonica voci={a.voci} livello={3} ancore />
            </section>
          ))}
          <section className={styles.argomento} aria-labelledby="altra-domanda">
            <h2 id="altra-domanda">Non hai trovato la risposta?</h2>
            <p>
              Scrivi all’ufficio giusto dalla pagina <Link href={PERCORSI.contatti}>Contatti</Link>.
              Per i problemi di accesso e di uso del sito c’è{' '}
              <Link href="/assistenza">Assistenza</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
