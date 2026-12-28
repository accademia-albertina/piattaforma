import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { Testo } from '@/components/Testo/Testo'
import { VideoYoutube } from '@/components/VideoYoutube/VideoYoutube'
import { leggiApprofondimenti } from '@/lib/pinacoteca'

import styles from '../../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../../sito'

type Props = { params: Promise<{ slug: string }> }

const cerca = async ({ params }: Props) => {
  const { slug } = await params
  return (await leggiApprofondimenti()).find((a) => a.slug === slug) ?? notFound()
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
        {a.corpo && <Testo data={a.corpo} className={styles.testo} />}
        {a.video.length > 0 && (
          <div className={styles.video}>
            {a.video.map((id, i) => (
              <VideoYoutube
                key={id}
                id={id}
                titolo={a.titolo}
                numero={a.video.length > 1 ? `${i + 1} di ${a.video.length}` : undefined}
              />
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
