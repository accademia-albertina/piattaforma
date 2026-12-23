import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { Testo } from '@/components/Testo/Testo'
import { VideoYoutube } from '@/components/VideoYoutube/VideoYoutube'
import { NOME_PINACOTECA, SEDE } from '@/content/pinacoteca'
import { ETICHETTE_STATO, oggiATorino, periodoMostra, statoMostra } from '@/lib/mostre'
import { leggiEventi } from '@/lib/pinacoteca'

import styles from '../../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca, urlPinacoteca } from '../../sito'

type Props = { params: Promise<{ slug: string }> }

const cerca = async ({ params }: Props) => {
  const { slug } = await params
  return (await leggiEventi()).find((e) => e.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const e = await cerca(props)
  return metadatiPagina(`/mostre/${e.slug}`, e.titolo, e.testo)
}

export default async function PaginaMostra(props: Props) {
  const e = await cerca(props)
  const radice = await radicePinacoteca()
  const luogo = e.luogo ?? 'Pinacoteca Albertina'
  return (
    <>
      <DatiStrutturati
        dati={{
          '@type': e.tipo === 'mostra' ? 'ExhibitionEvent' : 'Event',
          name: e.titolo,
          description: e.testo,
          url: `${urlPinacoteca()}/mostre/${e.slug}`,
          ...(e.inizio ? { startDate: e.inizio } : {}),
          endDate: e.fine,
          location: {
            '@type': 'Place',
            name: e.luogo ?? NOME_PINACOTECA,
            address: `${SEDE.via}, ${SEDE.cap} ${SEDE.citta}`,
          },
        }}
      />
      <TestataMuseo
        occhiello={e.tipo === 'mostra' ? 'Mostra' : 'Evento'}
        titolo={e.titolo}
        sommario={e.testo}
        briciole={[
          { label: 'Home', href: await homePinacoteca() },
          { label: 'Mostre ed eventi', href: `${radice}/mostre` },
          { label: e.titolo },
        ]}
      />
      <article className={`container ${styles.pagina}`}>
        <div className={`${styles.colonne} ${styles.articolo}`}>
          <div>
            {e.immagine && (
              <Image
                src={e.immagine}
                alt={e.alt ?? ''}
                sizes="(min-width: 64rem) 800px, 100vw"
                className={`${styles.foto} ${styles.fotoArticolo}`}
              />
            )}
            {e.corpo && <Testo data={e.corpo} className={styles.testo} />}
            {e.video.length > 0 && (
              <div className={styles.video}>
                {e.video.map((id, i) => (
                  <VideoYoutube key={id} id={id} titolo={`${e.titolo}, video ${i + 1}`} />
                ))}
              </div>
            )}
          </div>
          <aside aria-label="In breve">
            <dl className={styles.dati}>
              <div>
                <dt>Quando</dt>
                <dd>
                  {periodoMostra(e)}
                  <br />
                  {ETICHETTE_STATO[statoMostra(e, oggiATorino())]}
                </dd>
              </div>
              <div>
                <dt>Dove</dt>
                <dd>{luogo}</dd>
              </div>
            </dl>
            {e.href && (
              <div className={styles.azioni}>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondario"
                >
                  Sito della mostra
                  <ArrowUpRight strokeWidth={1.75} aria-hidden />
                  <span className="visually-hidden"> (si apre in una nuova scheda)</span>
                </a>
              </div>
            )}
          </aside>
        </div>
        <nav aria-label="Altre mostre" className={styles.navigazione}>
          <a href={`${radice}/mostre`}>
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            Tutte le mostre e gli eventi
          </a>
        </nav>
      </article>
    </>
  )
}
