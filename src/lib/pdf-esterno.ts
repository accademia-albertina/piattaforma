import http from 'node:http'
import https from 'node:https'
import { BlockList, isIP, type LookupFunction } from 'node:net'
import { lookup as dnsLookup } from 'node:dns'
import { Readable } from 'node:stream'

/**
 * Lettura dei PDF di altri siti per il visualizzatore (rotta /anteprima-esterna).
 * Il browser non può leggerli direttamente (CORS e CSP connect-src 'self'): il sito li
 * scarica e li ripassa così come sono, in streaming, senza tenerli in memoria (Render 512 MB).
 *
 * Difese, perché la rotta non diventi un proxy aperto o una porta verso la rete interna:
 * - solo http/https sulle porte standard, niente utente e password nell'indirizzo;
 * - il nome del sito si risolve con un controllo sull'indirizzo IP effettivo (anche dopo i
 *   reindirizzamenti, massimo 5): niente reti private, locali, di servizio o multicast;
 * - solo PDF veri (il file deve iniziare con «%PDF-»), al massimo 50 MB, 20 secondi per
 *   iniziare e 2 minuti per finire;
 * - al massimo 4 letture contemporanee;
 * - risponde solo alle richieste che partono dal sito stesso (Sec-Fetch-Site).
 */

export const LIMITE_BYTE = 50 * 1024 * 1024
/** Tempo per avere la risposta e il primo pezzo del file, e per trasferirlo tutto. */
const TEMPO_RISPOSTA = 20_000
const TEMPO_TRASFERIMENTO = 120_000
const MAX_REINDIRIZZAMENTI = 5
const MAX_CONTEMPORANEE = 4

const vietati = new BlockList()
for (const [rete, bit] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
] as const)
  vietati.addSubnet(rete, bit, 'ipv4')
for (const [rete, bit] of [
  ['2001::', 32], // Teredo: contiene un IPv4
  ['2001:db8::', 32],
  ['2002::', 16], // 6to4: contiene un IPv4
] as const)
  vietati.addSubnet(rete, bit, 'ipv6')

/** L'indirizzo IP è pubblico? Gli IPv4 scritti come IPv6 (::ffff:a.b.c.d) valgono come IPv4. */
export function ipPubblico(ip: string): boolean {
  const mappato = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)
  if (mappato) return ipPubblico(mappato[1])
  const tipo = isIP(ip)
  if (tipo === 4) return !vietati.check(ip, 'ipv4')
  // IPv6: pubblici solo gli indirizzi 2000::/3. Restano fuori quelli locali e le forme che
  // incapsulano un IPv4 (::127.0.0.1, ::ffff:0:…, 64:ff9b::…), che porterebbero alla rete interna.
  if (tipo === 6) return /^[23][0-9a-f]{3}:/i.test(ip) && !vietati.check(ip, 'ipv6')
  return false
}

export class ErrorePdfEsterno extends Error {
  constructor(
    message: string,
    readonly stato: number,
  ) {
    super(message)
  }
}

/** Controlla l'indirizzo richiesto: restituisce l'URL o lancia ErrorePdfEsterno (400). */
export function indirizzoValido(valore: string | null): URL {
  let url: URL
  try {
    url = new URL(valore ?? '')
  } catch {
    throw new ErrorePdfEsterno('Indirizzo non valido', 400)
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:')
    throw new ErrorePdfEsterno('Sono ammessi solo indirizzi web', 400)
  if (url.username || url.password) throw new ErrorePdfEsterno('Indirizzo non valido', 400)
  if (url.port && url.port !== '80' && url.port !== '443')
    throw new ErrorePdfEsterno('Porta non ammessa', 400)
  const host = url.hostname.replace(/^\[|\]$|\.$/g, '')
  if (isIP(host) && !ipPubblico(host)) throw new ErrorePdfEsterno('Indirizzo non ammesso', 400)
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal'))
    throw new ErrorePdfEsterno('Indirizzo non ammesso', 400)
  return url
}

/** Risoluzione DNS che rifiuta gli indirizzi non pubblici (vale per ogni connessione). */
const lookupSicuro: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (err, indirizzi) => {
    if (err) return callback(err, '', 0)
    const lista = indirizzi as unknown as { address: string; family: number }[]
    const buono = lista.find((i) => ipPubblico(i.address))
    if (!buono || lista.some((i) => !ipPubblico(i.address))) {
      return callback(new ErrorePdfEsterno('Indirizzo non ammesso', 400), '', 0)
    }
    if ((options as { all?: boolean }).all) {
      return (callback as unknown as (e: null, a: typeof lista) => void)(null, [buono])
    }
    callback(null, buono.address, buono.family)
  })
}

