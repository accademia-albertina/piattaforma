import { ElencoMostre } from '@/components/pinacoteca/ElencoMostre'
import { TestataMuseo } from '@/components/pinacoteca/TestataMuseo'
import { oggiATorino, statoMostra } from '@/lib/mostre'
import { leggiEventi, leggiVisita } from '@/lib/pinacoteca'

import styles from '../pagine.module.css'
import { homePinacoteca, metadatiPagina, radicePinacoteca } from '../sito'

export const generateMetadata = () =>
  metadatiPagina(
    '/mostre',
    'Mostre ed eventi',
    'Mostre, laboratori e workshop della Pinacoteca Albertina di Torino: in corso, in arrivo e concluse.',
  )

export default async function Mostre() {
  const radice = `${await radicePinacoteca()}/mostre`
  const oggi = oggiATorino()
  const [eventi, visita] = await Promise.all([leggiEventi(), leggiVisita()])
  const aperte = eventi.filter((e) => statoMostra(e, oggi) !== 'conclusa')
  const concluse = eventi.filter((e) => statoMostra(e, oggi) === 'conclusa')
  return (
    <>
      <TestataMuseo
        occhiello="Pinacoteca"
        titolo="Mostre ed eventi"
        sommario="Le mostre temporanee, i laboratori e i workshop tra le sale della collezione."
        briciole={[{ label: 'Home', href: await homePinacoteca() }, { label: 'Mostre ed eventi' }]}
      />
      <div className={`container ${styles.pagina}`}>
        <section className={styles.sezione} aria-labelledby="aperte">
          <h2 id="aperte">In corso e in arrivo</h2>
          {aperte.length ? (
            <ElencoMostre mostre={aperte} oggi={oggi} radice={radice} />
          ) : (
            <p className={styles.intro}>
              In questo momento non ci sono mostre temporanee. La collezione permanente è aperta
              tutti i giorni tranne {visita.tranne}.
            </p>
          )}
        </section>
        {concluse.length > 0 && (
          <section className={styles.sezione} aria-labelledby="concluse">
            <h2 id="concluse">Concluse</h2>
            <ElencoMostre mostre={concluse} oggi={oggi} radice={radice} />
          </section>
        )}
      </div>
    </>
  )
}
