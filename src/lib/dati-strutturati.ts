import { SOCIAL } from './navigazione'
import { NOME_SITO, urlAssoluto } from './seo'

/** L'Accademia come editore, datore di lavoro o ente dei corsi: rimanda alla scheda della home. */
export const ACCADEMIA = {
  '@type': 'CollegeOrUniversity',
  '@id': urlAssoluto('/#accademia'),
  name: NOME_SITO,
  url: urlAssoluto('/'),
} as const

/** Home: chi è l'Accademia (nome, logo, sede, profili social) e come si chiama il sito. */
export const DATI_HOME = {
  '@graph': [
    {
      ...ACCADEMIA,
      alternateName: ['Accademia Albertina', 'Albertina'],
      logo: urlAssoluto('/apple-touch-icon.png'),
      image: urlAssoluto('/brand/anteprima-social.jpg'),
      foundingDate: '1678',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Via Accademia Albertina 6',
        postalCode: '10123',
        addressLocality: 'Torino',
        addressRegion: 'TO',
        addressCountry: 'IT',
      },
      sameAs: SOCIAL.map((s) => s.href),
    },
    {
      '@type': 'WebSite',
      '@id': urlAssoluto('/#sito'),
      name: 'Accademia Albertina',
      alternateName: NOME_SITO,
      url: urlAssoluto('/'),
      inLanguage: 'it-IT',
      publisher: { '@id': ACCADEMIA['@id'] },
    },
  ],
}

/** Percorso di navigazione: Google lo mostra al posto dell'indirizzo. */
export const datiBriciole = (voci: { label: string; href?: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: voci.map((v, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: v.label,
    ...(v.href ? { item: urlAssoluto(v.href) } : {}),
  })),
})
