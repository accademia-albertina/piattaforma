import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { serviziStatistica } from './src/lib/consenso/regole'
import { PERCORSI, SPOSTAMENTI } from './src/lib/percorsi'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const isDev = process.env.NODE_ENV !== 'production'

// Statistiche (si caricano solo dopo il consenso, vedi src/lib/consenso): i loro domini entrano
// nella CSP solo se lo strumento è configurato.
const statistiche = serviziStatistica()
const ga = statistiche.ga
  ? {
      script: ['https://www.googletagmanager.com'],
      connect: [
        'https://*.google-analytics.com',
        'https://*.analytics.google.com',
        'https://www.googletagmanager.com',
      ],
      img: ['https://*.google-analytics.com', 'https://www.googletagmanager.com'],
    }
  : { script: [], connect: [], img: [] }
const clarity = statistiche.clarity
  ? {
      script: ['https://www.clarity.ms', 'https://*.clarity.ms'],
      connect: ['https://*.clarity.ms', 'https://c.bing.com'],
      img: ['https://*.clarity.ms', 'https://c.bing.com'],
    }
  : { script: [], connect: [], img: [] }
const extra = (l: string[]) => (l.length ? ` ${l.join(' ')}` : '')

// CSP iniziale: 'unsafe-inline' sugli script serve a Next e al pannello Payload.
// Il passaggio a CSP con nonce è tracciato come lavoro successivo.
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': i decodificatori WebAssembly di PDF.js (immagini JPEG 2000 e JBIG2 nei
  // PDF scansionati). Permette solo di compilare WebAssembly, non eval di JavaScript.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ''}${extra([...ga.script, ...clarity.script])}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${extra([...ga.img, ...clarity.img])}`,
  // Virtual tour (nostro, su un hosting a parte), video (YouTube senza cookie) e mappe di Google: si caricano solo al clic o col consenso
  'frame-src https://tour.albertina-academy.it https://www.youtube-nocookie.com https://www.google.com https://maps.google.com',
  "font-src 'self'",
  `connect-src 'self'${extra([...ga.connect, ...clarity.connect])}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

// File caricati (immagini, SVG, PDF): mai script. Va scritta qui perché queste intestazioni
// sostituiscono quelle, più strette, messe da Payload e dall'adattatore di Drive.
const cspFile =
  "script-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // jsdom (conversione dei contenuti da WordPress) si carica da node_modules, non nel bundle
  serverExternalPackages: ['jsdom'],
  experimental: {
    // Con proxy.ts attivo Next taglia i corpi delle richieste a 10 MB e i caricamenti più grandi
    // finivano in errore. Il tetto vero è in Payload (src/lib/limiti-upload.ts, 50 MB per gli
    // admin): qui un po' di margine per l'intestazione multipart.
    proxyClientMaxBodySize: '52mb',
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  // Vecchi indirizzi della piattaforma e del sito attuale. Gli indirizzi di WordPress con un
  // equivalente da cercare nel database (avvisi, corsi, docenti…) li risolve src/lib/redirect-wp.
  async redirects() {
    const permanenti = (mappa: Record<string, string>) =>
      Object.entries(mappa).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      }))
    return [
      // Pannello: la pagina Google Drive ora si chiama Integrazioni (Drive e WordPress)
      { source: '/admin/drive', destination: '/admin/integrazioni', permanent: false },
      // Piani di studio oscurata (Fede 2026-11-18): i piani sono nelle pagine delle scuole
      { source: '/didattica/piani-di-studio', destination: PERCORSI.scuole, permanent: false },
      // Indirizzi uniformati per sezione (Fede 2026-12-22): /corsi → /didattica/corsi e così
      // via, schede singole comprese. Vedi src/lib/percorsi.ts.
      ...SPOSTAMENTI.flatMap(([vecchio, nuovo]) => [
        { source: vecchio, destination: nuovo, permanent: true },
        { source: `${vecchio}/:resto*`, destination: `${nuovo}/:resto*`, permanent: true },
      ]),
      ...permanenti({
        '/didattica/orario-lezioni': PERCORSI.calendari,
        '/orario-lezioni': PERCORSI.calendari,
        '/calendario': PERCORSI.calendari,
        // Pagine del sito attuale spostate o con un indirizzo vecchio ancora linkato
        '/troubleshooting': '/assistenza',
        '/faq': PERCORSI.domande,
        '/outgoing': '/erasmus/mobilita-studenti',
        '/incoming': '/erasmus/incoming-students',
        '/docenti-e-staff': '/erasmus/mobilita-docenti-staff',
        '/bandi-erasmus': '/erasmus/bandi',
        '/erasmus/bandi-erasmus': '/erasmus/bandi',
        '/studente/trasferimenti': '/didattica/trasferimenti',
        '/didattica/ammissioni-e-iscrizioni': '/didattica/ammissioni',
        '/didattica/segreteria': '/studente/segreteria-didattica',
        '/privacy': '/privacy-policy',
        '/cookie': '/cookie-policy',
        '/note-legali': '/termini-e-condizioni',
        // Sezione dell’Albo con un nome diverso su WordPress
        '/albo/bandi-di-gara-e-avvisi': '/albo/bandi-di-gara',
      }),
      // Il registro delle versioni ora sta nel pannello (solo con accesso)
      { source: '/novita', destination: '/admin/changelog', permanent: false },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Dopo la regola generale: a parità di intestazione vale l'ultima
      {
        source: '/api/:collezione/file/:nome*',
        headers: [{ key: 'Content-Security-Policy', value: cspFile }],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