function richiesta(url: URL, segnale: AbortSignal): Promise<http.IncomingMessage> {
  const modulo = url.protocol === 'https:' ? https : http
  return new Promise((risolvi, rifiuta) => {
    const req = modulo.get(
      url,
      {
        lookup: lookupSicuro,
        signal: segnale,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AccademiaAlbertina-Anteprima/1.0)',
          Accept: 'application/pdf,*/*;q=0.5',
        },
      },
      risolvi,
    )
    req.on('error', rifiuta)
  })
}

let inCorso = 0

export type PdfEsterno = {
  corpo: ReadableStream<Uint8Array>
  lunghezza: number | null
  nomeFile: string
}

function nomeDaUrl(url: URL) {
  try {
    const nome = decodeURIComponent(url.pathname.split('/').pop() ?? '')
    return /\.pdf$/i.test(nome) ? nome : 'documento.pdf'
  } catch {
    return 'documento.pdf'
  }
}

/**
 * Scarica il PDF e restituisce il flusso da girare al browser. Il primo pezzo viene letto
 * subito per verificare che sia davvero un PDF; il resto passa man mano, con il limite di peso.
 */
export async function leggiPdfEsterno(indirizzo: URL): Promise<PdfEsterno> {
  if (inCorso >= MAX_CONTEMPORANEE) throw new ErrorePdfEsterno('Troppe richieste, riprova', 503)
  inCorso++
  const controllo = new AbortController()
  let liberato = false
  const libera = () => {
    if (liberato) return
    liberato = true
    clearTimeout(timer)
    inCorso--
  }
  // Scaduto il tempo la connessione si chiude e il posto si libera, anche se il browser
  // ha smesso di leggere senza chiudere il flusso
  const scadenza = (ms: number) =>
    setTimeout(() => {
      controllo.abort()
      libera()
    }, ms)
  let timer = scadenza(TEMPO_RISPOSTA)
  try {
    let url = indirizzo
    let risposta: http.IncomingMessage
    for (let salti = 0; ; salti++) {
      risposta = await richiesta(url, controllo.signal)
      const stato = risposta.statusCode ?? 0
      if (stato >= 300 && stato < 400 && risposta.headers.location) {
        risposta.resume()
        if (salti >= MAX_REINDIRIZZAMENTI)
          throw new ErrorePdfEsterno('Troppi reindirizzamenti', 502)
        url = indirizzoValido(new URL(risposta.headers.location, url).toString())
        continue
      }
      if (stato !== 200) {
        risposta.resume()
        throw new ErrorePdfEsterno(`Il sito ha risposto ${stato}`, stato === 404 ? 404 : 502)
      }
      break
    }
    const dichiarata = Number(risposta.headers['content-length'])
    if (dichiarata > LIMITE_BYTE) {
      risposta.destroy()
      throw new ErrorePdfEsterno('File troppo grande', 413)
    }

    // Primo pezzo: deve iniziare con «%PDF-» (alcuni server mettono qualche byte prima)
    const iteratore = risposta[Symbol.asyncIterator]() as AsyncIterator<Buffer>
    let inizio = Buffer.alloc(0)
    while (inizio.length < 1024) {
      const { value, done } = await iteratore.next()
      if (done) break
      inizio = Buffer.concat([inizio, value])
    }
    if (!inizio.subarray(0, 1024).includes('%PDF-')) {
      risposta.destroy()
      throw new ErrorePdfEsterno('Il file non è un PDF', 415)
    }

    clearTimeout(timer)
    timer = scadenza(TEMPO_TRASFERIMENTO)
    let letti = inizio.length
    async function* resto() {
      try {
        yield inizio
        for (;;) {
          const { value, done } = await iteratore.next()
          if (done) return
          letti += value.length
          if (letti > LIMITE_BYTE) throw new ErrorePdfEsterno('File troppo grande', 413)
          yield value
        }
      } finally {
        risposta.destroy()
        libera()
      }
    }
    return {
      corpo: Readable.toWeb(Readable.from(resto())) as ReadableStream<Uint8Array>,
      lunghezza: Number.isFinite(dichiarata) && dichiarata > 0 ? dichiarata : null,
      nomeFile: nomeDaUrl(url),
    }
  } catch (err) {
    libera()
    if (err instanceof ErrorePdfEsterno) throw err
    if (controllo.signal.aborted) throw new ErrorePdfEsterno('Il sito non risponde', 504)
    const causa = (err as { cause?: unknown }).cause
    if (causa instanceof ErrorePdfEsterno) throw causa
    throw new ErrorePdfEsterno('Impossibile leggere il file', 502)
  }
}
