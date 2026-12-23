import { homePinacoteca } from './sito'

import styles from './not-found.module.css'

export default async function NonTrovata() {
  const home = await homePinacoteca()
  return (
    <div className={styles.pagina}>
      <div className="container">
        <p className="eyebrow">Errore 404</p>
        <h1>Questa parete è vuota</h1>
        <p>La pagina che cerchi non c’è, o è stata spostata.</p>
        <a href={home} className="btn btn-chiaro">
          Torna alla home
        </a>
      </div>
    </div>
  )
}
