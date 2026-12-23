/**
 * Contenuti della pagina /crediti: storia del sito, crediti della piattaforma e archivio del
 * Workshop | Tirocinio www.albertina.academy (2022 – 2026). I testi dell'archivio vengono
 * dalla pagina "Crediti" del sito WordPress (albertina-academy.it/crediti, dicembre 2026) e
 * restano com'erano: sono la memoria del workshop. I numeri della pagina si leggono dal
 * database (src/lib/crediti.ts), non vanno scritti qui.
 */

export type TappaStoria = { anno: string; periodo: string; titolo: string; testo: string }

/** La storia si legge per anni, senza numeri di versione (Fede, 22/12/2026). */
export const STORIA: TappaStoria[] = [
  {
    anno: '2019',
    periodo: 'fino al 2025',
    titolo: 'Il primo albertina.academy',
    testo: 'Il sito istituzionale che ha accompagnato l’Accademia fino al 2025.',
  },
  {
    anno: '2022',
    periodo: '2022 – 2026',
    titolo: 'Workshop | Tirocinio',
    testo:
      'La ricerca con gli studenti, il design system e il sito WordPress albertina-academy.it.',
  },
  {
    anno: '2026',
    periodo: 'oggi',
    titolo: 'La piattaforma',
    testo:
      'La stessa identità su un sistema nuovo: avvisi, corsi, iscrizioni, prenotazioni e uffici in un unico posto.',
  },
]

export type Credito = { ruolo: string; nome: string; nota: string }

/** Crediti della piattaforma (Fede, 22/12/2026: Fede e Gerardo; Claude citato per ora). */
export const CREDITI: Credito[] = [
  {
    ruolo: 'Coordinamento',
    nome: 'Prof. Gerardo De Pasquale',
    nota: 'Docente di Web Design, Metodologia della Progettazione e Applicazioni Digitali per le Arti Visive. Coordinatore del Dipartimento di Arti della Progettazione.',
  },
  {
    ruolo: 'Progettazione, design e sviluppo',
    nome: 'Prof. Federico Rosa',
    nota: 'Docente di Web Design. Direzione artistica, ricerca UX, interfaccia e sviluppo della piattaforma.',
  },
  {
    ruolo: 'Assistente di sviluppo',
    nome: 'Claude (Anthropic)',
    nota: 'Intelligenza artificiale usata per scrivere e verificare il codice, sotto la guida del team.',
  },
]

export type FaseWorkshop = { id: string; titolo: string; paragrafi: string[]; elenco?: { voce: string; testo: string }[] }

