import { LockKeyhole } from 'lucide-react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { LIVELLI, LIVELLO_BREVI, LIVELLO_LABELS } from '@/access/corsi'
import { archivioTesiAperto, puoConsultareArchivio } from '@/access/tesi'
import { urlAccesso } from '@/auth/google'
import { nomeSessione, SESSIONI_TESI } from '@/collections/Tesi'
import { Breadcrumbs, Pagination, TestataPagina } from '@/components'
import { trovaScuole } from '@/lib/avvisi'
import { payloadClient } from '@/lib/payload'
import { PERCORSI, percorsoTesi } from '@/lib/percorsi'
import { anniArchivio, hrefArchivio, parseFiltriTesi, trovaTesi } from '@/lib/tesi'

import styles from './archivio.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Archivio tesi',
  description: 'Le tesi discusse all’Accademia Albertina, ad accesso riservato.',
  robots: { index: false, follow: false },
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * Archivio tesi, riservato: senza accesso si va alla pagina di login e poi si torna qui; chi
 * non può consultarlo (per ora tutti tranne i supervisori) trova la pagina non trovata.
 * Le regole di lettura sono in src/access/tesi.ts.
 */
export default async function ArchivioTesiPage({ searchParams }: Props) {
  const parametri = await searchParams
  const filtri = parseFiltriTesi(parametri)
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(urlAccesso(hrefArchivio(filtri)))
  // Per ora solo i supervisori (src/access/tesi.ts): per gli altri l’archivio non esiste
  if (!(await puoConsultareArchivio(payload, user))) notFound()
  const aperto = await archivioTesiAperto(payload)

  const [scuole, anni] = await Promise.all([trovaScuole(), anniArchivio(payload, user)])
  const risultati = await trovaTesi(payload, user, filtri, scuole)
  const scuolaAttiva = scuole.find((s) => s.slug === filtri.scuola)
  const filtrato = !!(filtri.q || filtri.scuola || filtri.livello || filtri.anno || filtri.sessione)
  const n = risultati.totalDocs

  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Studente', href: '/studente' },
          { label: 'Tesi', href: '/studente/tesi' },
          { label: 'Archivio' },
        ]}
      />
      <TestataPagina
        occhiello="Studente"
        titolo="Archivio tesi"
        sommario="Le tesi discusse in Accademia, da consultare e scaricare per lo studio e la ricerca."
      >
        <p className={styles.riservato}>
          <LockKeyhole size={18} strokeWidth={1.75} aria-hidden />
          {aperto
            ? 'Riservato a studenti, docenti e personale dell’Accademia: non è visibile dall’esterno.'
            : 'Per ora lo consultano solo i supervisori dell’archivio: studenti, docenti e personale non lo vedono.'}{' '}
          Le tesi restano dei loro autori: citale sempre e non diffonderle fuori dall’Accademia.
        </p>
      </TestataPagina>

      <form method="get" action={PERCORSI.archivioTesi} className={styles.filtri} role="search">
        <div className={`${styles.campo} ${styles.campoLargo}`}>
          <label htmlFor="tesi-q">Titolo, studente, relatore o parola chiave</label>
          <input
            id="tesi-q"
            type="search"
            name="q"
            defaultValue={filtri.q ?? ''}
            maxLength={80}
            autoComplete="off"
          />
        </div>
        <div className={styles.campo}>
          <label htmlFor="tesi-scuola">Scuola</label>
          <select id="tesi-scuola" name="scuola" defaultValue={filtri.scuola ?? ''}>
            <option value="">Tutte</option>
            {scuole.map((s) => (
              <option key={s.id} value={s.slug ?? ''}>
                {s.nome}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.campo}>
          <label htmlFor="tesi-livello">Livello</label>
          <select id="tesi-livello" name="livello" defaultValue={filtri.livello ?? ''}>
            <option value="">Tutti</option>
            {LIVELLI.map((l) => (
              <option key={l} value={l}>
                {LIVELLO_LABELS[l]}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.campo}>
          <label htmlFor="tesi-anno">Anno accademico</label>
          <select id="tesi-anno" name="anno" defaultValue={filtri.anno ?? ''}>
            <option value="">Tutti</option>
            {anni.map((a) => (
              <option key={a} value={a.replace('/', '-')}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.campo}>
          <label htmlFor="tesi-sessione">Sessione</label>
          <select id="tesi-sessione" name="sessione" defaultValue={filtri.sessione ?? ''}>
            <option value="">Tutte</option>
            {SESSIONI_TESI.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primario">
          Cerca
        </button>
      </form>

      <p className={styles.conteggio} role="status">
        {n === 1 ? '1 tesi' : `${n.toLocaleString('it-IT')} tesi`}
        {filtri.q ? ` per “${filtri.q}”` : ''}
        {scuolaAttiva ? ` · ${scuolaAttiva.nome}` : ''}
        {filtri.livello ? ` · ${LIVELLO_LABELS[filtri.livello]}` : ''}
        {filtri.anno ? ` · A.A. ${filtri.anno.replace('-', '/')}` : ''}
        {filtri.sessione ? ` · sessione ${nomeSessione(filtri.sessione)?.toLowerCase()}` : ''}
        {filtrato ? (
          <>
            {' · '}
            <Link href={hrefArchivio({})}>Togli i filtri</Link>
          </>
        ) : null}
      </p>

      {risultati.docs.length > 0 ? (
        <table className={styles.tabella}>
          <caption className="visually-hidden">Tesi dell’archivio</caption>
          <thead>
            <tr>
              <th scope="col">Tesi</th>
              <th scope="col">Studente</th>
              <th scope="col">Scuola</th>
              <th scope="col">Livello</th>
              <th scope="col">Anno</th>
            </tr>
          </thead>
          <tbody>
            {risultati.docs.map((t) => {
              const scuola = typeof t.scuola === 'object' ? t.scuola : null
              return (
                <tr key={t.id}>
                  <th scope="row">
                    <Link href={percorsoTesi(t.slug)} className={styles.titolo}>
                      {t.titolo}
                    </Link>
                    {t.sottotitolo ? (
                      <span className={styles.sottotitolo}>{t.sottotitolo}</span>
                    ) : null}
                    {t.relatore ? (
                      <span className={styles.relatore}>Relatore: {t.relatore}</span>
                    ) : null}
                  </th>
                  <td data-label="Studente">{t.autore}</td>
                  <td data-label="Scuola">{scuola?.nome ?? '–'}</td>
                  <td data-label="Livello">{t.livello ? LIVELLO_BREVI[t.livello] : '–'}</td>
                  <td data-label="Anno" className={styles.anno}>
                    {t.annoAccademico}
                    {t.sessione ? (
                      <span className={styles.sessione}>{nomeSessione(t.sessione)}</span>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <p className={styles.vuoto}>
          {filtrato ? (
            <>
              Nessuna tesi trovata con questi filtri.{' '}
              <Link href={hrefArchivio({})}>Mostra tutto l’archivio</Link>.
            </>
          ) : (
            'L’archivio è ancora vuoto: le tesi arrivano man mano che la segreteria e la biblioteca le caricano.'
          )}
        </p>
      )}

      <Pagination
        page={risultati.page ?? 1}
        totalPages={risultati.totalPages}
        hrefFor={(p) => hrefArchivio({ ...filtri, pagina: p })}
      />
    </div>
  )
}
