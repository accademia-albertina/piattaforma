import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'

import { Breadcrumbs, FiltriSchede, Pagination, TestataPagina } from '@/components'
import { RispostaPronta } from '@/components/RispostaPronta/RispostaPronta'
import { ElencoRisultati } from '@/components/ElencoRisultati/ElencoRisultati'
import { payloadClient } from '@/lib/payload'
import {
  LUNGHEZZA_MASSIMA,
  LUNGHEZZA_MINIMA,
  TIPI,
  cerca,
  cercaPerTipo,
  isTipo,
  normalizzaRicerca,
  type TipoRisultato,
} from '@/lib/ricerca'

import styles from './cerca.module.css'
import { PERCORSI } from '@/lib/percorsi'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Cerca',
  robots: { index: false },
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const LINK_UTILI = [
  { label: 'Corsi', href: PERCORSI.corsi },
  { label: 'Docenti', href: PERCORSI.docenti },
  { label: 'Orari e calendari', href: PERCORSI.calendari },
  { label: 'Avvisi', href: '/avvisi' },
  { label: 'Segreteria didattica', href: '/studente/segreteria-didattica' },
  { label: 'Domande frequenti', href: PERCORSI.domande },
  { label: 'Contatti', href: PERCORSI.contatti },
]

const hrefCerca = (q: string, tipo?: TipoRisultato, pagina = 1) =>
  `/cerca?${new URLSearchParams({
    q,
    ...(tipo ? { tipo } : {}),
    ...(pagina > 1 ? { pagina: String(pagina) } : {}),
  })}`

const quanti = (n: number) => (n === 1 ? '1 risultato' : `${n.toLocaleString('it-IT')} risultati`)

export default async function CercaPage({ searchParams }: Props) {
  const params = await searchParams
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const q = (first(params.q) ?? '').trim().slice(0, LUNGHEZZA_MASSIMA)
  const tipo = isTipo(first(params.tipo)) ? (first(params.tipo) as TipoRisultato) : undefined
  const pagina = Math.max(1, Math.min(Number.parseInt(first(params.pagina) ?? '1', 10) || 1, 1000))
  const valida = normalizzaRicerca(q).length >= LUNGHEZZA_MINIMA

  // Chi è entrato vede anche gli avvisi riservati al suo ruolo, come nella pagina Avvisi.
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })

  const { gruppi, corretta, risposta } = valida ? await cerca(q, { user }) : { gruppi: [] }
  // Con un errore di battitura corretto si cerca, si evidenzia e si filtra il testo giusto
  const cercato = corretta ?? q
  const scheda = valida && tipo ? await cercaPerTipo(cercato, tipo, pagina, user) : null
  const totale = gruppi.reduce((n, g) => n + g.totale, 0)
  // La risposta pronta è già in cima: non si ripete nell'elenco delle domande
  const elenchi = gruppi
    .map((g) => ({ ...g, risultati: g.risultati.filter((r) => r.href !== risposta?.href) }))
    .filter((g) => g.risultati.length > 0)

  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Cerca' }]} />
      <TestataPagina titolo="Cerca nel sito" />

      <form method="get" action="/cerca" role="search" className={styles.form}>
        <label htmlFor="cerca-q">Cosa cerchi?</label>
        <p id="cerca-aiuto" className={styles.aiuto}>
          Scrivi una parola o una domanda intera, per esempio “Quando scadono le tasse?”.
        </p>
        <div className={styles.row}>
          <input
            id="cerca-q"
            name="q"
            type="search"
            defaultValue={q}
            minLength={LUNGHEZZA_MINIMA}
            maxLength={LUNGHEZZA_MASSIMA}
            aria-describedby="cerca-aiuto"
            required
          />
          {tipo ? <input type="hidden" name="tipo" value={tipo} /> : null}
          <button type="submit" className="btn btn-primario">
            Cerca
          </button>
        </div>
      </form>

      {valida ? (
        <>
          <p className={styles.count} role="status">
            {totale === 0 ? `Nessun risultato per “${q}”.` : `${quanti(totale)} per “${cercato}”`}
          </p>

          {corretta ? (
            <p className={styles.corretta}>
              Non c’è nulla per “{q}”: ecco i risultati per <strong>{corretta}</strong>.
            </p>
          ) : null}

          {risposta && !tipo ? <RispostaPronta {...risposta} /> : null}

          {totale > 0 ? (
            <FiltriSchede
              label="Tipo di contenuto"
              schede={[
                {
                  label: `Tutti (${totale.toLocaleString('it-IT')})`,
                  href: hrefCerca(cercato),
                  attiva: !tipo,
                },
                ...gruppi.map((g) => ({
                  label: `${g.etichetta} (${g.totale.toLocaleString('it-IT')})`,
                  href: hrefCerca(cercato, g.tipo),
                  attiva: g.tipo === tipo,
                })),
              ]}
            />
          ) : null}

          {scheda && tipo ? (
            <section className={styles.risultati} aria-labelledby="titolo-scheda">
              <h2 id="titolo-scheda" className="visually-hidden">
                {TIPI[tipo].etichetta}
              </h2>
              {scheda.risultati.length > 0 ? (
                <ElencoRisultati risultati={scheda.risultati} q={cercato} headingLevel={3} />
              ) : (
                <p>Nessun risultato in {TIPI[tipo].etichetta}.</p>
              )}
              <Pagination
                page={pagina}
                totalPages={scheda.pagine}
                hrefFor={(p) => hrefCerca(cercato, tipo, p)}
              />
            </section>
          ) : (
            elenchi.map((g) => (
              <section key={g.tipo} className={styles.gruppo} aria-labelledby={`gruppo-${g.tipo}`}>
                <h2 id={`gruppo-${g.tipo}`} className={styles.titoloGruppo}>
                  {g.etichetta}
                </h2>
                <ElencoRisultati risultati={g.risultati} q={cercato} headingLevel={3} />
                {g.totale > g.risultati.length + (g.tipo === 'domande' && risposta ? 1 : 0) ? (
                  <Link href={hrefCerca(cercato, g.tipo)} className={styles.tutti}>
                    Vedi{' '}
                    {g.totale === 2 ? 'entrambi i' : `tutti i ${g.totale.toLocaleString('it-IT')}`}{' '}
                    risultati in {g.etichetta}
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                  </Link>
                ) : null}
              </section>
            ))
          )}

          {totale === 0 ? (
            <div className={styles.vuoto}>
              <p>
                Prova con parole diverse o più generiche (per esempio solo il cognome del docente),
                oppure parti da una di queste pagine:
              </p>
              <ul className={styles.utili}>
                {LINK_UTILI.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : q ? (
        <p className={styles.count} role="status">
          Scrivi almeno {LUNGHEZZA_MINIMA} lettere.
        </p>
      ) : null}
    </div>
  )
}
