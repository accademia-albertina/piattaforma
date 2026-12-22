import { ArrowRight, Download, Maximize2 } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import scalone from '@/assets/repertorio/scalone.webp'
import { Breadcrumbs, Fisarmonica, TestataPagina } from '@/components'
import {
  COLOPHON_WORKSHOP,
  CREDITI,
  FASI_WORKSHOP,
  HANNO_CONTRIBUITO,
  PRESENTAZIONE,
  STORIA,
} from '@/content/crediti'
import { numeriPiattaforma, numeroIt, reportWorkshop } from '@/lib/crediti'
import { PERCORSI } from '@/lib/percorsi'
import { formatDimensione } from '@/utilities/format'
import { attributiFile } from '@/utilities/pdf'

import styles from './crediti.module.css'

// I numeri si leggono dal database a ogni richiesta, come header e footer.
export const dynamic = 'force-dynamic'

const SOMMARIO =
  'Il sito dell’Accademia Albertina è progettato e sviluppato dentro l’Accademia, senza fornitori esterni per progettazione e sviluppo, e oggi è l’infrastruttura digitale di studenti, docenti e uffici.'

export const metadata: Metadata = {
  title: 'Crediti',
  description: SOMMARIO,
  alternates: { canonical: PERCORSI.crediti },
}

/**
 * Crediti: la piattaforma (presentazione e numeri dal database), la storia per anni, chi l'ha
 * realizzata e l'archivio del Workshop | Tirocinio 2022 – 2026 dalla pagina del sito WordPress.
 */
export default async function CreditiPage() {
  const [numeri, report] = await Promise.all([numeriPiattaforma(), reportWorkshop()])

  return (
    <div className={`container ${styles.pagina}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Crediti' }]} />
      <TestataPagina occhiello="Accademia" titolo="Crediti" sommario={SOMMARIO} />

      <section className={styles.copertina} aria-labelledby="piattaforma">
        <Image
          src={scalone}
          alt=""
          className={styles.foto}
          sizes="(min-width: 82.5rem) 1320px, 100vw"
          placeholder="blur"
          priority
        />
        <div className={styles.riquadro}>
          <p className={styles.etichetta}>La piattaforma</p>
          <h2 id="piattaforma" className={styles.titoloCopertina}>
            Da sito a infrastruttura digitale dell’Accademia
          </h2>
          <p>
            Contenuti, servizi e gestione in un’unica piattaforma, costruita su misura per studenti,
            docenti e uffici.
          </p>
          <div className={styles.azioni}>
            <Link href={PERCORSI.presentazione} className="btn btn-primario">
              Sfoglia la presentazione
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
            </Link>
            <a
              href={PRESENTAZIONE.pdf}
              download
              className="btn btn-secondario"
            >
              <Download size={18} strokeWidth={1.75} aria-hidden />
              Scarica il PDF
            </a>
          </div>
        </div>
      </section>

      <section aria-label="La piattaforma in numeri" className={styles.numeri}>
        <ul>
          {numeri.map((n) => (
            <li key={n.etichetta}>
              <strong>{numeroIt(n.valore)}</strong>
              <span>{n.etichetta}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="storia" className={styles.sezione}>
        <p className={styles.etichetta}>La storia</p>
        <h2 id="storia">Dal 2019 a oggi, un’unica identità</h2>
        <ol className={styles.storia}>
          {STORIA.map((t) => (
            <li key={t.anno}>
              <span className={styles.anno}>{t.anno}</span>
              <span className={styles.periodo}>{t.periodo}</span>
              <h3>{t.titolo}</h3>
              <p>{t.testo}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="chi" className={styles.sezione}>
        <p className={styles.etichetta}>Crediti</p>
        <h2 id="chi">Chi ha realizzato la piattaforma</h2>
        <ul className={styles.crediti}>
          {CREDITI.map((c) => (
            <li key={c.nome}>
              <span className={styles.ruolo}>{c.ruolo}</span>
              <h3>{c.nome}</h3>
              <p>{c.nota}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="archivio" className={`${styles.sezione} ${styles.archivio}`}>
        <p className={styles.etichetta}>Archivio · 2022 – 2026</p>
        <h2 id="archivio">Il Workshop | Tirocinio www.albertina.academy</h2>
        <p className={styles.intro}>
          Avviato nel marzo 2022, ha ricostruito il sito partendo dall’ascolto di studenti, docenti e
          uffici. Qui resta il racconto com’era.
        </p>

        <Fisarmonica
          voci={FASI_WORKSHOP.map((f) => ({
            id: f.id,
            titolo: f.titolo,
            contenuto: (
              <div className={styles.fase}>
                {f.paragrafi.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
                {f.elenco ? (
                  <ul>
                    {f.elenco.map((e) => (
                      <li key={e.voce}>
                        <strong>{e.voce}</strong>: {e.testo}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ),
          }))}
        />

        <div className={styles.colophon}>
          <h3>Colophon del workshop</h3>
          <table>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Ruolo</th>
              </tr>
            </thead>
            <tbody>
              {COLOPHON_WORKSHOP.map((v) => (
                <tr key={v.nome}>
                  <th scope="row">{v.nome}</th>
                  <td>{v.ruolo}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.contributi}>
            <strong>Hanno contribuito:</strong> {HANNO_CONTRIBUITO.join(', ')}
          </p>
        </div>

        {report.some((r) => r.media?.url) ? (
          <ul className={styles.report} aria-label="Report del workshop">
            {report.map((r) =>
              r.media?.url ? (
                <li key={r.filename}>
                  <span className={styles.ruolo}>PDF · {r.anni}</span>
                  <h3>{r.titolo}</h3>
                  {r.media.filesize ? <p>{formatDimensione(r.media.filesize)}</p> : null}
                  <a
                    href={r.media.url}
                    className={styles.apri}
                    {...attributiFile(r.media.url, {
                      mimeType: r.media.mimeType,
                      titolo: r.titolo,
                      filename: r.media.filename,
                    })}
                  >
                    <Maximize2 size={18} strokeWidth={1.75} aria-hidden />
                    Apri nel visualizzatore <span className="visually-hidden">{r.titolo}</span>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        ) : null}
      </section>
    </div>
  )
}
