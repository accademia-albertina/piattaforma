import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CATEGORIA_LABELS } from '@/access/avvisi'
import { Attachments, Breadcrumbs, Tag, TestataPagina } from '@/components'
import { StampaPagina } from '@/components/StampaPagina/StampaPagina'
import { Testo } from '@/components/Testo/Testo'
import { altriAvvisi, categorieAvviso, hrefAvvisi, sommarioAvviso, trovaAvviso } from '@/lib/avvisi'
import type { Media, Scuola } from '@/payload-types'
import { formatData } from '@/utilities/format'

import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { ACCADEMIA } from '@/lib/dati-strutturati'
import { firmaAvviso } from '@/lib/firma-avviso'
import { immagineSocial, metadati, urlAssoluto } from '@/lib/seo'
import { percorsoAvviso } from '@/lib/percorsi'
import styles from './avviso.module.css'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const avviso = await trovaAvviso((await params).slug)
  if (!avviso) return { title: 'Avviso non trovato' }
  return metadati({
    titolo: avviso.titolo,
    descrizione: sommarioAvviso(avviso),
    percorso: percorsoAvviso(avviso.slug),
    immagine: immagineSocial(avviso.immagine),
    pubblicatoIl: avviso.pubblicatoIl,
    modificatoIl: avviso.updatedAt,
  })
}

export default async function AvvisoPage({ params }: Props) {
  const avviso = await trovaAvviso((await params).slug)
  if (!avviso) notFound()

  const scuole = (avviso.scuole ?? []).filter((s): s is Scuola => typeof s === 'object')
  const categorie = categorieAvviso(avviso)
  const firma = firmaAvviso(avviso)
  const altri = await altriAvvisi(avviso)
  const nomeCategoria = altri.categoria ? CATEGORIA_LABELS[altri.categoria] : null
  const allegati = (avviso.allegati ?? []).flatMap((a) => {
    const file = a.file as Media | number
    return typeof file === 'object' && file.url
      ? [
          {
            nome: a.nome,
            url: file.url,
            filename: file.filename,
            mimeType: file.mimeType,
            filesize: file.filesize,
          },
        ]
      : []
  })

  const jsonLd = {
    '@type': 'NewsArticle',
    headline: avviso.titolo,
    datePublished: avviso.pubblicatoIl,
    dateModified: avviso.updatedAt,
    publisher: ACCADEMIA,
    ...(firma
      ? {
          author: firma.persona
            ? {
                '@type': 'Person',
                name: firma.nome.replace(/^Prof\.(ssa)? /, ''),
                ...(firma.href ? { url: urlAssoluto(firma.href) } : {}),
              }
            : { '@type': 'Organization', name: firma.nome, parentOrganization: ACCADEMIA },
        }
      : {}),
  }

  return (
    <article className={`container ${styles.page}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Avvisi', href: '/avvisi' },
          { label: avviso.titolo },
        ]}
      />
      <TestataPagina
        occhiello={nomeCategoria ? `Avvisi · ${nomeCategoria}` : 'Avvisi'}
        titolo={avviso.titolo}
        dimensione="compatto"
      >
        {firma ? (
          <p className={styles.firma}>
            {firma.href ? <Link href={firma.href}>{firma.nome}</Link> : firma.nome}
          </p>
        ) : null}
        <p className={styles.meta}>
          Pubblicato il{' '}
          <time dateTime={avviso.pubblicatoIl}>{formatData(avviso.pubblicatoIl)}</time>
        </p>
      </TestataPagina>

      <div className={styles.corpo}>
        <div className={styles.principale}>
          {avviso.contenuto ? <Testo data={avviso.contenuto} className={styles.body} /> : null}
          <Attachments items={allegati} />
        </div>

        {/* Da computer a destra, da telefono dopo il testo */}
        <aside className={styles.lato} aria-label="Dettagli dell’avviso">
          <dl className={styles.dettagli}>
            {categorie.length > 0 ? (
              <div>
                <dt>Categorie</dt>
                <dd>
                  <ul className={styles.tags}>
                    {categorie.map((c) => (
                      <li key={c.label}>
                        <Tag href={c.href} tone={c.evidenza ? 'brand' : 'neutral'}>
                          {c.label}
                        </Tag>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ) : null}
            {scuole.length > 0 ? (
              <div>
                <dt>{scuole.length === 1 ? 'Scuola' : 'Scuole'}</dt>
                <dd>{scuole.map((sc) => sc.nome).join(', ')}</dd>
              </div>
            ) : null}
          </dl>
          <StampaPagina />

          {altri.avvisi.length > 0 ? (
            <nav className={styles.altri} aria-labelledby="altri-avvisi">
              <h2 id="altri-avvisi">
                {nomeCategoria ? `Altri avvisi · ${nomeCategoria}` : 'Altri avvisi'}
              </h2>
              <ul>
                {altri.avvisi.map((a) => (
                  <li key={a.id}>
                    <time dateTime={a.pubblicatoIl}>{formatData(a.pubblicatoIl)}</time>
                    <Link href={`/avvisi/${a.slug}`}>{a.titolo}</Link>
                  </li>
                ))}
              </ul>
              <Link
                href={hrefAvvisi(altri.categoria ? { categoria: altri.categoria } : {})}
                className={styles.tutti}
              >
                {nomeCategoria ? `Tutti gli avvisi · ${nomeCategoria}` : 'Tutti gli avvisi'}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
              </Link>
            </nav>
          ) : null}
        </aside>
      </div>

      <DatiStrutturati dati={jsonLd} />
    </article>
  )
}
