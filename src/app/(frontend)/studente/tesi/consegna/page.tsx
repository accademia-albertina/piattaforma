import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { LIVELLO_LABELS } from '@/access/corsi'
import { classifyEmail } from '@/access/roles'
import { urlAccesso } from '@/auth/google'
import { nomeSessione } from '@/collections/Tesi'
import { Alert, Breadcrumbs, ConsegnaTesi, TestataPagina } from '@/components'
import { statoConsegna } from '@/lib/consegna-tesi-server'
import { payloadClient } from '@/lib/payload'
import { PERCORSI } from '@/lib/percorsi'

import styles from './consegna.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Consegna la tesi',
  robots: { index: false, follow: false },
}

const dataOra = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('it-IT', {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Europe/Rome',
      }).format(new Date(iso))
    : ''

/**
 * Consegna della tesi (Fede, 2026-12-22): solo per gli studenti, una volta sola. Chi consegna
 * vede la sua ricevuta, non l'archivio. Regole in src/lib/consegna-tesi-server.ts.
 */
export default async function ConsegnaTesiPage() {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(urlAccesso(PERCORSI.consegnaTesi))
  const stato = await statoConsegna(payload, user)

  let contenuto: React.ReactNode
  if (stato.tipo === 'non-studente') {
    contenuto = (
      <Alert tone="info" title="Pagina per gli studenti">
        <p>La consegna della tesi si fa con l’account da studente (12345t@ o 12345b@).</p>
      </Alert>
    )
  } else if (stato.tipo === 'consegnata') {
    const t = stato.tesi
    contenuto = (
      <section aria-labelledby="ricevuta" className={styles.ricevuta}>
        <h2 id="ricevuta">Hai consegnato la tesi</h2>
        <dl className={styles.dati}>
          <div>
            <dt>Titolo</dt>
            <dd>
              {t.titolo}
              {t.sottotitolo ? `. ${t.sottotitolo}` : ''}
            </dd>
          </div>
          <div>
            <dt>Relatore</dt>
            <dd>
              {t.relatore}
              {t.correlatore ? ` (correlatore: ${t.correlatore})` : ''}
            </dd>
          </div>
          <div>
            <dt>Sessione</dt>
            <dd>{[nomeSessione(t.sessione), t.annoAccademico].filter(Boolean).join(', ')}</dd>
          </div>
          <div>
            <dt>Consegnata il</dt>
            <dd>{dataOra(t.consegnataIl)}</dd>
          </div>
          <div>
            <dt>File</dt>
            <dd>{t.filename}</dd>
          </div>
          <div>
            <dt>Stato</dt>
            <dd>{t.stato === 'da-verificare' ? 'In verifica' : 'Verificata'}</dd>
          </div>
        </dl>
        <p>
          La tesi non si può più modificare. Se hai sbagliato qualcosa, scrivi alla segreteria
          didattica: può farti riaprire il caricamento dai supervisori dell’archivio.
        </p>
      </section>
    )
  } else {
    const profilo = classifyEmail(user.email)
    const livello = profilo?.kind === 'studente' ? LIVELLO_LABELS[profilo.corso] : ''
    const [profili, docenti, scuole] = await Promise.all([
      payload.find({
        collection: 'profili-studio',
        where: { studente: { equals: user.id } },
        depth: 1,
        limit: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'docenti',
        depth: 0,
        pagination: false,
        sort: 'cognome',
        select: { nome: true, cognome: true },
        overrideAccess: true,
      }),
      stato.serveScuola
        ? payload.find({
            collection: 'scuole',
            depth: 0,
            pagination: false,
            sort: 'nome',
            select: { nome: true },
          })
        : Promise.resolve({ docs: [] as { id: number; nome: string }[] }),
    ])
    const scuola = profili.docs[0]?.scuola
    contenuto = (
      <ConsegnaTesi
        livello={livello}
        scuola={typeof scuola === 'object' && scuola ? scuola.nome : null}
        scuole={scuole.docs.map((s) => ({ id: s.id, nome: s.nome }))}
        docenti={[
          ...new Set(docenti.docs.map((d) => [d.nome, d.cognome].filter(Boolean).join(' ').trim())),
        ].filter(Boolean)}
        ricarica={stato.ricarica}
      />
    )
  }

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'La mia area', href: '/la-mia-area' },
          { label: 'Consegna la tesi' },
        ]}
      />
      <TestataPagina
        occhiello="Area riservata"
        titolo="Consegna la tesi"
        sommario="Carica il PDF definitivo della tua tesi. Si fa una volta sola: prima dell’invio controlla bene titolo, relatore e file."
      />
      {contenuto}
      <p className={styles.nota}>
        <Link href="/la-mia-area">Torna alla tua area</Link>
      </p>
    </div>
  )
}
