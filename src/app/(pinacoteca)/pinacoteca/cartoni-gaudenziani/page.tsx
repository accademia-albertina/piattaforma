import salaCartoni from '@/assets/pinacoteca/sala-cartoni.webp'
import { ImmagineOpera } from '@/components/pinacoteca/ImmagineOpera'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { CARTONI, PIETA } from '@/content/pinacoteca/cartoni'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/cartoni-gaudenziani',
    'I Cartoni Gaudenziani',
    'Cinquantanove cartoni preparatori di Gaudenzio Ferrari e della sua scuola, donati da re Carlo Alberto nel 1832 all’Accademia Albertina.',
  )

export default async function CartoniGaudenziani() {
  return (
    <>
      <TestataMuseo
        occhiello="Sala dei cartoni"
        titolo="I Cartoni Gaudenziani"
        sommario="Cinquantanove disegni preparatori di Gaudenzio Ferrari e della sua scuola, dal 1515 al 1610."
        sfondo={salaCartoni}
        briciole={[
          { label: 'Home', href: await homePinacoteca() },
          { label: 'I Cartoni Gaudenziani' },
        ]}
      />
      <div>
        <div className={`container ${styles.pagina}`}>
          <div className={styles.colonne}>
            <div>
              <p>
                La raccolta arrivò in Accademia nel 1832, donata da re Carlo Alberto. I cartoni si
                riferiscono quasi tutti a importanti dipinti di Gaudenzio Ferrari e della sua
                scuola, e hanno un’unica provenienza: le botteghe attive a Vercelli nel Cinquecento.
              </p>
              <p>
                La luce della sala è fioca perché la carta si conservi. Per chi visita è
                un’atmosfera raccolta, in cui osservare da vicino ogni disegno.
              </p>
            </div>
            <figure className={styles.figura}>
              <ImmagineOpera
                immagine={PIETA.immagine}
                alt={PIETA.alt}
                titolo={`${PIETA.autore}, ${PIETA.titolo}`}
                sizes="(min-width: 48rem) 600px, 100vw"
              />
              <figcaption>
                <p className={styles.titoloOpera}>{PIETA.titolo}</p>
                <p>
                  {PIETA.autore} ({PIETA.vita})
                </p>
                <p className={styles.nota}>{PIETA.tecnica}</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
      <div className={styles.sala}>
        <div className={`container ${styles.pagina}`}>
          {CARTONI.map((g, i) => (
            <section key={g.autore} className={styles.sezione} aria-labelledby={`autore-${i}`}>
              <h2 id={`autore-${i}`}>{g.autore}</h2>
              <ul className={styles.muro} data-anteprime>
                {g.cartoni.map((c) => {
                  const nome = c.inventario ? `Inv. ${c.inventario}` : 'Senza numero di inventario'
                  return (
                    <li key={nome}>
                      <ImmagineOpera
                        immagine={c.immagine}
                        alt={c.alt}
                        titolo={`${g.autore}, ${nome.toLowerCase()}`}
                        sizes="(min-width: 40rem) 384px, 50vw"
                      />
                      <p>{nome}</p>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
