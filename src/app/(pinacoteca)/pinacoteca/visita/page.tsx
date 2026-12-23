import { ArrowUpRight, MapPin } from 'lucide-react'
import Image from 'next/image'

import ingresso from '@/assets/pinacoteca/storia/ingresso.webp'
import salaRossa from '@/assets/pinacoteca/sala-rossa.webp'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { euro, leggiVisita } from '@/lib/pinacoteca'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/visita',
    'Visita',
    'Orari, biglietti, riduzioni, gratuità e indirizzo della Pinacoteca Albertina a Torino.',
  )

export default async function Visita() {
  const radice = await radicePinacoteca()
  const visita = await leggiVisita()
  return (
    <>
      <TestataMuseo
        occhiello="Visita"
        titolo="Vieni in Pinacoteca"
        sommario={`Aperta dalle ${visita.apertura} alle ${visita.chiusura}, tutti i giorni tranne ${visita.tranne}.`}
        sfondo={salaRossa}
        briciole={[{ label: 'Home', href: await homePinacoteca() }, { label: 'Visita' }]}
      />
      <div className={`container ${styles.pagina}`}>
        <section className={`${styles.sezione} ${styles.colonne}`} aria-labelledby="orari">
          <div>
            <h2 id="orari">Orari e biglietti</h2>
            <dl className={styles.dati}>
              <div>
                <dt>Orari</dt>
                <dd>
                  {visita.apertura} – {visita.chiusura}, anche nei festivi. Ultimo ingresso alle{' '}
                  {visita.ultimoIngresso}.
                </dd>
              </div>
              <div>
                <dt>Chiusura</dt>
                <dd>{visita.giornoChiuso}</dd>
              </div>
              <div>
                <dt>Intero</dt>
                <dd>{euro(visita.intero)}</dd>
              </div>
              <div>
                <dt>Ridotto</dt>
                <dd>{euro(visita.ridotto)}</dd>
              </div>
              <div>
                <dt>Scuole</dt>
                <dd>{euro(visita.scuole)} a studente</dd>
              </div>
            </dl>
            <p className={styles.nota}>
              Con il biglietto intero della Pinacoteca hai diritto al ridotto per la Rotonda.
            </p>
            <div className={styles.azioni}>
              <a
                href={visita.biglietti}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primario"
              >
                Acquista il biglietto
                <ArrowUpRight strokeWidth={1.75} aria-hidden />
                <span className="visually-hidden"> (CoopCulture, si apre in una nuova scheda)</span>
              </a>
            </div>
          </div>
          <Image
            src={ingresso}
            alt="Il portone della Pinacoteca con lo stendardo rosso, in via Accademia Albertina"
            sizes="(min-width: 48rem) 416px, 100vw"
            className={styles.fotoAlta}
          />
        </section>

        <div className={`${styles.sezione} ${styles.colonne}`}>
          <section aria-labelledby="ridotto">
            <h2 id="ridotto">Chi paga il ridotto</h2>
            <ul className={styles.voci}>
              {visita.riduzioni.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="gratis">
            <h2 id="gratis">Chi entra gratis</h2>
            <ul className={styles.voci}>
              {visita.gratuita.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className={`${styles.sezione} ${styles.colonne}`}>
          <section aria-labelledby="dove">
            <h2 id="dove">Dove siamo</h2>
            <p>
              {visita.via}, {visita.cap} {visita.citta}
            </p>
            <div className={styles.azioni}>
              <a
                href={visita.mappa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondario"
              >
                <MapPin strokeWidth={1.75} aria-hidden />
                Apri la mappa
                <span className="visually-hidden"> (Google Maps, si apre in una nuova scheda)</span>
              </a>
            </div>
          </section>
          <section aria-labelledby="aiuto">
            <h2 id="aiuto">Informazioni e accessibilità</h2>
            <p>
              Se hai bisogno di assistenza durante la visita, scrivici o chiamaci prima di venire:{' '}
              <a href={`mailto:${visita.email}`}>{visita.email}</a>,{' '}
              <a href={visita.telefono.href}>{visita.telefono.label}</a>.
            </p>
            <p>
              Vieni con una classe, un gruppo o dei bambini? Vai a{' '}
              <a href={`${radice}/scuole-e-famiglie`}>Scuole e famiglie</a>.
            </p>
          </section>
        </div>
      </div>
    </>
  )
}
