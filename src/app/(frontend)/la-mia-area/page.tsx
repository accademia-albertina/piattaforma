import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { LIVELLO_LABELS, annoAccademicoCorrente } from '@/access/corsi'
import { datiStudente } from '@/access/iscrizioni'
import { canAccessBackend, hasRole } from '@/access/roles'
import { urlAccesso } from '@/auth/google'
import {
  Breadcrumbs,
  GuidaStudenti,
  IscrizioneCorso,
  PercorsoStudente,
  PianoStudente,
  ProfiloStudio,
  SchedaAppello,
  TestataPagina,
} from '@/components'
import { appelliConStato, giornoAppello } from '@/lib/appelli'
import { statoConsegna } from '@/lib/consegna-tesi-server'
import type { Corso } from '@/payload-types'
import { docentiDi, etichettaLivelli } from '@/lib/corsi'
import { dataIscrizioni, iscrizioniDelCorso } from '@/lib/iscrizioni'
import { payloadClient } from '@/lib/payload'
import { pianoPerLaMiaArea } from '@/lib/piano-studi-server'
import { etichettaAppuntamento } from '@/lib/sportello-orari'

import styles from './iscrizioni.module.css'
import { PERCORSI, percorsoCorso } from '@/lib/percorsi'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'La mia area',
  robots: { index: false },
}

/**
 * Area dello studente sul sito (gli studenti non entrano nel pannello): corsi a cui è iscritto,
 * con la possibilità di annullare finché la finestra è aperta, e una guida breve.
 */
