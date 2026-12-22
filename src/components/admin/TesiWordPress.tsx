/**
 * Sezione di /admin/integrazioni per importare nell'archivio le tesi consegnate col form del
 * sito WordPress. Il CSV con i dati degli invii lo carica l'amministratore (contiene nomi di
 * studenti: non sta nel codice); i PDF si prendono dalla cartella «Tesi» su Drive.
 * Modulo semplice in POST: funziona anche senza JavaScript.
 */
import type { StatoImportTesi } from '@/lib/tesi-import-server'

import styles from './Drive.module.css'

export type PropsTesiWordPress = {
  stato: StatoImportTesi | null
  importate: number
  attivo: boolean
}

const numero = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

const data = new Intl.DateTimeFormat('it-IT', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/Rome',
})

function Elenco({ voci, titolo, nota }: { voci: string[]; titolo: string; nota?: string }) {
  if (!voci.length) return null
  return (
    <details>
      <summary>
        {numero(voci.length)} {titolo}
      </summary>
      {nota && <p className={styles.nota}>{nota}</p>}
      <ul className={styles.elenco}>
        {voci.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
    </details>
  )
}

export default function TesiWordPress({ stato: s, importate, attivo }: PropsTesiWordPress) {
  return (
    <section aria-labelledby="tesi" className={styles.scheda}>
      <h2 id="tesi">Tesi dal sito WordPress</h2>
      <p>
        Crea nell’archivio tesi una scheda per ogni tesi consegnata col modulo del sito attuale. I
        PDF restano dove sono, nella cartella <strong>Tesi</strong> su Drive: il sito li mostra solo
        a chi entra con l’account. Puoi rilanciarla: le tesi già importate si saltano.
      </p>
      <dl className={styles.dati}>
        <dt>Già nell’archivio</dt>
        <dd>{numero(importate)} tesi importate dal sito attuale</dd>
      </dl>
      {attivo ? (
        <form
          method="post"
          action="/api/wp-import/tesi"
          encType="multipart/form-data"
          className={styles.caricaFile}
        >
          <label htmlFor="csv-tesi">File CSV degli invii del modulo Tesi</label>
          <input id="csv-tesi" name="csv" type="file" accept=".csv,text/csv" required />
          <button type="submit" className={styles.primario}>
            Importa le tesi
          </button>
        </form>
      ) : (
        <p className={styles.nota}>Prima collega Google Drive: i PDF delle tesi sono lì.</p>
      )}

      {s && (
        <div className={styles.esitoWp}>
          <h3>Ultima importazione · {data.format(new Date(s.finitoIl))}</h3>
          {s.errore ? (
            <p role="alert">{s.errore}</p>
          ) : (
            <ul>
              <li>
                {numero(s.importate)} tesi importate, {numero(s.giaPresenti)} già presenti, su{' '}
                {numero(s.righe)} nel file.
              </li>
            </ul>
          )}
          <Elenco
            voci={s.senzaPdf}
            titolo="tesi senza PDF nella cartella"
            nota="Carica il PDF nella cartella Tesi su Drive e rilancia, oppure aggiungilo dalla scheda."
          />
          <Elenco voci={s.scartate} titolo="tesi non importate" />
          <Elenco
            voci={s.pdfNonAbbinati}
            titolo="PDF della cartella senza tesi corrispondente"
            nota="Tesi consegnate prima del modulo o con un nome diverso: si aggiungono a mano."
          />
        </div>
      )}
    </section>
  )
}
