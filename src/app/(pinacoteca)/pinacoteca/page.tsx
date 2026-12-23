import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'

import salaCartoni from '@/assets/pinacoteca/sala-cartoni.webp'
import salaRossa from '@/assets/pinacoteca/sala-rossa.webp'
import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import { DESCRIZIONE_PINACOTECA, NOME_PINACOTECA, VISITA } from '@/content/pinacoteca'
import { EVENTI } from '@/content/pinacoteca/articoli'
import { COLLEZIONE } from '@/content/pinacoteca/collezione'
import { oggiATorino, ordinaMostre } from '@/lib/mostre'
import { URL_SITO } from '@/lib/seo'

import styles from './home.module.css'
import { radicePinacoteca, urlPinacoteca } from './sito'

// Le mostre cambiano stato con la data: la pagina si compone a ogni richiesta
export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return { alternates: { canonical: urlPinacoteca() } }
}

/** Le quattro schede in home, dalla collezione. */
const IN_HOME = ['filippo-lippi', 'defendente-ferrari', 'bartolomeo-cavarozzi', 'viviano-codazzi']
const CAPOLAVORI = COLLEZIONE.filter((s) => IN_HOME.includes(s.slug))

const INFO = [
  {
    nome: 'Orari',
    valore: `${VISITA.apertura} – ${VISITA.chiusura}`,
    nota: `Ultimo ingresso ${VISITA.ultimoIngresso}`,
  },
  { nome: 'Chiusura', valore: VISITA.giornoChiuso, nota: 'Aperta tutti gli altri giorni' },
  {
    nome: 'Biglietti',
    valore: `${VISITA.intero} € · ridotto ${VISITA.ridotto} €`,
    nota: `Scuole ${VISITA.scuole} €`,
  },
  { nome: 'Dove siamo', valore: VISITA.via, nota: `${VISITA.cap} ${VISITA.citta}` },
]

const pubblici = (radice: string) => [
  {
    titolo: 'Scuole e gruppi',
    testo: 'Visite e laboratori da concordare, tutti i giorni tranne il mercoledì.',
    link: { label: 'Scopri le proposte', href: `${radice}/scuole-e-famiglie` },
  },
  {
    titolo: 'Famiglie',
    testo: 'Museo Family and Kids Friendly: fasciatoio, area relax e materiali per i più piccoli.',
    link: { label: 'Vieni con i bambini', href: `${radice}/scuole-e-famiglie#famiglie` },
  },
  {
    titolo: 'Studenti dell’Albertina',
    testo: 'La collezione nacque per formare gli allievi. Per voi l’ingresso è gratuito.',
    link: { label: 'Tutte le gratuità', href: `${radice}/visita#gratis` },
  },
]