export default async function LaMiaArea() {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(urlAccesso('/la-mia-area'))

  const studente = hasRole(user, 'studente') ? datiStudente(user.email) : null
  const nome = [user.nome, user.cognome].filter(Boolean).join(' ')
  const annoAccademico = annoAccademicoCorrente()
  const piano = studente ? await pianoPerLaMiaArea(payload, user, annoAccademico) : null

  const { docs } = studente
    ? await payload.find({
        collection: 'iscrizioni-corsi',
        where: { studente: { equals: user.id } },
        depth: 2,
        pagination: false,
        sort: '-createdAt',
      })
    : { docs: [] }

  const righe = await Promise.all(
    docs
      .flatMap((i) => {
        const corso = typeof i.corso === 'object' ? i.corso : null
        return corso ? [{ id: i.id, createdAt: i.createdAt, corso }] : []
      })
      .map(async (i) => ({ iscrizione: i, finestra: await iscrizioniDelCorso(payload, i.corso) })),
  )

  // Esami: appelli futuri a cui lo studente è iscritto
  const { docs: iscrizioniEsami } = studente
    ? await payload.find({
        collection: 'iscrizioni-esami',
        where: { studente: { equals: user.id } },
        depth: 0,
        pagination: false,
      })
    : { docs: [] }
  const esami = iscrizioniEsami.length
    ? await appelliConStato(
        payload,
        {
          id: {
            in: iscrizioniEsami.map((i) =>
              typeof i.appello === 'object' ? i.appello.id : i.appello,
            ),
          },
        },
        user,
      )
    : []

  // Appuntamenti futuri allo sportello della segreteria
  const { docs: appuntamenti } = studente
    ? await payload.find({
        collection: 'prenotazioni-segreteria',
        where: {
          utente: { equals: user.id },
          stato: { equals: 'prenotata' },
          inizio: { greater_than: new Date().toISOString() },
        },
        sort: 'inizio',
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
    : { docs: [] }

  const consegna = studente ? await statoConsegna(payload, user) : null

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'La mia area' }]} />
      <TestataPagina
        occhiello="Area riservata"
        titolo="La mia area"
        sommario={
          studente
            ? `${nome || user.email}, matricola ${studente.matricola}, ${LIVELLO_LABELS[studente.livello]}.`
            : canAccessBackend(user)
              ? 'Questa pagina è per gli studenti: il tuo lavoro è nel pannello.'
              : 'Questa pagina è per gli studenti: si accede con l’account 12345t@ o 12345b@.'
        }
      />

      {studente ? null : (
        <Link
          href={canAccessBackend(user) ? '/admin' : '/accesso-in-attesa'}
          className="btn btn-primario"
        >
          {canAccessBackend(user) ? 'Vai al pannello' : 'Vedi lo stato del tuo account'}
        </Link>
      )}

      {studente && piano ? (
        <section id="piano" aria-labelledby="piano-titolo" className={styles.sezione}>
          <h2 id="piano-titolo">Il tuo piano di studi</h2>
          {piano.profilo ? (
            <>
              <PercorsoStudente
                livello={LIVELLO_LABELS[piano.livello]}
                profilo={{
                  scuola:
                    typeof piano.profilo.scuola === 'object'
                      ? piano.profilo.scuola.id
                      : piano.profilo.scuola,
                  indirizzo: piano.profilo.indirizzo,
                  immatricolazione: piano.profilo.immatricolazione,
                }}
                scuolaNome={piano.scuolaNome}
                annoDiCorso={piano.annoDiCorso}
              />
              <p className={styles.introPiano}>
                {piano.modo === 'blocco'
                  ? `Nell’A.A. ${annoAccademico} puoi iscriverti ai corsi del tuo piano, fino al tuo anno di corso, a un esame a scelta e ai corsi che la segreteria ti ha autorizzato.`
                  : `I corsi del tuo piano nell’A.A. ${annoAccademico}, fino al tuo anno di corso. Un corso fuori piano vale come esame a scelta.`}
              </p>
              {piano.gruppi.length ? (
                <PianoStudente gruppi={piano.gruppi} esameAScelta={piano.esameAScelta} />
              ) : (
                <div className={styles.vuoto}>
                  <p>Per il tuo percorso non risultano ancora corsi in questo anno accademico.</p>
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                Indica la tua scuola e l’anno in cui ti sei immatricolato: il sito ti mostra i corsi
                del tuo piano di studi e quelli a cui puoi iscriverti. Si fa una volta sola.
              </p>
              <ProfiloStudio
                livello={LIVELLO_LABELS[piano.livello]}
                scuole={piano.opzioniScuole}
                anni={piano.anni}
              />
            </>
          )}
        </section>
      ) : null}

      {studente ? (
        <section id="corsi" aria-labelledby="corsi-iscritti" className={styles.sezione}>
          <h2 id="corsi-iscritti">I tuoi corsi</h2>
          {righe.length === 0 ? (
            <div className={styles.vuoto}>
              <p>Non risultano iscrizioni ai corsi.</p>
              <p>
                Per iscriverti apri il corso da <Link href={PERCORSI.corsi}>Corsi</Link> e premi
                “Iscriviti al corso” mentre le iscrizioni sono aperte.
              </p>
            </div>
          ) : (
            <ul className={styles.elenco}>
              {righe.map(({ iscrizione, finestra }) => {
                const corso = iscrizione.corso
                const docenti = docentiDi(corso)
                return (
                  <li key={iscrizione.id} className={styles.riga}>
                    <div className={styles.corso}>
                      <h3 className={styles.titoloCorso}>
                        <Link href={percorsoCorso(corso.slug)}>{corso.titolo}</Link>
                      </h3>
                      <p className={styles.dettagli}>
                        {etichettaLivelli(corso.livelli)}, A.A. {corso.annoAccademico}
                        {docenti.length
                          ? ` · ${docenti.map((d) => d.nomeCompleto).join(', ')}`
                          : ''}
                      </p>
                      <p className={styles.dettagli}>
                        Iscrizione del {dataIscrizioni(iscrizione.createdAt)}
                      </p>
                    </div>
                    <IscrizioneCorso
                      compatto
                      idRiferimento={corso.id}
                      stato={finestra.stato}
                      chiusura={finestra.chiusura ? dataIscrizioni(finestra.chiusura) : undefined}
                      utente="studente"
                      iscrizioneId={iscrizione.id}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      ) : null}

      {studente ? (
        <section id="esami" aria-labelledby="esami-titolo" className={styles.sezione}>
          <h2 id="esami-titolo">I tuoi esami</h2>
          {esami.length === 0 ? (
            <div className={styles.vuoto}>
              <p>Non risultano iscrizioni ad appelli in programma.</p>
              <p>
                Gli appelli sono in <Link href={PERCORSI.esami}>Esami e iscrizioni</Link> e nella
                pagina di ogni corso.
              </p>
            </div>
          ) : (
            <ul className={styles.elenco}>
              {esami.map((a) => {
                const corso = a.appello.corso as Corso
                return (
                  <li key={a.appello.id}>
                    <SchedaAppello
                      titolo={<Link href={percorsoCorso(corso.slug)}>{corso.titolo}</Link>}
                      giorno={giornoAppello(a.appello.data)}
                      ora={a.appello.ora}
                      aula={a.appello.aula}
                      commissione={a.appello.commissione}
                      note={a.appello.note}
                    >
                      <IscrizioneCorso
                        compatto
                        tipo="esame"
                        idRiferimento={a.appello.id}
                        stato={a.stato}
                        chiusura={a.chiusura}
                        utente="studente"
                        iscrizioneId={a.iscrizioneId}
                      />
                    </SchedaAppello>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      ) : null}

      {studente ? (
        <section id="segreteria" aria-labelledby="segreteria-titolo" className={styles.sezione}>
          <h2 id="segreteria-titolo">Appuntamenti in segreteria</h2>
          {appuntamenti.length === 0 ? (
            <div className={styles.vuoto}>
              <p>Nessun appuntamento in programma.</p>
              <p>
                Per ritirare libretto, pergamena o certificati{' '}
                <Link href={PERCORSI.prenotaSegreteria}>prenota in segreteria</Link>.
              </p>
            </div>
          ) : (
            <ul className={styles.elenco}>
              {appuntamenti.map((a) => (
                <li key={a.id} className={styles.riga}>
                  <div className={styles.corso}>
                    <h3 className={styles.titoloCorso}>{a.documento}</h3>
                    <p className={styles.dettagli}>{etichettaAppuntamento(a.inizio)}</p>
                  </div>
                  <Link href={PERCORSI.prenotaSegreteria}>Gestisci o disdici</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {studente && consegna ? (
        <section id="tesi" aria-labelledby="tesi-titolo" className={styles.sezione}>
          <h2 id="tesi-titolo">La tesi</h2>
          <div className={styles.vuoto}>
            {consegna.tipo === 'consegnata' ? (
              <p>
                Hai consegnato la tesi{' '}
                {consegna.tesi.stato === 'da-verificare' ? '(in verifica)' : '(verificata)'}.{' '}
                <Link href={PERCORSI.consegnaTesi}>Vedi la ricevuta</Link>
              </p>
            ) : (
              <p>
                Quando la tesi è pronta, <Link href={PERCORSI.consegnaTesi}>consegnala qui</Link>:
                si carica il PDF una volta sola.
              </p>
            )}
          </div>
        </section>
      ) : null}

      {studente ? (
        <section id="guida" aria-labelledby="guida-titolo" className={styles.sezione}>
          <h2 id="guida-titolo">Guida per gli studenti</h2>
          <GuidaStudenti />
        </section>
      ) : null}
    </div>
  )
}
