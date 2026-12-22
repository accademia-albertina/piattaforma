import { durataLeggibile, percentuale, type Giorno } from '@/lib/stato-sito'

import styles from './BarraDisponibilita.module.css'

type Props = {
  /** Nome del servizio, per l'etichetta letta dagli screen reader. */
  nome: string
  /** Un elemento per giorno, dal più vecchio a oggi. */
  giorni: Giorno[]
}

/** Fino a questa durata (in un giorno) il disservizio è “breve”. */
export const MINUTI_DISSERVIZIO_BREVE = 15

const giornoIt = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }).format(
    new Date(iso),
  )

function livello(g: Giorno) {
  if (g.disponibilita === null) return 'vuoto'
  if (g.disservizioMinuti === 0) return 'pieno'
  return g.disservizioMinuti <= MINUTI_DISSERVIZIO_BREVE ? 'breve' : 'lungo'
}

function descrizione(g: Giorno) {
  if (g.disponibilita === null) return `${giornoIt(g.data)}: nessun dato`
  if (g.disservizioMinuti === 0) return `${giornoIt(g.data)}: nessun disservizio`
  return `${giornoIt(g.data)}: ${percentuale(g.disponibilita)}, fermo per ${durataLeggibile(g.disservizioMinuti)}`
}

/**
 * Una tacca per giorno: verde senza disservizi, ocra per disservizi brevi (fino a 15 minuti nel giorno),
 * rosso per quelli lunghi, grigia prima dell'inizio del monitoraggio. Da telefono
 * mostra solo gli ultimi 30 giorni. Il passaggio del mouse mostra il dettaglio del giorno;
 * gli screen reader leggono il riepilogo.
 */
export function BarraDisponibilita({ nome, giorni }: Props) {
  const conDati = giorni.filter((g) => g.disponibilita !== null)
  const conFermi = conDati.filter((g) => g.disservizioMinuti > 0).length
  const riepilogo =
    conDati.length === 0
      ? `${nome}: nessun dato ancora disponibile`
      : `${nome}, ${conDati.length === 1 ? 'oggi' : `ultimi ${conDati.length} giorni`}: ${
          conFermi === 0
            ? 'nessun disservizio'
            : `${conFermi} ${conFermi === 1 ? 'giorno' : 'giorni'} con disservizi`
        }`

  return (
    <figure className={styles.figura}>
      <div className={styles.barra} role="img" aria-label={riepilogo}>
        {giorni.map((g) => (
          <span
            key={g.data}
            className={`${styles.tacca} ${styles[livello(g)]}`}
            title={descrizione(g)}
            aria-hidden="true"
          />
        ))}
      </div>
      <figcaption className={styles.scala} aria-hidden="true">
        <span className={styles.lungo90}>{giorni.length} giorni fa</span>
        <span className={styles.corto30}>30 giorni fa</span>
        <span>Oggi</span>
      </figcaption>
    </figure>
  )
}
