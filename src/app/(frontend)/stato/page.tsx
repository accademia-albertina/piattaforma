import { AlertTriangle, CheckCircle2, CircleSlash, Clock } from 'lucide-react'
import type { Metadata } from 'next'

import { BarraDisponibilita, Breadcrumbs, TestataPagina } from '@/components'
import {
  calcolaStatoSito,
  durataLeggibile,
  ETICHETTE_ESITO,
  percentuale,
  type Esito,
} from '@/lib/stato-sito'
import { AGGIORNAMENTO_SECONDI, leggiMonitoraggio } from '@/lib/uptimerobot'

import styles from './stato.module.css'

// Rigenerata al massimo ogni 5 minuti: è anche la frequenza dei controlli.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Stato del sito',
  description:
    'Disponibilità del sito e dei servizi online dell’Accademia Albertina negli ultimi 90 giorni, controllata ogni 5 minuti.',
  alternates: { canonical: '/stato' },
}

const dataOraIt = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Rome',
  }).format(new Date(iso))

const oraIt = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }).format(
    new Date(iso),
  )

const RIEPILOGHI: Record<Esito, { testo: string; tono: 'ok' | 'attenzione' | 'errore' }> = {
  operativo: { testo: 'Tutti i servizi funzionano regolarmente', tono: 'ok' },
  problemi: { testo: 'Alcuni servizi rispondono a fatica', tono: 'attenzione' },
  disservizio: { testo: 'Disservizio in corso', tono: 'errore' },
  verifica: { testo: 'Controlli in corso', tono: 'attenzione' },
  pausa: { testo: 'Monitoraggio sospeso', tono: 'attenzione' },
}

function IconaEsito({ esito }: { esito: Esito }) {
  const props = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const
  if (esito === 'operativo') return <CheckCircle2 {...props} />
  if (esito === 'pausa') return <CircleSlash {...props} />
  if (esito === 'verifica') return <Clock {...props} />
  return <AlertTriangle {...props} />
}

export default async function StatoPage() {
  const dati = await leggiMonitoraggio()

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Stato del sito' }]} />
      <TestataPagina
        occhiello="Servizi online"
        titolo="Stato del sito"
        sommario="Un servizio esterno controlla ogni 5 minuti che il sito e la piattaforma rispondano. Qui trovi la situazione attuale e gli ultimi 90 giorni."
      />

      {dati.stato !== 'ok' ? (
        <p className={styles.avviso} role="status">
          {dati.stato === 'non-configurato'
            ? 'Il monitoraggio non è ancora collegato a questa pagina.'
            : 'Non riusciamo a leggere i dati del monitoraggio in questo momento. Riprova tra qualche minuto.'}
        </p>
      ) : (
        <Contenuto {...calcolaStatoSito(dati.monitor, dati.incidenti)} />
      )}
    </div>
  )
}

function Contenuto({ riepilogo, servizi, disservizi, aggiornatoIl }: ReturnType<typeof calcolaStatoSito>) {
  const r = RIEPILOGHI[riepilogo]
  return (
    <>
      <div className={`${styles.riepilogo} ${styles[r.tono]}`} role="status">
        <IconaEsito esito={riepilogo} />
        <p>
          <strong>{servizi.length ? r.testo : 'Nessun servizio monitorato'}</strong>
          <span>
            Aggiornato alle {oraIt(aggiornatoIl)} · dati aggiornati ogni {AGGIORNAMENTO_SECONDI / 60} minuti
          </span>
        </p>
      </div>

      <section aria-labelledby="servizi" className={styles.sezione}>
        <h2 id="servizi">Servizi</h2>
        <ul className={styles.servizi}>
          {servizi.map((s) => (
            <li key={s.id} className={styles.servizio}>
              <div className={styles.intestazione}>
                <h3>{s.nome}</h3>
                <span className={`${styles.esito} ${styles[`esito_${s.esito}`]}`}>
                  <IconaEsito esito={s.esito} />
                  {ETICHETTE_ESITO[s.esito]}
                </span>
              </div>
              <BarraDisponibilita nome={s.nome} giorni={s.giorni} />
              <dl className={styles.cifre}>
                <div>
                  <dt>Ultime 24 ore</dt>
                  <dd>{percentuale(s.disponibilita24h)}</dd>
                </div>
                <div>
                  <dt>Ultimi 30 giorni</dt>
                  <dd>{percentuale(s.disponibilita30g)}</dd>
                </div>
                <div>
                  <dt>Ultimi 90 giorni</dt>
                  <dd>{percentuale(s.disponibilita90g)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <ul className={styles.legenda} aria-label="Legenda">
          <li>
            <span className={styles.pieno} aria-hidden="true" /> Nessun disservizio
          </li>
          <li>
            <span className={styles.breve} aria-hidden="true" /> Disservizio breve
          </li>
          <li>
            <span className={styles.lungo} aria-hidden="true" /> Disservizio oltre 15 minuti
          </li>
          <li>
            <span className={styles.vuoto} aria-hidden="true" /> Nessun dato
          </li>
        </ul>
      </section>

      <section aria-labelledby="disservizi" className={styles.sezione}>
        <h2 id="disservizi">Disservizi degli ultimi 90 giorni</h2>
        {disservizi.length === 0 ? (
          <p className={styles.vuotoTesto}>Nessun disservizio registrato.</p>
        ) : (
          <ol className={styles.disservizi}>
            {disservizi.slice(0, 30).map((d) => (
              <li key={d.id}>
                <p className={styles.quando}>
                  <time dateTime={d.inizio}>{dataOraIt(d.inizio)}</time>
                  {d.fine ? null : <span className={styles.inCorso}>In corso</span>}
                </p>
                <p className={styles.cosa}>
                  <strong>{d.servizio}</strong> · {d.descrizione}
                </p>
                <p className={styles.durata}>
                  {d.fine ? 'Durata' : 'Da'}: {durataLeggibile(d.durataMinuti)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  )
}
