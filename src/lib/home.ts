/**
 * Testi predefiniti della home. Il global "Home" (src/globals/Home.ts) li usa come valori
 * iniziali nel pannello; il sito ci ricade se un campo viene lasciato vuoto.
 */

import { PERCORSI, URL_TOUR } from '@/lib/percorsi'

/** Icone tra cui scegliere per gli accessi rapidi (le icone vere sono in app/(frontend)/page.tsx). */
export const ICONE_HOME = [
  { value: 'ammissioni', label: 'Porta (ammissioni)' },
  { value: 'laurea', label: 'Tocco (offerta formativa)' },
  { value: 'calendario', label: 'Calendario' },
  { value: 'segreteria', label: 'Cartella (segreteria, pratiche)' },
  { value: 'libro', label: 'Libro' },
  { value: 'persone', label: 'Persone' },
  { value: 'documento', label: 'Documento' },
  { value: 'luogo', label: 'Luogo' },
  { value: 'email', label: 'Email' },
  { value: 'info', label: 'Informazioni' },
] as const

export type IconaHome = (typeof ICONE_HOME)[number]['value']

export const HOME_PREDEFINITA = {
  slider: { numero: 5 },
  accessiTitolo: 'Da dove vuoi iniziare?',
  accessiTesto:
    'Accademia Albertina di Belle Arti di Torino: Lauree e Lauree Magistrali in arti visive, progettazione e nuove tecnologie.',
  accessi: [
    {
      titolo: 'Ammissioni',
      testo: 'Requisiti, prove e scadenze per entrare in Accademia.',
      icona: 'ammissioni' as IconaHome,
      tipo: 'percorso' as const,
      url: '/didattica/ammissioni',
    },
    {
      titolo: 'Offerta formativa',
      testo: 'Dieci scuole, Laurea e Laurea Magistrale.',
      icona: 'laurea' as IconaHome,
      tipo: 'percorso' as const,
      url: PERCORSI.scuole,
    },
    {
      titolo: 'Orari e calendari',
      testo: 'Lezioni, esami e sessioni di tesi.',
      icona: 'calendario' as IconaHome,
      tipo: 'percorso' as const,
      url: PERCORSI.calendari,
    },
    {
      titolo: 'Segreteria didattica',
      testo: 'Orari di apertura, contatti e pratiche.',
      icona: 'segreteria' as IconaHome,
      tipo: 'percorso' as const,
      url: '/studente/segreteria-didattica',
    },
  ],
  manifesto:
    'Fondata nel 1678 nel cuore di Torino, l’Accademia Albertina è un’istituzione di rilievo internazionale nella formazione artistica, dalle arti visive alle nuove tecnologie. Un patrimonio di inestimabile valore e la collaborazione con importanti istituzioni culturali uniscono tradizione e innovazione, per coltivare il talento e l’espressione di ogni studente.',
  cifre: [
    { valore: 4, etichetta: 'Dipartimenti' },
    { valore: 10, etichetta: 'Scuole' },
    { valore: 2, etichetta: 'Livelli: Laurea e Laurea Magistrale' },
  ],
  scuoleTitolo: 'Laurea e Laurea Magistrale',
  scuoleTesto: 'Lauree e Lauree Magistrali con lo stesso valore di quelle universitarie.',
  avviso: {
    mostra: true,
    titolo: 'Sito in costruzione',
    testo: 'Il sito ufficiale resta albertina-academy.it fino al passaggio alla nuova piattaforma.',
  },
  tour: {
    titolo: 'Esplora l’Accademia',
    testo:
      'Entra nelle aule, nei laboratori e negli spazi storici di via Accademia Albertina, da dove vuoi.',
    url: URL_TOUR,
  },
}
