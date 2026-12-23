import { ArrowRight, CalendarCheck, CalendarDays, Clock, Presentation } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { Breadcrumbs, TestataPagina } from '@/components'
import { contaAppelliFuturi } from '@/lib/appelli'
import { TIPI_CALENDARIO, TIPO_LABELS, type TipoCalendario } from '@/lib/calendari'
import { elencoCalendari } from '@/lib/calendari-dati'
import { payloadClient } from '@/lib/payload'

import styles from './calendari.module.css'
import { PERCORSI, percorsoCalendario } from '@/lib/percorsi'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Orari e calendari',
  description:
    'Orario delle lezioni, calendari degli esami e delle presentazioni dell’Accademia Albertina: consultabili e stampabili.',
  alternates: { canonical: PERCORSI.calendari },
}

const ICONE: Record<TipoCalendario, typeof Clock> = {
  lezioni: Clock,
  esami: CalendarDays,
  presentazioni: Presentation,
}

const dataIt = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Rome',
  }).format(new Date(iso))

export default async function CalendariPage() {
  const appelli = await contaAppelliFuturi(await payloadClient())
  // Prima l'orario delle lezioni, poi esami e presentazioni (ordine di TIPI_CALENDARIO)
  const calendari = [...(await elencoCalendari())].sort(
    (a, b) => TIPI_CALENDARIO.indexOf(a.tipo) - TIPI_CALENDARIO.indexOf(b.tipo),
  )

  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Didattica', href: '/didattica' },
          { label: 'Orari e calendari' },
        ]}
      />
      <TestataPagina
        occhiello="Didattica"
        titolo="Orari e calendari"
        sommario="Orario delle lezioni, esami e presentazioni: si consultano qui, con i filtri, e si stampano."
      />

      {/* Una griglia sola a tutta larghezza (due colonne fino a quattro schede, poi tre): con poche voci per tipo le
          sezioni separate lasciavano mezza pagina vuota. Il tipo sta nell'occhiello della scheda. */}
      <section aria-labelledby="tutti-calendari">
        <h2 id="tutti-calendari" className="visually-hidden">
          Calendari
        </h2>
        <ul className={styles.griglia} data-poche={calendari.length <= 3 ? true : undefined}>
          <li>
            <Link href={PERCORSI.esami} className={styles.scheda}>
              <span className={styles.tipo}>
                <CalendarCheck size={20} strokeWidth={1.5} aria-hidden />
                Esami e iscrizioni
              </span>
              <span className={styles.titolo}>Appelli d’esame</span>
              <span className={styles.sottotitolo}>
                Data, ora, aula e commissione; gli studenti si iscrivono da qui.
              </span>
              <span className={styles.piede}>
                {appelli > 0 ? (
                  <span className={styles.inCorso}>
                    {appelli === 1 ? '1 appello' : `${appelli} appelli`} in programma
                  </span>
                ) : null}
                <span className={styles.apri} aria-hidden="true">
                  Apri <ArrowRight size={16} strokeWidth={1.5} />
                </span>
              </span>
            </Link>
          </li>
          {calendari.map((c) => {
            const Icona = ICONE[c.tipo]
            return (
              <li key={c.id}>
                <Link href={percorsoCalendario(c.slug)} className={styles.scheda}>
                  <span className={styles.tipo}>
                    <Icona size={20} strokeWidth={1.5} aria-hidden />
                    {TIPO_LABELS[c.tipo]} · A.A.&nbsp;{c.annoAccademico}
                  </span>
                  <span className={styles.titolo}>{c.titolo}</span>
                  {c.sottotitolo ? (
                    <span className={styles.sottotitolo}>{c.sottotitolo}</span>
                  ) : null}
                  <span className={styles.piede}>
                    <span>Aggiornato il {dataIt(c.updatedAt)}</span>
                    <span className={styles.apri} aria-hidden="true">
                      Apri <ArrowRight size={16} strokeWidth={1.5} />
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        {calendari.length === 0 ? (
          <p className={styles.vuoto}>Non ci sono ancora altri calendari pubblicati.</p>
        ) : null}
      </section>
    </div>
  )
}
