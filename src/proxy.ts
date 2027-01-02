import { timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

import { inAnteprima, smista } from './lib/siti'

/**
 * Anteprima online: se ANTEPRIMA_PASSWORD è impostata, tutto il sito (pannello compreso)
 * chiede utente e password del browser e non viene indicizzato. In produzione la variabile non c'è.
 */
const UTENTE = process.env.ANTEPRIMA_UTENTE || 'albertina'
const PASSWORD = process.env.ANTEPRIMA_PASSWORD

function uguali(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

function autorizzato(req: NextRequest) {
  const [tipo, valore] = (req.headers.get('authorization') ?? '').split(' ')
  if (tipo !== 'Basic' || !valore) return false
  const testo = Buffer.from(valore, 'base64').toString('utf8')
  const i = testo.indexOf(':')
  return i > 0 && uguali(testo.slice(0, i), UTENTE) && uguali(testo.slice(i + 1), PASSWORD!)
}

/** Due siti, una sola applicazione: il dominio richiesto decide quale mostrare (src/lib/siti.ts). */
function instrada(req: NextRequest) {
  const esito = smista({
    host: req.headers.get('host'),
    percorso: req.nextUrl.pathname,
    anteprima: inAnteprima(),
  })
  if (esito.tipo === 'avanti') return NextResponse.next()
  if (esito.tipo === 'redirect') {
    const url = new URL(esito.verso, req.nextUrl)
    url.search = req.nextUrl.search
    return NextResponse.redirect(url, 308)
  }
  const url = req.nextUrl.clone()
  url.pathname = esito.verso
  return NextResponse.rewrite(url)
}

export function proxy(req: NextRequest) {
  if (!PASSWORD) return instrada(req)
  if (!autorizzato(req)) {
    return new NextResponse('Anteprima riservata', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Anteprima Accademia Albertina", charset="UTF-8"',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  }
  const res = instrada(req)
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}

export const config = {
  // Tutto tranne i controlli di salute (Render e monitoraggio esterno) e le icone/manifest: iPhone e
  // browser li scaricano senza password, e senza questa eccezione l'icona della schermata
  // Home diventa una lettera su fondo colorato. Escluse anche le immagini (_next/image,
  // _next/static, file media): l'ottimizzatore di Next le scarica dal server stesso senza
  // password, e con il 401 le immagini non comparivano. Sono file pubblici, nessun dato riservato.
  // Escluse anche le risorse di PDF.js (worker, font): le scarica il worker del visualizzatore.
  // Esclusa anche /anteprima-esterna (PDF pubblici di altri siti per il visualizzatore): la
  // legge PDF.js, come i file media; ha le sue difese (src/lib/pdf-esterno.ts).
  matcher: [
    '/((?!salute$|salute/completa$|_next/static/|_next/image|api/media/file/|anteprima-esterna$|pdfjs/|pannello/|brand/|icon\\.png|apple-icon\\.png|apple-touch-icon|favicon\\.ico).*)',
  ],
}
