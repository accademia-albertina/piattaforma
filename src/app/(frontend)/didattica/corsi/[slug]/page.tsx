import { Testo } from '@/components/Testo/Testo'
import { emailSpezzabile } from '@/utilities/email'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { headers } from 'next/headers'

import { annoAccademicoCorrente } from '@/access/corsi'
import { datiStudente } from '@/access/iscrizioni'
import { hasRole } from '@/access/roles'
import { urlAccesso } from '@/auth/google'
import {
  Alert,
  Breadcrumbs,
  IscrizioneCorso,
  PianiCorso,
  SchedaAppello,
  Tag,
  TestataPagina,
} from '@/components'
import { appelliConStato, giornoAppello } from '@/lib/appelli'
import { dataIscrizioni, iscrizioniDelCorso } from '@/lib/iscrizioni'
import { payloadClient } from '@/lib/payload'
import { notaPianoCorso } from '@/lib/piano-studi-server'
import { docentiDi, etichettaLivelli, orariPerPeriodo, trovaCorso } from '@/lib/corsi'
import type { Scuola } from '@/payload-types'
import { lexicalToText } from '@/utilities/lexicalText'

import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { ACCADEMIA } from '@/lib/dati-strutturati'
import { descrizioneUtile, metadati } from '@/lib/seo'
import styles from './corso.module.css'
import { PERCORSI, percorsoCorso, percorsoDocente } from '@/lib/percorsi'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const corso = await trovaCorso((await params).slug)
  if (!corso) return { title: 'Corso non trovato' }
  const docenti = docentiDi(corso).map((d) => d.nomeCompleto)
  const livelli = (corso.livelli ?? [])
    .map((l) => (l === 'triennio' ? 'Triennio' : 'Biennio'))
    .join(' e ')
  const descrizione = descrizioneUtile(
    lexicalToText(corso.descrizione, 200),
    `${corso.titolo}, ${etichettaLivelli(corso.livelli)}, A.A. ${corso.annoAccademico}${docenti.length ? `, ${docenti.join(', ')}` : ''}. Programma, crediti e orari all’Accademia Albertina.`,
  )
  return metadati({
    // Col docente: molti corsi hanno lo stesso nome (es. cinque "Storia dell’arte contemporanea")
    titolo: `${corso.titolo}${docenti.length ? ` – ${docenti.join(', ')}` : ''} (${livelli}, ${corso.annoAccademico})`,
    descrizione,
    percorso: percorsoCorso(corso.slug),
  })
}

