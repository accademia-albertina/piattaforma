import Image from 'next/image'

import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { TestoMuseo } from '@/components/pinacoteca/TestoMuseo'
import { ORGANIZZAZIONE } from '@/content/pinacoteca'
import { FONTE_STORIA, STORIA } from '@/content/pinacoteca/storia'
import { leggiVisita } from '@/lib/pinacoteca'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/la-pinacoteca',
    'La Pinacoteca',
    'Storia e sede della Pinacoteca Albertina, dal convento di San Francesco da Paola alla donazione di Carlo Alberto. Organizzazione e contatti.',
  )

export default async function LaPinacoteca() {
  const visita = await leggiVisita()
  return (
    <>
      <TestataMuseo
        occhiello="La Pinacoteca"
        titolo="Storia, persone, contatti"
        sommario="Dodici sale nel palazzo dell’Accademia Albertina, dove un tempo sorgeva un convento."
        briciole={[{ label: 'Home', href: await homePinacoteca() }, { label: 'La Pinacoteca' }]}
      />
      <div className={`container ${styles.pagina}`}>
        <section className={styles.sezione} aria-labelledby="storia">
          <h2 id="storia">La nostra storia</h2>
          {STORIA.map((c) => (
            <div
              key={c.titolo}
              className={styles.capitolo}
              data-con-foto={c.immagine ? true : undefined}
            >
              <div>
                <h3>{c.titolo}</h3>
                <p className={styles.sottotitolo}>{c.sottotitolo}</p>
                <TestoMuseo blocchi={c.testo} />
              </div>
              {c.immagine && (
                <Image
                  src={c.immagine}
                  alt={c.alt ?? ''}
                  sizes="(min-width: 48rem) 400px, 100vw"
                  className={styles.fotoAlta}
                />
              )}
            </div>
          ))}
          <div className={styles.nota}>
            <TestoMuseo blocchi={[FONTE_STORIA]} />
          </div>
        </section>

        <div className={`${styles.sezione} ${styles.colonne}`}>
          <section aria-labelledby="organizzazione">
            <h2 id="organizzazione">Organizzazione</h2>
            <ul className={styles.voci}>
              {ORGANIZZAZIONE.map((p) => (
                <li key={p.nome}>
                  <h3>{p.nome}</h3>
                  <p className={styles.sottotitolo}>{p.ruolo}</p>
                  {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="contatti">
            <h2 id="contatti">Scrivici o chiama</h2>
            <dl className={styles.dati}>
              <div>
                <dt>Indirizzo</dt>
                <dd>
                  {visita.via}, {visita.cap} {visita.citta}
                </dd>
              </div>
              <div>
                <dt>Telefono</dt>
                <dd>
                  <a href={visita.telefono.href}>{visita.telefono.label}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${visita.email}`}>{visita.email}</a>
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  )
}