export const FASI_WORKSHOP: FaseWorkshop[] = [
  {
    id: 'manifesto',
    titolo: 'Manifesto',
    paragrafi: [
      'Il workshop “www.albertina.academy” è nato con l’obiettivo di ricostruire il sito istituzionale dell’Accademia Albertina di Belle Arti di Torino. Il nuovo sito è stato ripensato e progettato dalle fondamenta, nel pieno rispetto delle linee guida per i siti web della Pubblica Amministrazione rilasciate da Designers Italia e tenendo conto delle esigenze di tutti gli utenti coinvolti, riflettendo così l’essenza della nostra Accademia.',
      'Il gruppo di lavoro del Workshop | Tirocinio è stato suddiviso in cinque team: Sviluppo, Ricerca e Analisi, Design, Foto e Video, e Redazione. Ciascun team si è concentrato su aree diverse della progettazione, mantenendo però una costante comunicazione e collaborazione.',
      'A partire dall’ascolto di tutti i soggetti coinvolti nell’utilizzo del sito e grazie a una fase di analisi tecnica approfondita, il gruppo ha lavorato per identificare le principali criticità. L’obiettivo era quello di ristabilire, attraverso la revisione e l’arricchimento dei contenuti esistenti, insieme alla creazione di nuovi, il valore culturale che l’Accademia Albertina è chiamata a trasmettere.',
    ],
  },
  {
    id: 'ux-research',
    titolo: 'UX Research',
    paragrafi: [
      'La fase di UX Research ha rappresentato il punto di partenza del progetto e ci ha permesso di comprendere a fondo le esigenze degli utenti. Attraverso un’analisi approfondita degli obiettivi, abbiamo definito con chiarezza gli scopi del sito e le necessità specifiche dell’Accademia.',
      'Sono state condotte interviste dirette con studenti, docenti e visitatori del sito, raccogliendo feedback preziosi per orientare il design. Abbiamo inoltre studiato i siti di altre accademie e istituzioni culturali, individuando best practice e opportunità di miglioramento. Per sintetizzare i dati raccolti, abbiamo creato personas che rappresentano i principali profili degli utenti e tracciato i loro percorsi ideali sul sito (user journey mapping), identificando punti critici e soluzioni per ottimizzare l’esperienza di navigazione.',
    ],
  },
  {
    id: 'prototipazione-ui',
    titolo: 'Prototipazione UI',
    paragrafi: [
      'Completata la fase di ricerca, abbiamo tradotto le informazioni raccolte in prototipi visivi che definiscono l’organizzazione dei contenuti e l’aspetto estetico del sito.',
      'Abbiamo iniziato con la creazione di wireframe a bassa fedeltà, delineando la struttura delle pagine principali. Successivamente, è stato sviluppato un design system che garantisce coerenza visiva, includendo una palette colori, tipografia e stili per pulsanti ed elementi grafici. I mockup ad alta fedeltà hanno fornito una visione dettagliata del sito finale, mentre il processo iterativo ci ha consentito di migliorare continuamente i prototipi grazie ai feedback ricevuti durante le sessioni di revisione interna.',
    ],
  },
  {
    id: 'sviluppo',
    titolo: 'Sviluppo',
    paragrafi: [
      'La fase di sviluppo ha portato alla creazione di un sito altamente personalizzato, progettato per rispondere alle esigenze specifiche dei diversi tipi di utenti che interagiscono con la piattaforma. Il sito offre contenuti differenziati in base ai ruoli degli utenti, garantendo un’esperienza mirata e pertinente per studenti, docenti e personale amministrativo.',
    ],
    elenco: [
      {
        voce: 'Personalizzazione avanzata delle pagine',
        testo:
          'il sito è stato realizzato utilizzando HTML, CSS, JavaScript e PHP, con un’integrazione strategica di Breakdance Builder per ottimizzare le pagine e gestire contenuti dinamici.',
      },
      {
        voce: 'Guide all’uso del CMS',
        testo:
          'sono state sviluppate guide dettagliate per supportare il personale amministrativo ed il corpo docente nell’utilizzo del sistema di gestione dei contenuti.',
      },
      {
        voce: 'Implementazione del sistema mailing SMTP',
        testo: 'configurazione di un sistema di posta sicuro ed efficiente per la gestione delle comunicazioni.',
      },
      {
        voce: 'Sviluppo di form e sistemi di prenotazione',
        testo:
          'creazione di moduli avanzati per la segreteria, l’iscrizione ai corsi, la prenotazione degli esami e l’upload delle tesi, tutto gestito internamente.',
      },
      {
        voce: 'Accessibilità',
        testo:
          'implementazione di soluzioni specifiche per garantire che il sito sia accessibile a tutti gli utenti, incluse le persone con disabilità, mediante l’inserimento di aria-label e l’applicativo di sistemi che consentono l’utilizzo di keyboard e sistemi adattivi.',
      },
      {
        voce: 'Ottimizzazione delle performance',
        testo: 'miglioramento della velocità di caricamento e delle prestazioni complessive del sito.',
      },
    ],
  },
  {
    id: 'beta-testing',
    titolo: 'Beta Testing',
    paragrafi: [
      'Come ultima fase, il sito è stato sottoposto a una rigorosa attività di Beta Testing per garantire la massima qualità prima del lancio ufficiale.',
      'Abbiamo coinvolto utenti reali per effettuare test di usabilità, raccogliendo feedback diretti sulle loro esperienze. Eventuali bug o problemi tecnici sono stati rapidamente identificati e corretti. Il sito è stato testato su una vasta gamma di dispositivi e browser per verificarne la compatibilità, e le prestazioni sono state ottimizzate per garantire tempi di caricamento rapidi. La revisione finale dei contenuti ha assicurato che testi, immagini e altri elementi fossero corretti e pronti per il pubblico.',
    ],
  },
]

export type VoceColophon = { nome: string; ruolo: string }

export const COLOPHON_WORKSHOP: VoceColophon[] = [
  { nome: 'Prof. Gerardo De Pasquale', ruolo: 'Coordinamento' },
  { nome: 'Angelo Cicchiello', ruolo: 'Sviluppo back-end e front-end, Team Manager Sviluppo' },
  { nome: 'Prof. Federico Rosa', ruolo: 'Design e sviluppo front-end, Team Manager Design & Ricerca' },
  { nome: 'Alessandra Ragona', ruolo: 'Ricerca & Analisi, Design' },
  { nome: 'Salma Hilmi', ruolo: 'Ricerca & Analisi, Design, Sviluppo (supporto)' },
  { nome: 'Dragana Ilievska', ruolo: 'Ricerca & Analisi, Design, Sviluppo (supporto)' },
  { nome: 'Elena Cecilia Aragno', ruolo: 'Sviluppo (supporto)' },
  { nome: 'Michela D’Urso', ruolo: 'Ricerca & Analisi, Design' },
  { nome: 'Sara Obialero', ruolo: 'Ricerca & Analisi' },
  { nome: 'Gabriele Perlo', ruolo: 'Ricerca & Analisi' },
  { nome: 'Andrea Lovera', ruolo: 'Virtual Tour' },
]

export const HANNO_CONTRIBUITO = ['Giorgia Alloisio', 'Federica Scalzi', 'Fabio Carraro']

/** I due report del workshop, già caricati tra i Media (si cercano per nome del file). */
export const REPORT_WORKSHOP = [
  {
    filename: 'ricerca-analisi.pdf',
    titolo: 'Report di analisi e ricerca per lo sviluppo del sito web istituzionale',
    anni: '2022',
  },
  { filename: 'report-ricerca-design.pdf', titolo: 'Report di ricerca & visual design', anni: '2022 – 2023' },
] as const

/** Presentazione del progetto (versione pubblica): slide in public/crediti/presentazione. */
export const PRESENTAZIONE = {
  titolo: 'Il nuovo sito dell’Accademia Albertina',
  pdf: '/crediti/presentazione-piattaforma-albertina.pdf',
  cartellaSlide: '/crediti/presentazione',
}
