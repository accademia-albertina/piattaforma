import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'

import salaCartoni from '@/assets/pinacoteca/sala-cartoni.webp'
import salaRossa from '@/assets/pinacoteca/sala-rossa.webp'
import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import {
  CAPOLAVORI,
  DESCRIZIONE_PINACOTECA,
  MOSTRE,
  NOME_PINACOTECA,
  VISITA,
} from '@/content/pinacoteca'
import { oggiATorino } from '@/lib/mostre'
import { URL_SITO } from '@/lib/seo'

import styles from './home.module.css'
import { urlPinacoteca } from './sito'

// Le mostre cambiano stato con la data: la pagina si compone a ogni richiesta
export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return { alternates: { canonical: urlPinacoteca() } }
}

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

const PUBBLICI = [
  {
    titolo: 'Scuole e gruppi',
    testo: 'Visite e laboratori da concordare, tutti i giorni tranne il mercoledì.',
    link: { label: 'Scrivi alla Pinacoteca', href: `mailto:${VISITA.email}` },
  },
  {
    titolo: 'Famiglie',
    testo: 'Museo Family and Kids Friendly: fasciatoio, area relax e materiali per i più piccoli.',
    link: { label: 'Chiama per i laboratori', href: VISITA.telefono.href },
  },
  {
    titolo: 'Studenti dell’Albertina',
    testo: 'La collezione nacque per formare gli allievi. Per voi l’ingresso è gratuito.',
    link: { label: 'Vai al sito dell’Accademia', href: URL_SITO },
  },
]

export default function HomePinacoteca() {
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
          parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Accademia Albertina', url: URL_SITO },
        }}
      />

      <div className={styles.hero}>
        <Image src={salaRossa} alt="" fill priority sizes="(max-width: 48rem) 220vw, 100vw" className={styles.sfondo} />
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
            <a href="#collezione" className="btn btn-contorno-chiaro">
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
          <ElencoMostre mostre={MOSTRE} oggi={oggiATorino()} />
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
            {CAPOLAVORI.map((o) => (
              <SchedaOpera key={o.autore} {...o} />
            ))}
          </div>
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
            Carlo Alberto nel 1832. La luce è fioca per proteggere la carta, e invita ad avvicinarsi.
          </p>
        </div>
      </section>

      <section id="scuole" aria-labelledby="scuole-titolo" className={styles.sezione}>
        <div className="container">
          <p className="eyebrow">Visita</p>
          <h2 id="scuole-titolo">Con chi vieni?</h2>
          <ul className={styles.pubblici}>
            {PUBBLICI.map((p) => (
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
