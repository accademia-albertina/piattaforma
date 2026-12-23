import type { StaticImageData } from 'next/image'

import cavarozzi from '@/assets/pinacoteca/cavarozzi.webp'
import codazzi from '@/assets/pinacoteca/codazzi.webp'
import defendente from '@/assets/pinacoteca/defendente.webp'
import lippi from '@/assets/pinacoteca/lippi.webp'
import type { Mostra } from '@/lib/mostre'

/**
 * Contenuti della home della Pinacoteca, ripresi dal suo sito attuale (letto il 2026-12-23).
 * Passeranno nel pannello con le collezioni Opere e Mostre: qui sono i valori di partenza.
 */

export const NOME_PINACOTECA = 'Pinacoteca dell’Accademia Albertina di Belle Arti di Torino'

export const DESCRIZIONE_PINACOTECA =
  'La quadreria storica dell’Accademia Albertina a Torino: Filippo Lippi, Defendente Ferrari, i caravaggeschi e i Cartoni Gaudenziani. Orari, biglietti e mostre.'

export const VISITA = {
  apertura: '10:00',
  chiusura: '18:00',
  ultimoIngresso: '17:30',
  giornoChiuso: 'Mercoledì',
  intero: 10,
  ridotto: 8,
  scuole: 3,
  via: 'Via Accademia Albertina 8',
  cap: '10123',
  citta: 'Torino',
  telefono: { label: '+39 011 0897370', href: 'tel:+390110897370' },
  email: 'pinacoteca.albertina@coopculture.it',
  biglietti:
    'https://www.coopculture.it/it/prodotti/biglietto-pinacoteca-albertina-e-rotonda-del-talucchi/',
  mappa:
    'https://www.google.com/maps/search/?api=1&query=Pinacoteca+Albertina+Via+Accademia+Albertina+8+Torino',
}

export const MOSTRE: Mostra[] = [
  {
    titolo: 'Rivelazioni e confronti',
    testo:
      'Un dipinto seicentesco del Sassoferrato, ospite d’onore, a confronto con una tela dello stesso autore di proprietà dell’Albertina.',
    fine: '2026-12-08',
  },
  {
    titolo: 'Oscar Piattella. Il respiro della luce',
    testo: 'Le opere del maestro della vetrata del Santuario di Nostra Signora della Salute.',
    luogo: 'Sale 11 e 12',
    inizio: '2026-10-29',
    fine: '2026-12-08',
  },
  {
    titolo: 'World Press Photo',
    testo: 'I risultati del 69° concorso internazionale di fotogiornalismo.',
    luogo: 'Rotonda dell’Accademia Albertina',
    fine: '2026-12-13',
    href: 'https://www.worldpressphototorino.it/',
  },
]

export type Opera = {
  autore: string
  titolo: string
  tecnica: string
  immagine: StaticImageData
  alt: string
}

export const CAPOLAVORI: Opera[] = [
  {
    autore: 'Filippo Lippi',
    titolo: 'Sant’Agostino e Sant’Ambrogio',
    tecnica: 'Tempera su tavola, cm 128 × 65',
    immagine: lippi,
    alt: 'I due santi vescovi in piedi, con mitria, pastorale e ricchi manti verdi e rossi',
  },
  {
    autore: 'Defendente Ferrari',
    titolo: 'Adorazione del Bambino',
    tecnica: 'Olio su tavola',
    immagine: defendente,
    alt: 'Maria inginocchiata davanti al Bambino, tra santi e architetture in rovina, in una cornice dorata',
  },
  {
    autore: 'Bartolomeo Cavarozzi',
    titolo: 'Sacra Famiglia',
    tecnica: 'Olio su tela, cm 174 × 130',
    immagine: cavarozzi,
    alt: 'Maria in manto blu con il Bambino in braccio e Giuseppe alle spalle, su fondo scuro',
  },
  {
    autore: 'Viviano Codazzi',
    titolo: 'Rovine antiche con il riposo nella Fuga in Egitto',
    tecnica: 'Olio su tela, cm 95 × 162',
    immagine: codazzi,
    alt: 'Grandi archi romani in rovina con la piccola scena della Sacra Famiglia in basso',
  },
]