export default async function CorsoPage({ params }: Props) {
  const corso = await trovaCorso((await params).slug)
  if (!corso) notFound()

  const docenti = docentiDi(corso)
  const scuole = (corso.scuole ?? []).filter((s): s is Scuola => typeof s === 'object')
  const piani = (corso.piani ?? []).map((v) => ({
    ...v,
    scuola: typeof v.scuola === 'object' ? v.scuola : null,
  }))
  const orari = orariPerPeriodo(corso.orari)
  const archivio = corso.annoAccademico !== annoAccademicoCorrente()
  const siNo = (v: boolean | null | undefined) => (v ? 'Sì' : 'No')

  // Iscrizioni: solo per i corsi dell'anno in corso
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const iscrizioni = archivio ? null : await iscrizioniDelCorso(payload, corso)
  const studente = hasRole(user, 'studente') ? datiStudente(user?.email) : null
  const iscrizione = studente
    ? (
        await payload.find({
          collection: 'iscrizioni-corsi',
          where: { studente: { equals: user!.id }, corso: { equals: corso.id } },
          limit: 1,
          depth: 0,
        })
      ).docs[0]
    : undefined
  const appelli = archivio
    ? []
    : await appelliConStato(payload, { corso: { equals: corso.id } }, user)
  const chiGuarda = !user ? 'anonimo' : studente ? 'studente' : 'altro'
  // Piano di studi: nel piano, esame a scelta o (con il blocco) non ammesso
  const notaPiano =
    studente && user && iscrizioni?.stato === 'aperta' && !iscrizione
      ? await notaPianoCorso(payload, user, corso)
      : null

  const jsonLd = {
    '@type': 'Course',
    name: corso.titolo,
    description: lexicalToText(corso.descrizione, 300) || undefined,
    provider: ACCADEMIA,
    ...(corso.crediti
      ? { numberOfCredits: { '@type': 'StructuredValue', value: corso.crediti } }
      : {}),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'onsite',
      instructor: docenti.map((d) => ({ '@type': 'Person', name: d.nomeCompleto })),
    },
  }

  return (
    <article className={`container ${styles.page}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Didattica', href: '/didattica' },
          { label: 'Corsi', href: PERCORSI.corsi },
          { label: corso.titolo },
        ]}
      />
      <TestataPagina occhiello="Corso" titolo={corso.titolo}>
        <ul className={styles.tags} aria-label="Livello e anno">
          {(corso.livelli ?? []).map((l) => (
            <li key={l}>
              <Tag tone="brand">{etichettaLivelli([l])}</Tag>
            </li>
          ))}
          <li>
            <Tag>A.A. {corso.annoAccademico}</Tag>
          </li>
        </ul>
        {docenti.length > 0 ? (
          <p className={styles.docenti}>
            {docenti.length > 1 ? 'Docenti: ' : 'Docente: '}
            {docenti.map((d, i) => (
              <span key={d.id}>
                {i > 0 ? ', ' : ''}
                <Link href={percorsoDocente(d.slug)}>{d.nomeCompleto}</Link>
              </span>
            ))}
          </p>
        ) : null}
      </TestataPagina>

      {archivio ? (
        <div className={styles.avviso}>
          <Alert title="Programma di un anno precedente">
            <p>
              Questo è il programma dell’anno accademico {corso.annoAccademico}.{' '}
              <Link href={PERCORSI.corsi}>Vedi i corsi dell’anno in corso</Link>.
            </p>
          </Alert>
        </div>
      ) : null}

      <div className={styles.layout}>
        <div className={styles.main}>
          {corso.descrizione ? (
            <section aria-labelledby="obiettivi">
              <h2 id="obiettivi">Obiettivi e contenuti</h2>
              <Testo data={corso.descrizione} className={styles.body} />
            </section>
          ) : (
            <p className={styles.vuoto}>Il programma di questo corso non è ancora pubblicato.</p>
          )}
          {corso.bibliografia ? (
            <section aria-labelledby="bibliografia">
              <h2 id="bibliografia">Bibliografia</h2>
              <Testo data={corso.bibliografia} className={styles.body} />
            </section>
          ) : null}
          {piani.length > 0 ? (
            <section aria-labelledby="piani">
              <h2 id="piani">Nei piani di studio</h2>
              <PianiCorso voci={piani} titoloId="piani" titoloCorso={corso.titolo} />
            </section>
          ) : null}
          {appelli.length > 0 ? (
            <section aria-labelledby="esami">
              <h2 id="esami">Esami</h2>
              <ul className={styles.appelli}>
                {appelli.map((a) => (
                  <li key={a.appello.id}>
                    <SchedaAppello
                      titolo={`${giornoAppello(a.appello.data)}, ore ${a.appello.ora}`}
                      aula={a.appello.aula}
                      livelli={etichettaLivelli(a.appello.livelli ?? [])}
                      commissione={a.appello.commissione}
                      note={a.appello.note}
                    >
                      <IscrizioneCorso
                        compatto
                        tipo="esame"
                        idRiferimento={a.appello.id}
                        stato={a.stato}
                        apertura={a.apertura}
                        chiusura={a.chiusura}
                        utente={chiGuarda}
                        livelloAmmesso={a.livelloAmmesso}
                        iscrizioneId={a.iscrizioneId}
                        accessoHref={urlAccesso(`${percorsoCorso(corso.slug)}#esami`)}
                      />
                    </SchedaAppello>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {corso.altreInformazioni ? (
            <section aria-labelledby="altre-informazioni">
              <h2 id="altre-informazioni">Altre informazioni</h2>
              <Testo data={corso.altreInformazioni} className={styles.body} />
            </section>
          ) : null}
        </div>

        <div className={styles.colonna}>
          {iscrizioni ? (
            <IscrizioneCorso
              idRiferimento={corso.id}
              stato={iscrizioni.stato}
              apertura={iscrizioni.apertura ? dataIscrizioni(iscrizioni.apertura) : undefined}
              chiusura={iscrizioni.chiusura ? dataIscrizioni(iscrizioni.chiusura) : undefined}
              utente={chiGuarda}
              livelloAmmesso={!studente || (corso.livelli ?? []).includes(studente.livello)}
              piano={notaPiano}
              iscrizioneId={iscrizione?.id ?? null}
              accessoHref={urlAccesso(percorsoCorso(corso.slug))}
            />
          ) : null}
          <aside className={styles.scheda} aria-labelledby="scheda-titolo">
            <h2 id="scheda-titolo" className={styles.schedaTitolo}>
              Scheda del corso
            </h2>
            <dl className={styles.dati}>
              {corso.crediti ? (
                <div>
                  <dt>Crediti</dt>
                  <dd>{corso.crediti} CFA</dd>
                </div>
              ) : null}
              {corso.settore ? (
                <div>
                  <dt>Settore artistico-disciplinare</dt>
                  <dd>{corso.settore}</dd>
                </div>
              ) : null}
              {corso.areaDisciplinare ? (
                <div>
                  <dt>Area disciplinare</dt>
                  <dd>{corso.areaDisciplinare}</dd>
                </div>
              ) : null}
              {scuole.length > 0 && !piani.length ? (
                <div>
                  <dt>{scuole.length === 1 ? 'Scuola' : 'Scuole'}</dt>
                  <dd>{scuole.map((s) => s.nome).join(', ')}</dd>
                </div>
              ) : null}
              <div>
                <dt>Esoneri</dt>
                <dd>{siNo(corso.esoneri)}</dd>
              </div>
              <div>
                <dt>Revisioni</dt>
                <dd>{siNo(corso.revisioni)}</dd>
              </div>
            </dl>

            {orari.length > 0 ? (
              <>
                <h3 className={styles.sottotitolo}>Orari delle lezioni</h3>
                {orari.map((g) => (
                  <div key={g.periodo} className={styles.periodo}>
                    <p className={styles.periodoNome}>{g.periodo}</p>
                    <ul className={styles.orari}>
                      {g.righe.map((r) => (
                        <li key={r.id}>
                          {r.giorno}, {r.dalle}–{r.alle}
                          {r.aula ? ` · ${r.aula}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            ) : null}

            {docenti.length > 0 ? (
              <>
                <h3 className={styles.sottotitolo}>Ricevimento</h3>
                <ul className={styles.ricevimento}>
                  {docenti.map((d) => (
                    <li key={d.id}>
                      {docenti.length > 1 ? <strong>{d.nomeCompleto}: </strong> : null}
                      {d.ricevimento || 'Su appuntamento, scrivendo al docente.'}
                      {d.email ? (
                        <>
                          {' '}
                          <a href={`mailto:${d.email}`}>{emailSpezzabile(d.email)}</a>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </aside>
        </div>
      </div>

      <DatiStrutturati dati={jsonLd} />
    </article>
  )
}