export default async function HomePinacoteca() {
  const radice = await radicePinacoteca()
  const oggi = oggiATorino()
  const ordinate = ordinaMostre(EVENTI, oggi)
  const aperte = ordinate.filter((m) => m.stato !== 'conclusa')
  return (
    <>
      <DatiStrutturati
        dati={{
          '@type': 'Museum',
          name: NOME_PINACOTECA,
          description: DESCRIZIONE_PINACOTECA,
          url: urlPinacoteca(),
          telephone: VISITA.telefono.label,
          email: VISITA.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: VISITA.via,
            postalCode: VISITA.cap,
            addressLocality: VISITA.citta,
            addressCountry: 'IT',
          },
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: VISITA.apertura,
            closes: VISITA.chiusura,
          },
          parentOrganization: {
            '@type': 'CollegeOrUniversity',
            name: 'Accademia Albertina',
            url: URL_SITO,
          },
        }}
      />

      <div className={styles.hero}>
        <Image
          src={salaRossa}
          alt=""
          fill
          priority
          sizes="(max-width: 48rem) 220vw, 100vw"
          className={styles.sfondo}
        />
        <div className={`container ${styles.heroTesto}`}>
          <p className="eyebrow">Collezione permanente</p>
          <h1>La quadreria dell’Accademia</h1>
          <p>
            Dai fiamminghi ai caravaggeschi, fino ai cartoni di Gaudenzio Ferrari: i dipinti su cui
            si sono formati gli allievi dell’Albertina.
          </p>
          <div className={styles.azioni}>
            <a
              href={VISITA.biglietti}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-chiaro"
            >
              Acquista il biglietto
              <ArrowUpRight strokeWidth={1.75} aria-hidden />
              <span className="visually-hidden"> (CoopCulture, si apre in una nuova scheda)</span>
            </a>
            <a href={`${radice}/collezione`} className="btn btn-contorno-chiaro">
              Guarda la collezione
              <ArrowRight strokeWidth={1.75} aria-hidden />
            </a>
          </div>
        </div>
      </div>

      <section id="visita" aria-label="Informazioni per la visita" className={styles.info}>
        <dl className="container">
          {INFO.map((i) => (
            <div key={i.nome}>
              <dt>{i.nome}</dt>
              <dd className={styles.valore}>{i.valore}</dd>
              <dd>{i.nota}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="mostre" aria-labelledby="mostre-titolo" className={styles.sezione}>
        <div className="container">
          <p className="eyebrow">Pinacoteca</p>
          <h2 id="mostre-titolo">Mostre ed eventi</h2>
          {aperte.length === 0 && (
            <p className={styles.avviso}>
              In questo momento non ci sono mostre temporanee: la collezione permanente ti aspetta.
              Queste sono le ultime che abbiamo ospitato.
            </p>
          )}
          <ElencoMostre
            mostre={aperte.length ? aperte : ordinate.slice(0, 3)}
            oggi={oggi}
            radice={`${radice}/mostre`}
          />
          <a href={`${radice}/mostre`} className={styles.tutte}>
            Tutte le mostre e gli eventi
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </a>
        </div>
      </section>

      <section
        id="collezione"
        aria-labelledby="collezione-titolo"
        className={`${styles.sezione} ${styles.carta}`}
      >
        <div className="container">
          <p className="eyebrow">Collezione permanente</p>
          <h2 id="collezione-titolo">I capolavori</h2>
          <div className={styles.opere}>
            {CAPOLAVORI.map((s) => (
              <SchedaOpera
                key={s.slug}
                autore={s.autore}
                {...s.opere[0]}
                href={`${radice}/collezione/${s.slug}`}
              />
            ))}
          </div>
          <a href={`${radice}/collezione`} className={styles.tutte}>
            Tutta la collezione
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </a>
          <p className={styles.crediti}>Fotografie delle opere: Fabio Amerio</p>
        </div>
      </section>

      <section id="cartoni" aria-labelledby="cartoni-titolo" className={styles.cartoni}>
        <div className={styles.cartoniFoto}>
          <Image
            src={salaCartoni}
            alt="Sala in penombra con i grandi cartoni cinquecenteschi alle pareti"
            fill
            sizes="(min-width: 64rem) 55vw, 100vw"
          />
        </div>
        <div className={styles.cartoniTesto}>
          <p className="eyebrow">Sala dei cartoni</p>
          <h2 id="cartoni-titolo">I Cartoni Gaudenziani</h2>
          <p>
            Cinquantanove cartoni preparatori di Gaudenzio Ferrari e della sua scuola, donati da re
            Carlo Alberto nel 1832. La luce è fioca per proteggere la carta, e invita ad
            avvicinarsi.
          </p>
          <a href={`${radice}/cartoni-gaudenziani`} className="btn btn-contorno-chiaro">
            Entra nella sala
            <ArrowRight strokeWidth={1.75} aria-hidden />
          </a>
        </div>
      </section>

      <section id="scuole" aria-labelledby="scuole-titolo" className={styles.sezione}>
        <div className="container">
          <p className="eyebrow">Visita</p>
          <h2 id="scuole-titolo">Con chi vieni?</h2>
          <ul className={styles.pubblici}>
            {pubblici(radice).map((p) => (
              <li key={p.titolo}>
                <h3>{p.titolo}</h3>
                <p>{p.testo}</p>
                <a href={p.link.href}>
                  {p.link.label}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
