import { ArrowLeft, ArrowRight } from 'lucide-react'
import { notFound } from 'next/navigation'

import { DatiStrutturati } from '@/components/DatiStrutturati/DatiStrutturati'
import { ImmagineOpera } from '@/components/pinacoteca/ImmagineOpera'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { Testo } from '@/components/Testo/Testo'
import { NOME_PINACOTECA } from '@/content/pinacoteca'
import { leggiCollezione } from '@/lib/pinacoteca'

import styles from '../../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca, urlPinacoteca } from '../../sito'

type Props = { params: Promise<{ slug: string }> }

const cerca = async ({ params }: Props) => {
  const { slug } = await params
  const collezione = await leggiCollezione()
  const i = collezione.findIndex((s) => s.slug === slug)
  if (i < 0) notFound()
  return { s: collezione[i], prima: collezione[i - 1], dopo: collezione[i + 1] }
}

export async function generateMetadata(props: Props) {
  const { s } = await cerca(props)
  const opere = s.opere.map((o) => o.titolo).join('; ')
  return metadatiPagina(
    `/collezione/${s.slug}`,
    `${s.autore}, ${s.opere[0].titolo}`,
    `${s.autore}${s.vita && ` (${s.vita})`} alla Pinacoteca Albertina di Torino: ${opere}. ${s.opere[0].tecnica}.`,
  )
}

export default async function PaginaOpera(props: Props) {
  const { s, prima, dopo } = await cerca(props)
  const radice = await radicePinacoteca()
  const conFoto = s.opere.some((o) => o.immagine)
  return (
    <>
      {s.opere.map((o) => (
        <DatiStrutturati
          key={o.titolo}
          dati={{
            '@type': 'VisualArtwork',
            name: o.titolo,
            creator: { '@type': 'Person', name: s.autore },
            artMedium: o.tecnica,
            url: `${urlPinacoteca()}/collezione/${s.slug}`,
            ...(o.immagine ? { image: new URL(o.immagine.src, urlPinacoteca()).toString() } : {}),
            contentLocation: { '@type': 'Museum', name: NOME_PINACOTECA },
          }}
        />
      ))}
      <TestataMuseo
        occhiello="Collezione permanente"
        titolo={s.autore}
        sommario={s.vita}
        briciole={[
          { label: 'Home', href: await homePinacoteca() },
          { label: 'Collezione', href: `${radice}/collezione` },
          { label: s.autore },
        ]}
      />
      <article className={`container ${styles.pagina}`}>
        <div className={`${styles.colonne} ${styles.scheda}`}>
          <div
            className={`${styles.quadri} ${s.opere.length === 1 && conFoto ? styles.quadroFisso : ''}`}
            data-anteprime
          >
            {s.opere.map((o, n) => (
              <figure key={o.titolo}>
                {o.immagine && (
                  <ImmagineOpera
                    immagine={o.immagine}
                    alt={o.alt ?? ''}
                    titolo={`${s.autore}, ${o.titolo}`}
                    sizes="(min-width: 64rem) 600px, 100vw"
                    priority={n === 0}
                  />
                )}
                <figcaption>
                  <h2 className={styles.titoloOpera}>{o.titolo}</h2>
                  <p>{o.tecnica}</p>
                  {o.inventario && <p className={styles.nota}>Inv. {o.inventario}</p>}
                  {!o.immagine && (
                    <p className={styles.nota}>La riproduzione di quest’opera non è disponibile.</p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
          <div>
            {s.testo && <Testo data={s.testo} className={styles.testo} />}
            {s.provenienza && (
              <p className={`${styles.nota} ${styles.provenienza}`}>
                <strong>Provenienza:</strong> {s.provenienza}
              </p>
            )}
          </div>
        </div>
        <nav aria-label="Altre opere" className={styles.navigazione}>
          <a href={prima ? `${radice}/collezione/${prima.slug}` : `${radice}/collezione`}>
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            {prima ? prima.autore : 'Tutta la collezione'}
          </a>
          <a href={dopo ? `${radice}/collezione/${dopo.slug}` : `${radice}/collezione`}>
            {dopo ? dopo.autore : 'Tutta la collezione'}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </a>
        </nav>
      </article>
    </>
  )
}
