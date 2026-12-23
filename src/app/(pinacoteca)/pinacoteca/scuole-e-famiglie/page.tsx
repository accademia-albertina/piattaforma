import { Mail, Phone } from 'lucide-react'
import Image from 'next/image'

import visitaDisegnata from '@/assets/pinacoteca/articoli/visita-disegnata.webp'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { euro, leggiVisita } from '@/lib/pinacoteca'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/scuole-e-famiglie',
    'Scuole e famiglie',
    'Visite guidate, laboratori per le scuole, visite disegnate e attività per famiglie alla Pinacoteca Albertina: durata, prezzi e prenotazioni.',
  )

export default async function ScuoleEFamiglie() {
  const radice = await radicePinacoteca()
  const visita = await leggiVisita()
  return (
    <>
      <TestataMuseo
        occhiello="Visita"
        titolo="Scuole, gruppi e famiglie"
        sommario={`Visite e laboratori tra le opere, tutti i giorni dalle ${visita.apertura} alle ${visita.chiusura} tranne ${visita.tranne}.`}
        briciole={[{ label: 'Home', href: await homePinacoteca() }, { label: 'Scuole e famiglie' }]}
      />
      <div className={`container ${styles.pagina}`}>
        <section className={styles.sezione} aria-labelledby="proposte">
          <h2 id="proposte">Visite e laboratori</h2>
          <table className={styles.tabella}>
            <caption className="visually-hidden">Proposte per gruppi, durata e prezzo</caption>
            <thead>
              <tr>
                <th scope="col">Proposta</th>
                <th scope="col">Durata</th>
                <th scope="col">Prezzo</th>
              </tr>
            </thead>
            <tbody>
              {visita.proposte.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.durata}</td>
                  <td>{euro(p.prezzo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.intro}>
            Il prezzo è per gruppo, fino a 25 partecipanti. Si aggiunge l’ingresso:{' '}
            {euro(visita.ridotto)} a persona per i gruppi di adulti, {euro(visita.scuole)} a
            studente per le scuole. Insegnanti, persone con disabilità e accompagnatori entrano
            gratis. Se prenoti due o più gruppi, anche in giorni diversi, c’è uno sconto di{' '}
            {euro(visita.scontoGruppi)} su ogni visita o laboratorio.
          </p>
          <div className={styles.azioni}>
            <a href={`mailto:${visita.email}`} className="btn btn-primario">
              <Mail strokeWidth={1.75} aria-hidden />
              Scrivi per prenotare
            </a>
            <a href={visita.telefono.href} className="btn btn-secondario">
              <Phone strokeWidth={1.75} aria-hidden />
              {visita.telefono.label}
            </a>
          </div>
        </section>

        <section className={styles.sezione} aria-labelledby="laboratori">
          <h2 id="laboratori">I laboratori</h2>
          <ul className={styles.voci}>
            <li>
              <h3>Bottega Albertina</h3>
              <p>
                Nella sala dei Cartoni Gaudenziani si sperimenta la tecnica del ricalco, come in una
                bottega del Rinascimento.
              </p>
            </li>
            <li>
              <h3>È un classico!</h3>
              <p>
                Un laboratorio di disegno, adatto a tutte le età, per scoprire le regole che rendono
                bello un volto.
              </p>
            </li>
            <li>
              <h3>Arte e natura</h3>
              <p>Un laboratorio artistico per la scuola materna, a partire dai tre anni.</p>
            </li>
          </ul>
        </section>

        <section className={`${styles.sezione} ${styles.colonne}`} aria-labelledby="disegnata">
          <div>
            <h2 id="disegnata">La visita disegnata</h2>
            <p>
              I neodiplomati dell’Accademia Albertina raccontano i capolavori e li disegnano davanti
              a te, sui cavalletti. Vedi dal vivo come le regole del mondo classico guidino ancora
              la formazione artistica. È una proposta adatta anche ai gruppi di adulti.
            </p>
          </div>
          <Image
            src={visitaDisegnata}
            alt="Un gruppo di spalle ascolta la guida accanto a un cavalletto, davanti a un quadro"
            sizes="(min-width: 48rem) 600px, 100vw"
            className={styles.foto}
          />
        </section>

        <div className={`${styles.sezione} ${styles.colonne}`}>
          <section aria-labelledby="famiglie">
            <h2 id="famiglie">Famiglie</h2>
            <p>
              In Pinacoteca trovi fasciatoio, area relax e materiali per i più piccoli. Fino ai 5
              anni l’ingresso è gratuito. I laboratori in programma sono tra le{' '}
              <a href={`${radice}/mostre`}>mostre e gli eventi</a>.
            </p>
            <p>
              Aderiamo a{' '}
              <a href="https://kidpass.it/" target="_blank" rel="noopener noreferrer">
                Kid Pass<span className="visually-hidden"> (si apre in una nuova scheda)</span>
              </a>
              .
            </p>
          </section>
          <section aria-labelledby="guida-propria">
            <h2 id="guida-propria">Con la tua guida</h2>
            <p>
              Se il gruppo arriva con una guida abilitata o con l’insegnante, serve comunque la
              prenotazione, da 15 a 25 partecipanti:
            </p>
            <dl className={styles.dati}>
              <div>
                <dt>Gruppo di adulti</dt>
                <dd>{euro(visita.guidaAdulti)}</dd>
              </div>
              <div>
                <dt>Gruppo scolastico</dt>
                <dd>{euro(visita.guidaScuole)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  )
}
