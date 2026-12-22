/**
 * Link ai file. Tutti i PDF, del sito e di altri siti, si aprono nel visualizzatore
 * (componente Visualizzatore, montato nel layout del sito), che intercetta il clic sui link
 * con `data-anteprima` e, per sicurezza, su qualsiasi altro link a un PDF (Fede 2026-12-22).
 * Senza JavaScript, o con Ctrl/Cmd+clic, il link resta un link normale.
 * I PDF di altri siti il browser non li può leggere direttamente (CORS e CSP): passano dalla
 * rotta /anteprima-esterna del sito. Le immagini di altri siti e gli altri file (DOCX, ZIP…)
 * restano link normali.
 */
export function isPdf(url: string | null | undefined, mimeType?: string | null): boolean {
  if (mimeType) return mimeType === 'application/pdf'
  return Boolean(url && /\.pdf(?:[?#]|$)/i.test(url))
}

const ESTENSIONI_IMMAGINE = /\.(?:jpe?g|png|webp|gif|avif|svg)(?:[?#]|$)/i

export function isImmagine(url: string | null | undefined, mimeType?: string | null): boolean {
  if (mimeType) return mimeType.startsWith('image/')
  return Boolean(url && ESTENSIONI_IMMAGINE.test(url))
}

/**
 * Il file è servito dal sito stesso? Il visualizzatore legge il PDF con fetch: i file di
 * altri siti non si possono leggere (CORS e CSP), quindi per quelli resta il link.
 */
export function fileDelSito(url: string): boolean {
  if (url.startsWith('/')) return !url.startsWith('//')
  const sito = process.env.NEXT_PUBLIC_SERVER_URL
  if (!sito) return false
  try {
    return new URL(url).origin === new URL(sito).origin
  } catch {
    return false
  }
}

/** Indirizzo web di un altro sito (http/https, anche senza protocollo: //esempio.it/…). */
export function fileEsterno(url: string): boolean {
  return !fileDelSito(url) && /^(?:https?:)?\/\//i.test(url)
}

/** Rotta del sito che legge i PDF di altri siti per il visualizzatore. */
export const ROTTA_PDF_ESTERNO = '/anteprima-esterna'

/**
 * Indirizzo da cui il visualizzatore legge il file: lo stesso per i file del sito, la rotta
 * /anteprima-esterna per i PDF di altri siti. Con `scarica` la rotta propone il salvataggio.
 */
export function indirizzoLettura(url: string, { scarica = false } = {}): string {
  if (!fileEsterno(url)) return url
  const assoluto = url.startsWith('//') ? `https:${url}` : url
  return `${ROTTA_PDF_ESTERNO}?url=${encodeURIComponent(assoluto)}${scarica ? '&scarica=1' : ''}`
}

export type TipoAnteprima = 'pdf' | 'immagine'

/** Che cosa mostra il visualizzatore per questo file, o null se il file si apre come link. */
export function tipoAnteprima(
  url: string | null | undefined,
  mimeType?: string | null,
): TipoAnteprima | null {
  if (!url) return null
  if (fileDelSito(url)) {
    if (isPdf(url, mimeType)) return 'pdf'
    if (isImmagine(url, mimeType)) return 'immagine'
    return null
  }
  return fileEsterno(url) && isPdf(url, mimeType) ? 'pdf' : null
}

export type AttributiFile = {
  download?: true
  'aria-haspopup'?: 'dialog'
  'data-anteprima'?: TipoAnteprima
  'data-titolo'?: string
  'data-file'?: string
  'data-info'?: string
}

/**
 * Attributi del link a un file: anteprima nel visualizzatore per tutti i PDF e per le
 * immagini del sito, `download` per gli altri file se richiesto.
 * `titolo`, `filename` e `info` (es. «PDF · 1,2 MB») compaiono nella barra del visualizzatore.
 */
export function attributiFile(
  url: string,
  {
    mimeType,
    scarica = false,
    titolo,
    filename,
    info,
  }: {
    mimeType?: string | null
    scarica?: boolean
    titolo?: string | null
    filename?: string | null
    info?: string | null
  } = {},
): AttributiFile {
  const tipo = tipoAnteprima(url, mimeType)
  if (tipo) {
    return {
      'aria-haspopup': 'dialog',
      'data-anteprima': tipo,
      ...(titolo ? { 'data-titolo': titolo } : {}),
      ...(filename ? { 'data-file': filename } : {}),
      ...(info ? { 'data-info': info } : {}),
    }
  }
  return scarica ? { download: true } : {}
}
