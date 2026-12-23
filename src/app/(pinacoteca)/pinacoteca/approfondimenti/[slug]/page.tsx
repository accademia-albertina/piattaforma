import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { TestoMuseo } from '@/components/pinacoteca/TestoMuseo'
import { VideoYoutube } from '@/components/VideoYoutube/VideoYoutube'
import { APPROFONDIMENTI } from '@/content/pinacoteca/articoli'

import styles from '../../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../../sito'

type Props = { params: Promise<{ slug: string }> }

const cerca = async ({ params }: Props) => {
  const { slug } = await params
  return APPROFONDIMENTI.find((a) => a.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const a = await cerca(props)
  return metadatiPagina(`/approfondimenti/${a.slug}`, a.titolo, a.testo)
}

export default async function PaginaApprofondimento(props: Props) {
  const a = await cerca(props)
  const radice = await radicePinacoteca()
  return (
    <>
      <TestataMuseo
        occhiello="Approfondimento"
        titolo={a.titolo}
        sommario={a.testo}
        briciole={[
          { label: 'Home', href: await homePinacoteca() },
          { label: 'Collezione', href: `${radice}/collezione` },
          { label: a.titolo },
        ]}
      />
      <article className={`container ${styles.pagina}`}>
        {a.immagine && (
          <Image
            src={a.immagine}
            alt={a.alt ?? ''}
            sizes="(min-width: 64rem) 800px, 100vw"
            className={`${styles.foto} ${styles.fotoArticolo}`}
          />
        )}
        <TestoMuseo blocchi={a.corpo} />
        {a.video && (
          <div className={styles.video}>
            {a.video.map((id, i) => (
              <VideoYoutube key={id} id={id} titolo={`${a.titolo}, video ${i + 1}`} />
            ))}
          </div>
        )}
        <nav aria-label="Altri approfondimenti" className={styles.navigazione}>
          <a href={`${radice}/collezione#approfondimenti`}>
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            Tutti gli approfondimenti
          </a>
        </nav>
      </article>
    </>
  )
}
