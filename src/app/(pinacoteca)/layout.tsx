import type { Metadata, Viewport } from 'next'
import React from 'react'

import { SkipLink, TornaSu } from '@/components'
import { FooterPinacoteca } from '@/components/pinacoteca/FooterPinacoteca'
import { TestataPinacoteca } from '@/components/pinacoteca/TestataPinacoteca'
import { Visualizzatore } from '@/components/Visualizzatore/Visualizzatore'
import { DESCRIZIONE_PINACOTECA, NOME_PINACOTECA } from '@/content/pinacoteca'
import { leggiVisita } from '@/lib/pinacoteca'
import { URL_SITO } from '@/lib/seo'
import '@/styles/global.css'
import '@/styles/pinacoteca.css'

import styles from './layout.module.css'
import { homePinacoteca, radicePinacoteca, urlPinacoteca } from './pinacoteca/sito'

export function generateMetadata(): Metadata {
  const url = urlPinacoteca()
  return {
    metadataBase: new URL(url),
    title: { default: NOME_PINACOTECA, template: '%s · Pinacoteca Albertina' },
    description: DESCRIZIONE_PINACOTECA,
    openGraph: {
      type: 'website',
      locale: 'it_IT',
      siteName: NOME_PINACOTECA,
      images: [
        {
          url: new URL('/brand/anteprima-social-pinacoteca.jpg', url),
          width: 1200,
          height: 630,
          alt: 'Sala della Pinacoteca con pareti rosse e grandi dipinti',
        },
      ],
    },
    twitter: { card: 'summary_large_image' },
    icons: {
      icon: [
        { url: '/brand/stemma-favicon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/brand/stemma-favicon-192.png', sizes: '192x192', type: 'image/png' },
      ],
    },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  }
}

export const viewport: Viewport = { themeColor: '#5b1b1b' }

export default async function LayoutPinacoteca({ children }: { children: React.ReactNode }) {
  const home = await homePinacoteca()
  const radice = await radicePinacoteca()
  const visita = await leggiVisita()
  const voci = [
    { label: 'Visita', href: `${radice}/visita` },
    { label: 'Mostre ed eventi', href: `${radice}/mostre` },
    {
      label: 'Collezione',
      href: `${radice}/collezione`,
      anche: [`${radice}/approfondimenti`],
    },
    { label: 'Cartoni Gaudenziani', href: `${radice}/cartoni-gaudenziani` },
    { label: 'Scuole e famiglie', href: `${radice}/scuole-e-famiglie` },
    { label: 'La Pinacoteca', href: `${radice}/la-pinacoteca` },
  ]
  return (
    <html lang="it" data-sito="pinacoteca">
      <head>
        <link
          rel="preload"
          href="/fonts/eb-garamond-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className={styles.corpo}>
        <SkipLink />
        <TestataPinacoteca
          home={home}
          accademia={URL_SITO}
          voci={voci}
          servizi={[{ label: 'Biglietti', href: visita.biglietti, esterno: true }]}
        />
        <main id="contenuto" tabIndex={-1}>
          {/* Solo in stampa: carta intestata, come sul sito dell'Accademia */}
          {/* eslint-disable-next-line @next/next/no-img-element -- logo statico, serve in stampa */}
          <img
            className={styles.stampa}
            src="/brand/logo-pinacoteca-scuro.png"
            alt=""
            width={590}
            height={340}
          />
          {children}
        </main>
        <FooterPinacoteca
          visita={visita}
          accademia={URL_SITO}
          legale={[
            { label: 'Privacy', href: `${URL_SITO}/privacy-policy` },
            { label: 'Cookie', href: `${URL_SITO}/cookie-policy` },
            { label: 'Accessibilità', href: `${URL_SITO}/dichiarazione-accessibilita` },
          ]}
        />
        <TornaSu />
        <Visualizzatore />
      </body>
    </html>
  )
}
