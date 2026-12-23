/**
 * Orari, prezzi e contatti della Pinacoteca, ripresi dal suo sito attuale (letto il 2026-12-23).
 * Passeranno nel pannello: qui sono i valori di partenza. Opere, mostre e storia sono in
 * src/content/pinacoteca/.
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

/** Riduzioni e gratuità, dalla pagina Prezzi del sito attuale. */
export const RIDUZIONI = [
  'Dai 6 ai 18 anni, e studenti universitari fino ai 26 anni',
  'Gruppi, con prenotazione',
  'Biglietto del Museo Borgogna di Vercelli o della Fondazione Accorsi-Ometto',
  'Tessere AIACE, FAI, Touring Club, Slow Food, Torino CronacaQui, OpenSourceCard by OfficineBrand',
  'Carte Plus e Smart del Circolo dei Lettori',
]

export const GRATUITA = [
  'Bambini fino ai 5 anni',
  'Studenti dell’Accademia Albertina di Belle Arti di Torino',
  'Insegnanti',
  'Persone con disabilità e un accompagnatore',
  'Abbonamento Musei Torino Piemonte e Torino+Piemonte Card',
  'Neonati con Passaporto Culturale e due accompagnatori',
  'Tessere ICOM e AICA',
  'Giornalisti accreditati e guide turistiche abilitate',
  'Dipendenti del Ministero della Cultura, forze dell’ordine e militari',
]

/** Visite e laboratori per gruppi, fino a 25 partecipanti. */
export const PROPOSTE_GRUPPI = [
  { nome: 'Visita per gruppi di adulti', durata: '1 ora e 30', prezzo: '110 €' },
  { nome: 'Visita a porte chiuse', durata: '1 ora e 30', prezzo: '130 €' },
  { nome: 'Visita per le scuole', durata: '1 ora', prezzo: '90 €' },
  { nome: 'Laboratorio per le scuole', durata: '1 ora e 30', prezzo: '110 €' },
  { nome: 'Laboratorio lungo per le scuole', durata: '2 ore e 30', prezzo: '150 €' },
]

export const ORGANIZZAZIONE = [
  { ruolo: 'Presidente', nome: 'Giovanni Quaglia', email: 'presidente@albertina.academy' },
  { ruolo: 'Direttore', nome: 'Salvo Bitonti', email: 'direzione@albertina.academy' },
  {
    ruolo: 'Conservatore e referente per la comunicazione, staff CoopCulture',
    nome: 'Enrico Zanellati',
    email: 'comunicazione@albertina.academy',
  },
  { ruolo: 'Servizi al pubblico, staff CoopCulture', nome: 'Sara Vigliocco' },
  { ruolo: 'Responsabile servizi, coordinamento', nome: 'Stefania Davico' },
]
