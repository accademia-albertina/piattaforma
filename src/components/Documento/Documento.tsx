import { Download, Maximize2 } from 'lucide-react'

import { formatDimensione, formatTipoFile } from '@/utilities/format'
import { attributiFile, indirizzoLettura, tipoAnteprima } from '@/utilities/pdf'

import { AnteprimaPdf } from '../Visualizzatore/AnteprimaPdf'

import styles from './Documento.module.css'

export type DocumentoProps = {
  /** Titolo del documento, es. “Regolamento tasse 2026-27”. */
  nome: string
  url: string
  filename?: string | null
  mimeType?: string | null
  filesize?: number | null
  /** Testo breve sotto il titolo. */
  descrizione?: string | null
  /** Anteprima del PDF nella pagina (no quando il testo è già nella pagina). */
  anteprima?: boolean | null
  /** Id del titolo (da cambiare se nella pagina ci sono più documenti). */
  id: string
}

/**
 * Documento in evidenza nella pagina (es. il regolamento delle tasse): titolo, formato e peso,
 * pulsanti per aprirlo e scaricarlo e l'anteprima del PDF incorporata (visualizzatore del
 * sito, PDF.js nel browser: funziona anche sul telefono). «Apri» porta il PDF a schermo intero;
 * anche i PDF di altri siti (letti dalla rotta /anteprima-esterna).
 */
export function Documento({
  nome,
  url,
  filename,
  mimeType,
  filesize,
  descrizione,
  anteprima = true,
  id,
}: DocumentoProps) {
  const pdf = tipoAnteprima(url, mimeType) === 'pdf'
  const info = [formatTipoFile(mimeType, filename), formatDimensione(filesize)].filter(Boolean)
  return (
    <section className={styles.documento} aria-labelledby={id}>
      <div className={styles.intestazione}>
        <div>
          <h2 id={id} className={styles.nome}>
            {nome}
          </h2>
          {descrizione ? <p className={styles.descrizione}>{descrizione}</p> : null}
          {info.length ? <p className={styles.info}>{info.join(' · ')}</p> : null}
        </div>
        <div className={styles.azioni}>
          {pdf ? (
            <a
              className={styles.azione}
              href={url}
              {...attributiFile(url, {
                mimeType,
                titolo: nome,
                filename,
                info: info.join(' · '),
              })}
            >
              <Maximize2 size={18} strokeWidth={1.75} aria-hidden />
              Apri <span className="visually-hidden">{nome}</span>
            </a>
          ) : null}
          <a
            className={styles.azione}
            href={indirizzoLettura(url, { scarica: true })}
            download={filename || true}
          >
            <Download size={18} strokeWidth={1.75} aria-hidden />
            Scarica <span className="visually-hidden">{nome}</span>
          </a>
        </div>
      </div>
      {pdf && anteprima !== false ? <AnteprimaPdf url={url} nome={nome} /> : null}
    </section>
  )
}
