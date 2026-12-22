import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { notFound, redirect } from 'next/navigation'

import { LIVELLO_LABELS } from '@/access/corsi'
import { puoConsultareArchivio } from '@/access/tesi'
import { urlAccesso } from '@/auth/google'
import { nomeSessione } from '@/collections/Tesi'
import { Breadcrumbs, Documento, Tag, TestataPagina } from '@/components'
import { payloadClient } from '@/lib/payload'
import { PERCORSI, percorsoScuola, percorsoTesi } from '@/lib/percorsi'
import { hrefArchivio, trovaUnaTesi } from '@/lib/tesi'

import styles from './tesi.module.css'

export const dynamic = 'force-dynamic'

// Titolo generico: anche il titolo della tesi resta riservato (cronologia, schede condivise)
export const metadata: Metadata = {
  title: 'Archivio tesi',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ slug: string }> }

export default async function TesiPage({ params }: Props) {
  const { slug } = await params
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(urlAccesso(percorsoTesi(slug)))
  // Per ora solo i supervisori (src/access/tesi.ts): per gli altri l’archivio non esiste
  if (!(await puoConsultareArchivio(payload, user))) notFound()

  const t = await trovaUnaTesi(payload, user, slug)
  if (!t) notFound()
  const scuola = typeof t.scuola === 'object' ? t.scuola : null
  const sessione = nomeSessione(t.sessione)
  const paroleChiave = (t.paroleChiave ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)

  const tutti: [string, ReactNode][] = [
    // Col sottotitolo nel sommario, il nome dello studente va tra i dati
    ['Studente', t.sottotitolo ? t.autore : null],
    ['Scuola', scuola ? <Link href={percorsoScuola(scuola.slug)}>{scuola.nome}</Link> : null],
    ['Livello', t.livello ? LIVELLO_LABELS[t.livello] : null],
    ['Anno accademico', t.annoAccademico],
    ['Sessione', sessione],
    ['Relatore', t.relatore],
    ['Correlatore', t.correlatore],
  ]
  const dati = tutti.filter(([, valore]) => Boolean(valore))

  return (
    <article className={`container ${styles.page}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Studente', href: '/studente' },
          { label: 'Tesi', href: '/studente/tesi' },
          { label: 'Archivio', href: PERCORSI.archivioTesi },
          { label: t.titolo },
        ]}
      />
      <TestataPagina
        occhiello={t.visibile === false ? 'Archivio tesi · nascosta' : 'Archivio tesi'}
        titolo={t.titolo}
        sommario={t.sottotitolo || t.autore}
      >
        <dl className={styles.dati} aria-label="Dati della tesi">
          {dati.map(([etichetta, valore]) => (
            <div key={etichetta}>
              <dt>{etichetta}</dt>
              <dd>{valore}</dd>
            </div>
          ))}
        </dl>
      </TestataPagina>

      <div className={styles.corpo}>
        {t.abstract ? (
          <section aria-labelledby="abstract">
            <h2 id="abstract" className={styles.sezioneTitolo}>
              Abstract
            </h2>
            <div className={styles.testo}>
              {t.abstract.split(/\n{2,}/).map((par, i) => (
                <p key={i}>{par}</p>
              ))}
            </div>
          </section>
        ) : null}

        {paroleChiave.length ? (
          <section aria-labelledby="parole-chiave">
            <h2 id="parole-chiave" className={styles.sezioneTitolo}>
              Parole chiave
            </h2>
            <ul className={styles.parole}>
              {paroleChiave.map((p) => (
                <li key={p}>
                  <Tag href={hrefArchivio({ q: p })}>{p}</Tag>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {t.url ? (
          <Documento
            id="documento-tesi"
            nome="Testo della tesi"
            url={t.url}
            filename={t.filename}
            mimeType={t.mimeType}
            filesize={t.filesize}
            descrizione="Riservato: per lo studio personale, citando l’autore. Non diffonderlo fuori dall’Accademia."
          />
        ) : (
          <p className={styles.senzaPdf}>Il PDF di questa tesi non è ancora nell’archivio.</p>
        )}

        <p>
          <Link href={PERCORSI.archivioTesi} className={styles.torna}>
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden /> Tutto l’archivio
          </Link>
        </p>
      </div>
    </article>
  )
}
