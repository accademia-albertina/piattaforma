/**
 * Testi e valori iniziali della Pinacoteca, ripresi dal suo sito attuale (letto il 2026-12-23).
 * Orari e prezzi, opere e mostre si modificano dal pannello; cartoni e storia sono in
 * src/content/pinacoteca/.
 */

export const NOME_PINACOTECA = 'Pinacoteca dell’Accademia Albertina di Belle Arti di Torino'

export const DESCRIZIONE_PINACOTECA =
  'La quadreria storica dell’Accademia Albertina a Torino: Filippo Lippi, Defendente Ferrari, i caravaggeschi e i Cartoni Gaudenziani. Orari, biglietti e mostre.'

/** Giorni della settimana: "tranne" completa le frasi, "schema" serve ai dati strutturati. */
export const GIORNI = [
  { value: 'lunedi', label: 'Lunedì', tranne: 'il lunedì', schema: 'Monday' },
  { value: 'martedi', label: 'Martedì', tranne: 'il martedì', schema: 'Tuesday' },
  { value: 'mercoledi', label: 'Mercoledì', tranne: 'il mercoledì', schema: 'Wednesday' },
  { value: 'giovedi', label: 'Giovedì', tranne: 'il giovedì', schema: 'Thursday' },
  { value: 'venerdi', label: 'Venerdì', tranne: 'il venerdì', schema: 'Friday' },
  { value: 'sabato', label: 'Sabato', tranne: 'il sabato', schema: 'Saturday' },
  { value: 'domenica', label: 'Domenica', tranne: 'la domenica', schema: 'Sunday' },
] as const

export type Giorno = (typeof GIORNI)[number]['value']

/** L’indirizzo non cambia: resta qui, fuori dal pannello. */
export const SEDE = {
  via: 'Via Accademia Albertina 8',
  cap: '10123',
  citta: 'Torino',
  mappa:
    'https://www.google.com/maps/search/?api=1&query=Pinacoteca+Albertina+Via+Accademia+Albertina+8+Torino',
}

/** Valori iniziali di “Orari e prezzi” nel pannello (src/globals/OrariPinacoteca.ts). */
export const VISITA_PREDEFINITA = {
  apertura: '10:00',
  chiusura: '18:00',
  ultimoIngresso: '17:30',
  giornoChiuso: 'mercoledi' as Giorno,
  intero: 10,
  ridotto: 8,
  scuole: 3,
  /** Prenotazione di un gruppo che arriva con la sua guida o con l’insegnante. */
  guidaAdulti: 15,
  guidaScuole: 10,
  scontoGruppi: 10,
  telefono: '+39 011 0897370',
  email: 'pinacoteca.albertina@coopculture.it',
  biglietti:
    'https://www.coopculture.it/it/prodotti/biglietto-pinacoteca-albertina-e-rotonda-del-talucchi/',
  riduzioni: [
    'Dai 6 ai 18 anni, e studenti universitari fino ai 26 anni',
    'Gruppi, con prenotazione',
    'Biglietto del Museo Borgogna di Vercelli o della Fondazione Accorsi-Ometto',
    'Tessere AIACE, FAI, Touring Club, Slow Food, Torino CronacaQui, OpenSourceCard by OfficineBrand',
    'Carte Plus e Smart del Circolo dei Lettori',
  ],
  gratuita: [
    'Bambini fino ai 5 anni',
    'Studenti dell’Accademia Albertina di Belle Arti di Torino',
    'Insegnanti',
    'Persone con disabilità e un accompagnatore',
    'Abbonamento Musei Torino Piemonte e Torino+Piemonte Card',
    'Neonati con Passaporto Culturale e due accompagnatori',
    'Tessere ICOM e AICA',
    'Giornalisti accreditati e guide turistiche abilitate',
    'Dipendenti del Ministero della Cultura, forze dell’ordine e militari',
  ],
  /** Visite e laboratori, prezzo a gruppo fino a 25 partecipanti. */
  proposte: [
    { nome: 'Visita per gruppi di adulti', durata: '1 ora e 30', prezzo: 110 },
    { nome: 'Visita a porte chiuse', durata: '1 ora e 30', prezzo: 130 },
    { nome: 'Visita per le scuole', durata: '1 ora', prezzo: 90 },
    { nome: 'Laboratorio per le scuole', durata: '1 ora e 30', prezzo: 110 },
    { nome: 'Laboratorio lungo per le scuole', durata: '2 ore e 30', prezzo: 150 },
  ],
}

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
