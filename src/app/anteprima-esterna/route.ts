import { ErrorePdfEsterno, indirizzoValido, leggiPdfEsterno } from '@/lib/pdf-esterno'

/**
 * PDF di altri siti per il visualizzatore: /anteprima-esterna?url=https://…/file.pdf
 * (con &scarica=1 il browser propone di salvarlo). Vedi src/lib/pdf-esterno.ts.
 */
export const dynamic = 'force-dynamic'

function errore(messaggio: string, stato: number) {
  return new Response(messaggio, {
    status: stato,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export async function GET(req: Request) {
  // Solo richieste partite dal sito (visualizzatore, pulsante Scarica). I browser vecchi
  // che non mandano l'intestazione passano: il controllo serve contro l'uso da altri siti.
  const origine = req.headers.get('sec-fetch-site')
  if (origine && origine !== 'same-origin' && origine !== 'none') {
    return errore('Richiesta non ammessa', 403)
  }
  const parametri = new URL(req.url).searchParams
  try {
    const url = indirizzoValido(parametri.get('url'))
    const pdf = await leggiPdfEsterno(url)
    const nome = encodeURIComponent(pdf.nomeFile)
    return new Response(pdf.corpo, {
      headers: {
        'Content-Type': 'application/pdf',
        ...(pdf.lunghezza ? { 'Content-Length': String(pdf.lunghezza) } : {}),
        'Content-Disposition': `${parametri.get('scarica') ? 'attachment' : 'inline'}; filename*=UTF-8''${nome}`,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "sandbox; default-src 'none'",
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  } catch (err) {
    if (err instanceof ErrorePdfEsterno) return errore(err.message, err.stato)
    return errore('Impossibile leggere il file', 502)
  }
}
