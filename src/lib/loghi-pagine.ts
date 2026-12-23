/**
 * Loghi che il sito WordPress mette dentro il testo di alcune pagine e che l'importazione non
 * porta con sé (roadmap, voce 3): emblema UE ed Erasmus+ nelle pagine Erasmus (obbligatori per
 * le attività finanziate dal programma) e logo della Consulta degli Studenti. Sono marchi
 * fissi, come i loghi MUR e AFAM del footer: stanno nel codice, non nel pannello.
 * File originali dal WP (wp-content/uploads/2026/01 e 2026/10), ritagliati, in public/loghi/.
 */
export type Logo = { src: string; alt: string; width: number; height: number }

const ERASMUS: Logo[] = [
  {
    src: '/loghi/finanziato-ue.webp',
    alt: 'Finanziato dall’Unione europea',
    width: 620,
    height: 152,
  },
  {
    src: '/loghi/erasmus-indire.webp',
    alt: 'Agenzia nazionale Erasmus+ INDIRE',
    width: 565,
    height: 127,
  },
  { src: '/loghi/commissione-europea.webp', alt: 'Commissione europea', width: 770, height: 199 },
]

const CONSULTA: Logo[] = [
  {
    src: '/loghi/consulta-albertina.webp',
    alt: 'Consulta Albertina',
    width: 1038,
    height: 392,
  },
]

/** Loghi da mostrare in fondo alla pagina con questo percorso (vuoto se nessuno). */
export function loghiPagina(percorso: string): { etichetta: string; loghi: Logo[] } | null {
  if (percorso === 'erasmus' || percorso.startsWith('erasmus/'))
    return { etichetta: 'Programma Erasmus+, finanziato dall’Unione europea', loghi: ERASMUS }
  if (percorso === 'studente/consulta')
    return { etichetta: 'Consulta degli Studenti', loghi: CONSULTA }
  return null
}
