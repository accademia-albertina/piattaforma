import { ArrowRight } from 'lucide-react'

import salaRossa from '@/assets/pinacoteca/sala-rossa.webp'
import { SchedaOpera } from '@/components/pinacoteca/SchedaOpera'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { leggiApprofondimenti, leggiCollezione } from '@/lib/pinacoteca'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/collezione',
    'Collezione',
    'I capolavori della Pinacoteca Albertina: Filippo Lippi, Defendente Ferrari, Cavarozzi, i Preti, Giacomo Grosso e gli altri autori della collezione permanente.',
  )

export default async function Collezione() {
  const radice = await radicePinacoteca()
  const [collezione, approfondimenti] = await Promise.all([
    leggiCollezione(),
    leggiApprofondimenti(),
  ])
  return (
    <>
      <TestataMuseo
        occhiello="Collezione permanente"
        titolo="I capolavori"
        sommario="Dal Quattrocento al Novecento, nelle sale dell’Accademia."
        sfondo={salaRossa}
        briciole={[{ label: 'Home', href: await homePinacoteca() }, { label: 'Collezione' }]}
      />
      <div className={`container ${styles.pagina}`}>
        <section aria-labelledby="autori" className={styles.sezione}>
          <h2 id="autori">Gli autori</h2>
          <div className={styles.opere}>
            {collezione.map((s) => (
              <SchedaOpera
                key={s.slug}
                autore={s.autore}
                {...s.opere[0]}
                href={`${radice}/collezione/${s.slug}`}
              />
            ))}
          </div>
          <p className={styles.nota}>Fotografie delle opere: Fabio Amerio</p>
        </section>
        <section aria-labelledby="approfondimenti" className={styles.sezione}>
          <h2 id="approfondimenti">Approfondimenti</h2>
          <ul className={styles.voci}>
            <li>
              <h3>
                <a href={`${radice}/cartoni-gaudenziani`}>I Cartoni Gaudenziani</a>
              </h3>
              <p>I disegni preparatori di Gaudenzio Ferrari e della sua scuola.</p>
            </li>
            {approfondimenti.map((a) => (
              <li key={a.slug}>
                <h3>
                  <a href={`${radice}/approfondimenti/${a.slug}`}>{a.titolo}</a>
                </h3>
                <p>{a.testo}</p>
              </li>
            ))}
          </ul>
        </section>
        <nav aria-label="Prosegui" className={styles.navigazione}>
          <a href={`${radice}/visita`}>
            Orari e biglietti
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </a>
        </nav>
      </div>
    </>
  )
}
