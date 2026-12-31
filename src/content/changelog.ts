/**
 * Registro delle versioni della piattaforma (changelog), dalla più recente.
 * Si vede solo nel pannello, in /admin/changelog.
 *
 * Aggiungi una versione a ogni PR unita su main:
 * - con almeno una voce "nuovo" sale il numero centrale (0.15.0 → 0.16.0);
 * - con sole voci "migliorato" o "corretto" sale l'ultimo (0.16.0 → 0.16.1);
 * - la 1.0.0 sarà la messa online al posto del sito attuale.
 * Testi brevi, in linguaggio semplice: li leggono gli admin, non gli sviluppatori.
 */
export const TIPI_VOCE = ['nuovo', 'migliorato', 'corretto'] as const
export type TipoVoce = (typeof TIPI_VOCE)[number]

export const ETICHETTE_TIPO: Record<TipoVoce, string> = {
  nuovo: 'Nuovo',
  migliorato: 'Migliorato',
  corretto: 'Corretto',
}

export type Versione = {
  versione: string // x.y.z
  data: string // AAAA-MM-GG
  titolo: string
  voci: { tipo: TipoVoce; testo: string }[]
  pr: number[]
}

export const CHANGELOG: Versione[] = [
  {
    versione: '0.78.0',
    data: '2026-12-31',
    titolo: 'Email a chi viene abilitato',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Utenti: quando assegni il primo ruolo a chi è in attesa, la persona riceve un’email con il ruolo e il link per entrare.',
      },
      {
        tipo: 'migliorato',
        testo: 'La pagina “Account in attesa di abilitazione” dice che l’avviso arriva per email.',
      },
      {
        tipo: 'corretto',
        testo: 'Sicurezza: aggiornate due librerie con problemi segnalati (js-yaml e ws).',
      },
    ],
    pr: [167],
  },
  {
    versione: '0.77.1',
    data: '2026-12-28',
    titolo: 'Presentazione aggiornata',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Crediti: la presentazione da sfogliare e il PDF raccontano la piattaforma di oggi, con la firma degli avvisi, la Consulta degli Studenti, la nuova apertura della home e le guide per ogni ruolo.',
      },
    ],
    pr: [166],
  },
  {
    versione: '0.77.0',
    data: '2026-12-28',
    titolo: 'Guide complete per tutti i ruoli',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Guida: sette voci nuove per gli amministratori. Regole delle iscrizioni, account degli studenti, segnalazioni, moduli di contatto, email inviate, registro attività e integrazioni.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Ogni guida ha almeno una schermata, e tutte sono state rifatte sul pannello di oggi: alcune erano di novembre.',
      },
      {
        tipo: 'corretto',
        testo:
          'Docenti e dottorandi: alla vicedirezione non compare più il campo “Account collegato”, dove si leggeva solo un numero.',
      },
    ],
    pr: [165],
  },
  {
    versione: '0.76.0',
    data: '2026-12-28',
    titolo: 'I dottorandi aggiornano il proprio profilo',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'I dottorandi entrano nel pannello e vedono solo il proprio profilo: cambiano foto, progetto di ricerca e biografia. Nome, ciclo, curriculum e supervisor restano alla vicedirezione.',
      },
      {
        tipo: 'nuovo',
        testo: 'L’account con ruolo Dottorando si collega da solo al profilo con la stessa email.',
      },
    ],
    pr: [164],
  },
  {
    versione: '0.75.2',
    data: '2026-12-28',
    titolo: 'Menu da telefono più ordinato',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Da telefono il menu parte dalle sezioni; “In evidenza” sta sotto, più leggera e su due colonne.',
      },
      {
        tipo: 'corretto',
        testo:
          'Da telefono Amministrazione trasparente era raggiungibile solo dal footer: ora è sempre visibile in fondo al menu, insieme all’Albo online.',
      },
    ],
    pr: [162],
  },
  {
    versione: '0.75.1',
    data: '2026-12-28',
    titolo: 'Rifiniture su tutto il sito',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Albo online: degli atti importati si vede solo il mese, perché il giorno sul sito attuale non c’è. Due atti vecchi non risultano più pubblicati nel 2026, e in sette titoli l’anno accademico non è più attaccato al testo.',
      },
      {
        tipo: 'corretto',
        testo:
          'Il testo del Manifesto degli Studi non viene più riscritto a ogni riavvio del sito quando c’è una copia del PDF: le modifiche fatte dal pannello restano.',
      },
      {
        tipo: 'corretto',
        testo:
          'I dottorandi non vengono più mandati al pannello, dove non possono entrare; chi lavora in Accademia da “La mia area” ci arriva con un pulsante.',
      },
      {
        tipo: 'corretto',
        testo:
          'Biblioteca: “Avvisi dalla Biblioteca” era un titolo senza niente sotto, ora apre i suoi avvisi. L’indice “In questa pagina” segna la voce giusta anche tornando in cima.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Corsi, Docenti, Avvisi e Cerca hanno la stessa testata delle altre pagine. Le pagine Erasmus si chiamano come nel menu.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Moduli e documenti nelle pagine hanno icona e formato, i collegamenti alle pagine una freccia. I titoli vanno a capo con il trattino solo quando serve.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pinacoteca: gli approfondimenti accendono “Collezione” nel menu, i video sono numerati, le date nello stesso mese sono più brevi, i contatti in fondo sono sottolineati.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pannello: schede e dettagli dei file più leggibili; negli elenchi “sì” e “no” al posto di “vero” e “falso”, e un trattino dove manca il dato.',
      },
    ],
    pr: [163],
  },
  {
    versione: '0.75.0',
    data: '2026-12-27',
    titolo: 'La firma degli avvisi è automatica',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Ruolo “Consulta degli Studenti”: scrive avvisi Generali, Eventi e Bandi e concorsi, firmati Consulta degli Studenti, e modifica la pagina “Consulta studentesca”. Degli altri contenuti vede solo quelli pubblicati.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Un amministratore può attribuire un avviso a un’altra persona dal campo “Autore”, e la firma la segue.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Ognuno modifica solo i propri avvisi, gli uffici quelli del proprio ufficio. Gli avvisi altrui li modifica solo un amministratore.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il campo “Firma” non c’è più: firma il sistema, da chi crea l’avviso e dal suo ruolo. Il docente con Prof. o Prof.ssa e il nome, chi lavora in un ufficio solo con il nome dell’ufficio. La firma non cambia se poi un altro modifica l’avviso.',
      },
      {
        tipo: 'corretto',
        testo: 'Gli avvisi su Erasmus scritti dalla segreteria sono firmati Segreteria didattica.',
      },
    ],
    pr: [161],
  },
  {
    versione: '0.74.0',
    data: '2026-12-27',
    titolo: 'Chi firma gli avvisi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Ogni avviso mostra chi l’ha scritto, negli elenchi e nella pagina: il docente con Prof. o Prof.ssa e il link al profilo, oppure l’ufficio (Segreteria didattica, Ufficio Erasmus, Direzione…). Gli avvisi già pubblicati prendono la firma dal sito WordPress.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Negli avvisi c’è il campo “Firma”: per i docenti si compila da solo, gli uffici partono dal proprio e possono cambiarlo. Nel profilo dei docenti c’è il campo “Titolo”.',
      },
    ],
    pr: [160],
  },
  {
    versione: '0.73.1',
    data: '2026-12-27',
    titolo: 'Nuovo testo di presentazione in home',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'La frase grande della home presenta l’Accademia con storia, formazione, patrimonio e collaborazioni. Si modifica sempre da Impostazioni → Home → Presentazione.',
      },
    ],
    pr: [159],
  },
  {
    versione: '0.73.0',
    data: '2026-12-23',
    titolo: 'La Pinacoteca nella presentazione',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'La presentazione della pagina Crediti ha un capitolo sulla Pinacoteca: il nuovo sito, la collezione, il ruolo e le guide per chi la cura. Le schermate mostrano la nuova barra in alto.',
      },
    ],
    pr: [158],
  },
  {
    versione: '0.72.0',
    data: '2026-12-23',
    titolo: 'Guide per la Pinacoteca e testata che lascia spazio',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Scendendo la testata sparisce e basta risalire di poco per rivederla, sul sito dell’Accademia e su quello della Pinacoteca.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Guida del pannello: cinque guide con schermate per chi aggiorna la Pinacoteca, dai primi passi alle immagini.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Chi ha il ruolo Pinacoteca vede e corregge tutte le immagini del museo, anche quelle caricate dai colleghi.',
      },
    ],
    pr: [157],
  },
  {
    versione: '0.71.1',
    data: '2026-12-23',
    titolo: 'Sito stabile anche con molte immagini',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Aprendo una dopo l’altra molte pagine con quadri il server poteva riavviarsi e il sito restava irraggiungibile per qualche minuto: ora usa molta meno memoria.',
      },
    ],
    pr: [156],
  },
  {
    versione: '0.71.0',
    data: '2026-12-23',
    titolo: 'La Pinacoteca si aggiorna dal pannello',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nel menu del pannello c’è il gruppo Pinacoteca: opere della collezione, mostre ed eventi, orari e prezzi. Ogni modifica si vede subito sul sito.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nuovo ruolo Pinacoteca, per chi cura il museo: vede solo queste sezioni e i file che carica.',
      },
    ],
    pr: [155],
  },
  {
    versione: '0.70.0',
    data: '2026-12-23',
    titolo: 'Le pagine della Pinacoteca',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Il sito della Pinacoteca in anteprima ha tutte le sue pagine: visita e prezzi, mostre ed eventi, collezione con una scheda per ogni autore, Cartoni Gaudenziani, scuole e famiglie, storia e contatti.',
      },
      {
        tipo: 'nuovo',
        testo: 'Le opere e i cartoni si aprono ingranditi, a tutto schermo.',
      },
    ],
    pr: [154],
  },
  {
    versione: '0.69.0',
    data: '2026-12-23',
    titolo: 'Prime fondamenta del sito della Pinacoteca',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nell’anteprima, all’indirizzo /pinacoteca, c’è la prima home del nuovo sito della Pinacoteca. Il sito attuale della Pinacoteca e quello dell’Accademia non cambiano.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nella barra in alto si passa dall’Accademia alla Pinacoteca e viceversa. La barra resta una sola: il link al Ministero si sposta a destra, accanto a Isidata.',
      },
    ],
    pr: [153],
  },
  {
    versione: '0.68.1',
    data: '2026-12-23',
    titolo: 'Presentazione leggibile anche su iPhone',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Nel PDF della presentazione aperto su iPhone le ombre delle schermate diventavano rettangoli grigi: ora c’è un bordo sottile. Il file è anche più leggero.',
      },
    ],
    pr: [152],
  },
  {
    versione: '0.68.0',
    data: '2026-12-23',
    titolo: 'Virtual tour: la facciata nei dettagli',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'La facciata su via Accademia Albertina è molto più ricca nel modello 3D: stemma coronato tra le fronde nel frontone, cornici a dentelli, finestre con le mensole, portone del civico 6 con l’arco, l’iscrizione latina, le targhe e le tre bandiere.',
      },
      {
        tipo: 'nuovo',
        testo: 'Il pulsante “Facciata” porta davanti all’ingresso, vista dalla strada.',
      },
    ],
    pr: [150],
  },
  {
    versione: '0.67.3',
    data: '2026-12-23',
    titolo: 'Nuovo indirizzo di Isidata',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'I link a Isidata nel menu, a fondo pagina, nelle guide, nelle pagine e nelle Domande frequenti portano al nuovo indirizzo.',
      },
    ],
    pr: [151],
  },
  {
    versione: '0.67.2',
    data: '2026-12-23',
    titolo: 'Informativa privacy: durata degli account degli studenti',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'L’Informativa privacy dice fino a quando gli studenti accedono al sito e quando si cancellano gli account dopo la tesi. Il testo segue le regole di Sistema → Account degli studenti, da accendere prima del lancio.',
      },
    ],
    pr: [149],
  },
  {
    versione: '0.67.1',
    data: '2026-12-23',
    titolo: 'Presentazione più nitida e aggiornata',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Le slide della presentazione in Crediti sono ad alta definizione: nel visualizzatore del sito non risultano più sgranate, nemmeno a schermo intero.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Presentazione e PDF aggiornati con le ultime funzioni (modello 3D, consegna della tesi, domande frequenti, contatti), infografiche nuove e testi che non escono più dalle pagine.',
      },
      {
        tipo: 'corretto',
        testo:
          'Pagina Crediti: ruoli aggiornati del Prof. Gerardo De Pasquale, Coordinatore del Dipartimento di Arti della Progettazione, e del Prof. Federico Rosa.',
      },
    ],
    pr: [148],
  },
  {
    versione: '0.67.0',
    data: '2026-12-23',
    titolo: 'Domande frequenti e ricerca potenziata',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pagina Domande frequenti, divisa per argomento, con le prime 42 risposte prese dalle pagine del sito. Si modifica dal pannello, in Domande frequenti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'La ricerca capisce le domande scritte per intero (“come pago la retta”), riconosce i sinonimi, corregge gli errori di battitura e, quando può, mostra subito la risposta.',
      },
      {
        tipo: 'migliorato',
        testo: 'La ricerca legge il testo intero delle pagine, non solo il titolo.',
      },
    ],
    pr: [147],
  },
  {
    versione: '0.66.0',
    data: '2026-12-23',
    titolo: 'Account degli studenti: scadenza e cancellazione, per ora spente',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Sistema → Account degli studenti (solo amministratori): due interruttori, spenti, per chiudere l’accesso dopo 4 anni accademici (triennio) o 3 (biennio) e per cancellare gli account da 3 mesi dopo la consegna della tesi. Gli account da cancellare si scelgono da un elenco e si confermano: nessuno viene cancellato da solo e non parte nessuna email.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nella scheda di uno studente, “Accesso fino al” gli dà più tempo rispetto alla regola.',
      },
    ],
    pr: [145],
  },
  {
    versione: '0.65.0',
    data: '2026-12-23',
    titolo: 'Virtual tour: modello più fedele e tutto navigabile',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Anche “Tutto il complesso” si naviga: passando sul palazzo si illumina il piano, con un clic si apre. Le etichette scure (Ingresso, Rotonda, Cortile, Salone d’onore, Terrazza) portano subito nelle foto a 360 gradi.',
      },
      {
        tipo: 'nuovo',
        testo: 'Dentro il tour c’è il pulsante “Schermo intero”, che funziona anche su iPhone.',
      },
      {
        tipo: 'corretto',
        testo:
          'Da telefono il tour non apre più una nuova scheda su tour.albertina-academy.it: si resta nel sito.',
      },
      {
        tipo: 'corretto',
        testo: 'Mentre si è nel tour, i pulsanti dei piani riportano al modello sul piano scelto.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il modello 3D non ha più buchi: facciate sul cortile, terrazza, tetti, Rotonda, giardino e campanile vicino somigliano di più al vero.',
      },
    ],
    pr: [146],
  },
  {
    versione: '0.64.1',
    data: '2026-12-23',
    titolo: 'Relatori delle tesi scritti in un modo solo',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Nell’archivio tesi relatori e correlatori compaiono con nome e cognome, senza “Prof.”: “Prof Azzari” diventa “Aldo Azzari”. Vale anche per le tesi che arrivano d’ora in poi.',
      },
    ],
    pr: [143],
  },
  {
    versione: '0.64.0',
    data: '2026-12-23',
    titolo: 'Il sito è pronto per Google',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Mappa del sito per i motori di ricerca, sempre aggiornata: ogni pagina, avviso, corso o docente pubblicato entra da solo. Restano fuori bozze, archivio tesi, docenti non più in servizio e pannello.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Google riceve la scheda dell’Accademia (sede, logo, profili social) e il percorso di ogni pagina, da mostrare nei risultati.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Condividendo un link su WhatsApp o sui social compare la foto giusta: quella dell’avviso, della scuola, del docente o la copertina del volume; senza foto, quella dell’Accademia. Prima avvisi e pagine istituzionali non ne avevano nessuna.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Descrizioni per Google della lunghezza giusta. Le pagine senza sommario usano l’inizio del testo: scrivere il sommario resta la scelta migliore.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I corsi con lo stesso nome si distinguono anche su Google: il titolo della pagina ora ha il nome del docente.',
      },
      {
        tipo: 'corretto',
        testo: 'Nei riassunti degli avvisi le parole divise da un a capo non si attaccano più.',
      },
    ],
    pr: [142],
  },
  {
    versione: '0.63.3',
    data: '2026-12-23',
    titolo: 'Mappa dei contatti',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Quando la mappa è aperta resta solo il pulsante di Google per aprirla in Maps: il nostro si vede solo prima, quando la mappa non è ancora caricata.',
      },
    ],
    pr: [144],
  },
  {
    versione: '0.63.2',
    data: '2026-12-23',
    titolo: 'Verifica di sicurezza',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Regole di accesso più precise: l’email di un account la cambia solo un amministratore, bozze e versioni precedenti si leggono solo dal pannello.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I moduli del sito e lo sportello della segreteria hanno limiti più solidi contro gli invii automatici.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il docente elimina solo gli appelli che ha aggiunto lui, non quelli della segreteria.',
      },
    ],
    pr: [141],
  },
  {
    versione: '0.63.1',
    data: '2026-12-23',
    titolo: 'Accessibilità: seconda verifica',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'La Dichiarazione di accessibilità descrive le verifiche fatte davvero: un campione di circa 200 pagine, e la prova con un lettore di schermo ancora da fare.',
      },
      {
        tipo: 'corretto',
        testo:
          'Etichette del riquadro “Persone” nelle pagine delle scuole più leggibili; alcune pagine di corsi, avvisi, Albo e trasparenza e il virtual tour non scorrono più di lato da telefono.',
      },
      {
        tipo: 'corretto',
        testo: 'Consegna della tesi: se manca la scuola o il PDF, il cursore va subito lì.',
      },
      {
        tipo: 'corretto',
        testo:
          'Amministrazione trasparente: le note dei documenti non mostrano più i codici HTML arrivati da WordPress.',
      },
    ],
    pr: [138],
  },
  {
    versione: '0.63.0',
    data: '2026-12-23',
    titolo: 'Il virtual tour dentro il sito, con il modello 3D della sede',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Il virtual tour ha una pagina sua, Accademia → Virtual tour. Si parte da un modello 3D del palazzo e dell’isolato, che si gira e si apre piano per piano: scegliendo un ambiente con le foto a 360 gradi si entra nel tour già in quel punto, senza uscire dal sito.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Sotto il modello c’è l’elenco degli ambienti con le miniature, utile da telefono, da tastiera e con i lettori di schermo. I file del tour restano su tour.albertina-academy.it e si caricano solo entrando.',
      },
      {
        tipo: 'migliorato',
        testo:
          'L’invito in fondo alla home, il footer e i link nelle pagine portano alla nuova pagina invece di aprire una nuova scheda.',
      },
    ],
    pr: [140],
  },
  {
    versione: '0.62.0',
    data: '2026-12-23',
    titolo: 'Pagina Contatti rinnovata',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'La pagina Contatti si apre con la foto della facciata e gli indirizzi delle due sedi. Sotto, in una riga, telefono, PEO, PEC ed elenco docenti; poi il modulo “Richiedi informazioni” con accanto una foto e come arrivare, gli uffici e la mappa.',
      },
      {
        tipo: 'migliorato',
        testo:
          '“Apri in Google Maps” è un pulsante sopra la mappa: non resta più la fascia bianca prima di “Segnala un problema”.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nel pannello il blocco “Sedi” (foto e indirizzi) e, nel modulo di contatto, recapiti, foto e testo a fianco, modificabili come gli altri blocchi.',
      },
    ],
    pr: [134],
  },
  {
    versione: '0.61.2',
    data: '2026-12-23',
    titolo: 'Link ai Crediti nel footer',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Il link alla pagina Crediti compare in fondo al footer, dopo Stato del sito: prima mancava perché il menu salvato nel pannello non lo aveva.',
      },
    ],
    pr: [137],
  },
  {
    versione: '0.61.1',
    data: '2026-12-23',
    titolo: 'Pagina Tesi: istruzioni per la consegna online',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Nella pagina Studente → Tesi non c’è più l’avviso “Form in manutenzione”: al suo posto i quattro passi per consegnare la tesi e il link a Consegna la tesi.',
      },
    ],
    pr: [139],
  },
  {
    versione: '0.61.0',
    data: '2026-12-23',
    titolo: 'Pagine più piene: indice di pagina, avvisi, orari e sezioni piccole',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Le pagine lunghe senza menu laterale (Open Days, Guide, Assistenza, Privacy…) hanno l’indice “In questa pagina”: da computer resta visibile a destra mentre si scorre, da telefono è una tendina.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nella pagina di un avviso ci sono a destra categorie e scuole, il pulsante Stampa e gli ultimi avvisi della stessa categoria.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Orari e calendari è una griglia unica a tutta larghezza; la scheda degli appelli d’esame dice quanti sono in programma.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Le sezioni con poche pagine (Dottorati, Erasmus) hanno schede larghe su due colonne.',
      },
    ],
    pr: [136],
  },
  {
    versione: '0.60.0',
    data: '2026-12-23',
    titolo: 'Gli studenti consegnano la tesi da soli',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In La mia area → Consegna la tesi lo studente carica il PDF della sua tesi (al massimo 100 MB) con titolo, sottotitolo, relatore e correlatore. Si fa una volta sola: prima dell’invio un controllo automatico (PDF vero, peso, niente titoli in maiuscolo) e una finestra di riepilogo da confermare. Scuola, livello, anno accademico e sessione li calcola il sito.',
      },
      {
        tipo: 'nuovo',
        testo:
          'La tesi consegnata entra subito nell’archivio come “Da verificare”: i supervisori controllano dati e PDF e scelgono “Verificata”. Se lo studente ha sbagliato, la spunta “Consenti un nuovo caricamento” gli permette di ricaricarla una volta. Chi consegna vede solo la sua ricevuta, non l’archivio.',
      },
    ],
    pr: [135],
  },
  {
    versione: '0.59.4',
    data: '2026-12-23',
    titolo: 'Programmi dei corsi completi, come sul sito attuale',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'I programmi dei corsi (obiettivi e contenuti, bibliografia, altre informazioni, esoneri e revisioni) sono di nuovo uguali a quelli del sito attuale: con la prima importazione molti si fermavano al primo paragrafo. Si aggiornano da soli all’avvio; quello che un docente ha già cambiato nel pannello resta com’è.',
      },
    ],
    pr: [133],
  },
  {
    versione: '0.59.3',
    data: '2026-12-23',
    titolo: 'Presentazione del progetto aggiornata',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Presentazione e PDF in Crediti rifiniti: immagini allineate e a tutta altezza, schermate da telefono più pulite, pagine dei colori e della tipografia più incisive, foto della sede sulle slide generiche, Contatti e indirizzi per sezione segnati come attivi.',
      },
    ],
    pr: [131],
  },
  {
    versione: '0.59.2',
    data: '2026-12-23',
    titolo: 'Informativa privacy: archivio delle tesi',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'L’informativa privacy dice che l’archivio delle tesi, per ora, lo consultano solo i supervisori nominati dall’Accademia, non più tutti gli account.',
      },
    ],
    pr: [129],
  },
  {
    versione: '0.59.1',
    data: '2026-12-23',
    titolo: 'Elenco dei corsi: scuole più chiare',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Nell’elenco dei corsi ogni scuola ha sempre l’icona con il nome accanto, una per riga (prima, con tre o più scuole, si vedevano solo le icone in fila). Dove lo spazio è poco Progettazione Artistica per l’Impresa diventa PAI e Nuove Tecnologie dell’Arte NTA.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Da telefono, se un corso è in più scuole, si vedono le icone con una freccia: toccandola si apre l’elenco con i nomi interi.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Da computer la riga con Corso, Scuola, Livello, Docente e CFA resta in alto mentre si scorre l’elenco.',
      },
    ],
    pr: [128],
  },
  {
    versione: '0.59.0',
    data: '2026-12-22',
    titolo: 'Loghi Erasmus e Consulta, link esterni, dottorandi e categorie degli avvisi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Guida del pannello, sezione Avvisi: tabella con ogni categoria, chi può pubblicarla e dove compare. Le tue categorie sono segnate.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nelle pagine Erasmus compaiono in fondo i loghi “Finanziato dall’Unione europea”, Agenzia Erasmus+ INDIRE e Commissione europea; nella pagina della Consulta il suo logo. Sul sito WordPress c’erano, qui mancavano.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I link ad altri siti dentro i testi di pagine, avvisi e Amministrazione trasparente si aprono sempre in una nuova scheda, anche senza la spunta nell’editor.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Elenco dei dottorandi più pulito: niente foto né iniziali, solo nome, curriculum e progetto. La foto resta nel profilo.',
      },
    ],
    pr: [132],
  },
  {
    versione: '0.58.0',
    data: '2026-12-22',
    titolo: 'Archivio tesi solo per i supervisori, filtro per sessione',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Per ora l’archivio tesi lo vedono e lo curano solo i supervisori (spunta “Supervisore dell’archivio tesi” nella scheda dell’utente, la dà l’amministratore). Per gli altri, admin compresi, pagine, schede e PDF non esistono e la voce sparisce dai menu. In Didattica → Consultazione archivio tesi l’amministratore può riaprirlo a tutti gli account.',
      },
      {
        tipo: 'nuovo',
        testo: 'Nell’archivio si filtra anche per sessione, mostrata accanto all’anno accademico.',
      },
      {
        tipo: 'corretto',
        testo:
          'Titoli e sottotitoli delle tesi importate non sono più in maiuscolo, anche quelli brevi; corrette anche le tesi già importate.',
      },
      {
        tipo: 'corretto',
        testo:
          'Sessione invernale a cavallo dell’anno: una tesi consegnata a febbraio chiude l’anno accademico finito l’autunno prima (es. febbraio 2027 → 2025/2026).',
      },
    ],
    pr: [130],
  },
  {
    versione: '0.57.0',
    data: '2026-12-22',
    titolo: 'Accessibilità: verifica del sito e dichiarazione',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pagina “Dichiarazione di accessibilità” (link nel footer, prima non portava a niente) scritta sul modello AgID: stato di conformità, cosa non è ancora accessibile, come è stata fatta la verifica, come segnalare un problema e a chi rivolgersi se non si riceve risposta. La versione ufficiale va poi compilata sul portale AgID.',
      },
      {
        tipo: 'migliorato',
        testo:
          '“Segnalazioni di accessibilità” rimanda al modulo del sito (prima parlava di un modulo rimasto sul sito WordPress).',
      },
      {
        tipo: 'migliorato',
        testo:
          'Da telefono e con lo zoom al 400% nessuna pagina scorre più di lato: email e parole lunghe vanno a capo, le tabelle dei docenti e la planimetria restano nello schermo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pannello: frecce delle pagine, caselle di selezione, date, menu a tendina ed editor di testo hanno un nome per chi usa un lettore di schermo; testi grigi più leggibili e frecce d’ordinamento più facili da cliccare.',
      },
      {
        tipo: 'corretto',
        testo:
          'Un solo titolo principale per pagina (le pagine importate da WordPress ne avevano due), i link che si aprono in una nuova scheda lo dicono, il menu “La mia area” si chiama come quello che si vede, il link Ammissioni della pagina 404 funziona e il grigio dei ruoli nei Crediti ha il contrasto giusto.',
      },
    ],
    pr: [127],
  },
  {
    versione: '0.56.2',
    data: '2026-12-22',
    titolo: 'Icona dell’archivio tesi nel pannello',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'La voce “Archivio tesi” del menu laterale del pannello ha la sua icona, come le altre sezioni.',
      },
    ],
    pr: [126],
  },
  {
    versione: '0.56.1',
    data: '2026-12-22',
    titolo: 'Note legali e banner dei cookie',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Note legali riscritte per il sito nuovo (prima c’era il testo di WordPress su ticket e divieto di scraping): chi gestisce il sito, valore legale dei contenuti (fa fede l’Albo), riuso dei dati aperti, codice sorgente libero, link esterni, disponibilità del servizio.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il banner dei cookie, quando ci saranno le statistiche, ha il fondo scuro come il footer.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Le prenotazioni dello sportello si cancellano da sole 12 mesi dopo l’appuntamento, come scritto nell’informativa privacy.',
      },
    ],
    pr: [125],
  },
  {
    versione: '0.56.0',
    data: '2026-12-22',
    titolo: 'Tesi del sito attuale nell’archivio',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In Integrazioni la sezione “Tesi dal sito WordPress”: con il CSV degli invii del modulo Tesi crea nell’archivio una scheda per ogni tesi consegnata, con titolo, sottotitolo, studente, scuola, livello, anno, sessione e relatori. I PDF non si copiano: restano nella cartella Tesi su Drive e il sito li mostra solo a chi ha un account.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Il resoconto dice quante tesi sono entrate, quali non hanno il PDF nella cartella e quali PDF della cartella non hanno una tesi corrispondente. Si può rilanciare: le tesi già importate si saltano.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Le tesi hanno il sottotitolo, mostrato nell’elenco e nella scheda e incluso nella ricerca dell’archivio.',
      },
    ],
    pr: [123],
  },
  {
    versione: '0.55.0',
    data: '2026-12-22',
    titolo: 'Crediti e presentazione del progetto',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pagina Crediti (link in fondo al footer, stesso indirizzo del sito attuale): la piattaforma con i numeri sempre aggiornati, la storia dal 2019 a oggi, chi l’ha realizzata e l’archivio del Workshop | Tirocinio con i due report.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Presentazione del progetto da sfogliare nel sito (100 slide, anche a schermo intero e con il testo di ogni slide) e da scaricare in PDF.',
      },
    ],
    pr: [124],
  },
  {
    versione: '0.54.0',
    data: '2026-12-22',
    titolo: 'Privacy e cookie',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Informativa privacy e Cookie policy riscritte per il sito nuovo: dicono quali dati tratta davvero (accesso, iscrizioni, archivio tesi, sportello, moduli, email), chi li vede, per quanto tempo e come esercitare i diritti. La tabella dei cookie si aggiorna da sola con quelli usati dal sito.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Gestione del consenso fatta in casa, senza fornitori: “Preferenze cookie” in fondo a ogni pagina; il banner con Accetta e Rifiuta compare solo quando si attivano Google Analytics o Microsoft Clarity, che partono solo dopo il sì.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Le mappe di Google si caricano solo premendo “Mostra la mappa” (o scegliendo di mostrarle sempre): prima il browser non contatta Google.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I codici di verifica dello sportello si cancellano il giorno dopo la scadenza. Pronta (ma spenta, in attesa di conferma) la cancellazione delle prenotazioni 12 mesi dopo l’appuntamento.',
      },
    ],
    pr: [120],
  },
  {
    versione: '0.53.0',
    data: '2026-12-22',
    titolo: 'Contatti e segnalazioni',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nella pagina Contatti c’è il modulo “Richiedi informazioni”, come sul sito attuale: si sceglie l’ufficio e il messaggio arriva alla sua email; rispondendo, la risposta va direttamente a chi ha scritto. Sul sito non si salva nulla.',
      },
      {
        tipo: 'nuovo',
        testo:
          'In fondo a ogni pagina c’è “Segnala un problema”: chi visita il sito segnala un testo sbagliato, un link che non si apre o un problema di accessibilità, anche con uno screenshot. Le segnalazioni arrivano via email e restano nel pannello, in Segnalazioni (solo amministratori); chiuse da più di 12 mesi si cancellano da sole.',
      },
      {
        tipo: 'nuovo',
        testo:
          'In Impostazioni → Moduli di contatto l’amministratore cambia gli uffici del modulo e chi riceve le segnalazioni. Quelle di accessibilità vanno anche al Responsabile per la Transizione Digitale, come chiedono le linee guida AgID.',
      },
    ],
    pr: [122],
  },
  {
    versione: '0.52.2',
    data: '2026-12-22',
    titolo: 'Ammissioni e Tasse: documenti in vigore',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Ammissioni: il link alle istruzioni per la domanda porta a quelle 2026/2027 (prima a quelle 2021/22, non più disponibili). Tasse: il link al regolamento porta al Regolamento per l’identità alias.',
      },
    ],
    pr: [121],
  },
  {
    versione: '0.52.1',
    data: '2026-12-22',
    titolo: 'Redirect dell’Albo dal sito attuale',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Il vecchio indirizzo dell’Albo “Bandi di gara e avvisi” porta alla sezione Bandi di gara. Controllati tutti i 1.730 indirizzi del sito attuale: arrivano tutti a una pagina della piattaforma, tranne Crediti (pagina in arrivo).',
      },
    ],
    pr: [119],
  },
  {
    versione: '0.52.0',
    data: '2026-12-22',
    titolo: 'Archivio tesi riservato',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Archivio tesi in /studente/tesi/archivio: tesi con PDF, abstract e parole chiave, da cercare per titolo, studente o relatore e da filtrare per scuola, livello e anno. Lo vede solo chi ha un account sulla piattaforma (studenti, docenti, personale): senza accesso si va alla pagina di login.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nel pannello la sezione “Archivio tesi” per segreteria, biblioteca e vicedirezione, con la guida. “Visibile nell’archivio” permette di tenere una tesi solo nel pannello.',
      },
      {
        tipo: 'nuovo',
        testo:
          'I PDF delle tesi non si aprono con un link diretto senza accesso, non finiscono nella ricerca del sito né nei motori di ricerca. Voce “Archivio tesi” nel menu Studente e nel menu del proprio account.',
      },
    ],
    pr: [118],
  },
  {
    versione: '0.51.0',
    data: '2026-12-22',
    titolo: 'Iscrizioni secondo il piano di studi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'La mia area: al primo accesso lo studente indica scuola, indirizzo e anno di immatricolazione, rivede il riepilogo e conferma una volta sola (poi corregge solo la segreteria); da lì vede il suo piano di studi, anno per anno, con i corsi a cui iscriversi e il suo esame a scelta.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pagina del corso: lo studente vede se il corso è nel suo piano o se vale come esame a scelta. Gli insegnamenti senza docente si seguono con lo stesso insegnamento di un’altra scuola, come sul sito attuale.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pannello: “Profili di studio” per la segreteria (correzioni e corsi autorizzati fuori piano) e “Regole delle iscrizioni” per l’admin, con il passaggio da avviso a blocco.',
      },
    ],
    pr: [115],
  },
  {
    versione: '0.50.2',
    data: '2026-12-22',
    titolo: 'Assistenza e Stato del sito',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'In fondo alla pagina Assistenza c’è il collegamento allo Stato del sito, per chi trova il sito bloccato o in errore.',
      },
      {
        tipo: 'corretto',
        testo:
          'Stato del sito: per un servizio appena aggiunto la descrizione letta dagli screen reader dice “oggi” invece di “ultimi 1 giorni”.',
      },
    ],
    pr: [117],
  },
  {
    versione: '0.50.1',
    data: '2026-12-22',
    titolo: 'Link ai PDF del vecchio sito, ultime pagine',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Pagine come Tesi, Modulistica, Dottorati e Biblioteca avevano ancora link ai PDF del vecchio sito negli elenchi di link: ora aprono i file della piattaforma.',
      },
    ],
    pr: [116],
  },
  {
    versione: '0.50.0',
    data: '2026-12-22',
    titolo: 'Pagina Stato del sito',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nuova pagina pubblica Stato del sito (/stato), con la grafica del sito: dice se il sito e la piattaforma funzionano, mostra la disponibilità delle ultime 24 ore, 30 e 90 giorni, una tacca per ogni giorno e l’elenco dei disservizi. I dati arrivano dal monitoraggio esterno, che controlla ogni 5 minuti.',
      },
      {
        tipo: 'nuovo',
        testo: 'Il link Stato del sito è in fondo a ogni pagina, accanto al Design System.',
      },
    ],
    pr: [114],
  },
  {
    versione: '0.49.0',
    data: '2026-12-22',
    titolo: 'Indirizzi ordinati per sezione',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'L’indirizzo di ogni pagina segue la sezione del menu: Scuole, Corsi, Docenti, Orari e calendari ed Esami stanno sotto /didattica (es. /didattica/corsi), la prenotazione della segreteria sotto /studente/segreteria-didattica/prenota. Le briciole di pane mostrano la sezione.',
      },
      {
        tipo: 'nuovo',
        testo:
          'I vecchi indirizzi della piattaforma e quelli del sito WordPress attuale (avvisi, corsi, docenti, scuole, Albo, Amministrazione trasparente, calendari, Albertina Press) portano alla pagina giusta con un redirect permanente, pronti per il passaggio di dominio.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Menu, home, pagine e avvisi già salvati usano da soli i nuovi indirizzi: non serve correggere nulla nel pannello.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Monitoraggio esterno: il controllo /salute/completa verifica anche il database e avvisa se il sito non risponde.',
      },
    ],
    pr: [113, 110],
  },
  {
    versione: '0.48.1',
    data: '2026-12-22',
    titolo: 'Contenuti allineati al sito WordPress attuale',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Avvisi, Albo e Amministrazione trasparente aggiornati con le novità del sito attuale (69 avvisi nuovi, Bilancio 2027 e altre voci). I contenuti modificati nel pannello restano come sono.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pagine istituzionali: si aggiornano solo quelle cambiate sul sito attuale e non toccate nel pannello (oggi l’Organigramma). Dottorati: aggiunto il bando del XLII ciclo con i suoi allegati.',
      },
      {
        tipo: 'corretto',
        testo:
          'I link ai PDF rimasti sul vecchio sito (pagine, Albo) portano ai file della piattaforma, compresi alcuni link già sbagliati su WordPress.',
      },
    ],
    pr: [111],
  },
  {
    versione: '0.48.0',
    data: '2026-12-22',
    titolo: 'Ricerca in tutto il sito',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Il pulsante Cerca dell’header apre un campo di ricerca con i suggerimenti mentre si scrive: pagine, corsi, docenti, scuole, avvisi e altro. Frecce per scegliere, Invio per aprire; Invio senza scegliere mostra tutti i risultati.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pagina Cerca: cerca in pagine, corsi dell’anno in corso, docenti, scuole, avvisi, Albertina Press, dottorandi, orari e calendari, Albo online e Amministrazione trasparente, con le schede per tipo e il numero di risultati. Prima cercava solo negli avvisi.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Si trovano anche parole in campi diversi (“pittura barzagli” trova il corso di Pittura del prof. Barzagli), con apostrofi dritti o tipografici e al singolare o al plurale (“calendario” trova “Orari e calendari”).',
      },
    ],
    pr: [109],
  },
  {
    versione: '0.47.1',
    data: '2026-12-22',
    titolo: 'Tutti i PDF nel visualizzatore',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Ogni link a un PDF si apre nel visualizzatore del sito, anche i PDF di altri siti (es. il vecchio sito WordPress) e i link inseriti nei testi con “nuova scheda”. Il pulsante Scarica resta un download.',
      },
    ],
    pr: [112],
  },
  {
    versione: '0.47.0',
    data: '2026-12-21',
    titolo: 'Corsi allineati all’offerta formativa 2026/2027',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pagina Corsi: nuova colonna Scuola con le icone delle scuole. Nella scheda di ogni corso la tabella “Nei piani di studio” dice in quali scuole e indirizzi si segue, in che anno, con quale ambito e crediti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pannello → Corsi: nuovo campo “Piani di studio” (scuola, livello, indirizzo, anno, ambito, codice, CFA, ore). Se è compilato, scuole e livello del corso si aggiornano da soli.',
      },
      {
        tipo: 'corretto',
        testo:
          'Corsi 2026/2027 allineati all’offerta formativa della vicedirezione: titoli ufficiali, livelli, scuole e codici corretti, corsi mancanti creati, corsi non più in offerta in bozza, docenti senza insegnamenti non più “in servizio”.',
      },
    ],
    pr: [108],
  },
  {
    versione: '0.46.1',
    data: '2026-12-21',
    titolo: 'Manifesto degli Studi 2026/2027',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Didattica → Manifesto degli studi: c’è il nuovo Manifesto 2026/2027, con tutto il testo nella pagina (diviso per titoli) e il PDF ufficiale da aprire o scaricare.',
      },
    ],
    pr: [107],
  },
  {
    versione: '0.46.0',
    data: '2026-11-19',
    titolo: 'Avvisi di ammissione dei coordinatori',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nuova categoria di avvisi “Ammissioni”: la usano solo i coordinatori di scuola (per la loro scuola, impostata da sola), la vicedirezione e gli admin.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nella pagina Ammissioni la sezione “Avvisi dei coordinatori” si aggiorna da sola, con una voce per ogni scuola. Gli avvisi compaiono anche in /avvisi, ma non in homepage né nella pagina della scuola.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Campo “Visibile fino al” per gli avvisi di ammissione: dopo quel giorno spariscono dalla pagina Ammissioni.',
      },
    ],
    pr: [95],
  },
  {
    versione: '0.45.0',
    data: '2026-11-19',
    titolo: 'Appuntamenti per settimana e mese',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Appuntamenti allo sportello: oltre al giorno, vista per settimana e calendario del mese con i posti occupati.',
      },
      {
        tipo: 'corretto',
        testo:
          'Da telefono la barra dei giorni non esce più dallo schermo e gli appuntamenti si leggono come schede.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Stampa degli appuntamenti su carta intestata e sempre in tema chiaro, anche con il pannello scuro.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Guida: “Appuntamenti allo sportello” e “Orari, chiusure e documenti dello sportello” per la segreteria, “Prenotare in segreteria” per gli studenti.',
      },
      {
        tipo: 'corretto',
        testo: 'Account da telefono: niente più spazio bianco a destra.',
      },
    ],
    pr: [99],
  },
  {
    versione: '0.44.0',
    data: '2026-11-19',
    titolo: 'Visualizzatore di PDF e immagini',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'PDF e immagini allegati (avvisi, Albo, Amministrazione trasparente, pagine, calendari, curriculum dei docenti) si aprono a schermo intero nel sito, senza scaricarli: pagine sfogliabili, zoom, testo selezionabile, link cliccabili. Il pulsante Scarica resta sempre accanto.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Con più allegati si passa da uno all’altro con le frecce. Su telefono si ingrandisce col pizzico e il tasto Indietro chiude il visualizzatore.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il blocco Documento mostra l’anteprima del PDF anche su telefono. Le foto dei blocchi Immagine e Galleria si ingrandiscono col clic.',
      },
    ],
    pr: [100],
  },
  {
    versione: '0.43.0',
    data: '2026-11-19',
    titolo: 'Prenotazioni in segreteria',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Prenota in segreteria (/prenotazioni-segreteria), al posto di Amelia: gli studenti entrano con Google, chi non ha più l’account conferma con un codice via email. Una prenotazione per documento, disdetta dal sito o dal link nell’email.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pannello della segreteria: appuntamenti del giorno da stampare, “Ritirato”, “Non presentato” e annullamento con email automatica.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Orari e documenti dello sportello: giorni, turni, documenti e chiusure (anche di poche ore). Una chiusura annulla le prenotazioni di quei turni e avvisa chi aveva prenotato. Festività già escluse. Si prenota da 2 giorni prima fino a 60 giorni avanti (modificabili).',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pagina Segreteria didattica: collegamento “Prenota in segreteria” in fondo, al posto del modulo Amelia.',
      },
    ],
    pr: [98],
  },
  {
    versione: '0.42.0',
    data: '2026-11-18',
    titolo: 'Account di prova e password nel pannello',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Account di prova (Utenti, solo admin): entra con email e password invece che con Google, per vedere La mia area come uno studente o il pannello come un docente.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nella scheda Utente l’occhio mostra la password mentre la scrivi. «Cambia password» compare solo dove serve: admin e account di prova; gli altri entrano con Google.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Menu laterale: una sfumatura in fondo indica che ci sono altre voci; su telefono le voci scorrono sotto la X senza sovrapporsi. Nuova icona per Impostazioni → Home.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Titolo della scheda del browser con il trattino: «Dashboard – Accademia Albertina».',
      },
      {
        tipo: 'corretto',
        testo:
          'Sito su telefono: il menu chiuso lasciava un grande riquadro bianco sopra la pagina mentre si scorreva.',
      },
    ],
    pr: [96],
  },
  {
    versione: '0.41.0',
    data: '2026-11-18',
    titolo: 'Revisione delle pagine: menu coerenti, Contatti, sedi e terminologia',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Blocco Mappa (Google Maps a tutta larghezza) e galleria «a fascia» che si allarga al passaggio del mouse, come le sedi sul sito attuale.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Chi riceve il ruolo Docente ha subito il suo profilo in Docenti; nelle pagine delle scuole compare scegliendo la scuola nel profilo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Menu laterale e pagine di sezione mostrano tutte le voci del menu. Scuole sostituisce Piani di studio (pagina nascosta).',
      },
      {
        tipo: 'migliorato',
        testo:
          'Sempre «Laurea (Triennio)» e «Laurea Magistrale (Biennio)», con la maiuscola; icone delle scuole accanto ai loro link.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Contatti completa (email, uffici, mappa), Ordinamento corretto, loghi in Dottorati, dottorandi in elenco, titoli del testo più piccoli.',
      },
      {
        tipo: 'corretto',
        testo:
          'Foto dei docenti che non si vedevano; frecce e testo tagliato nei menu a tendina dei filtri.',
      },
    ],
    pr: [],
  },
  {
    versione: '0.40.0',
    data: '2026-11-18',
    titolo: 'Pagine istituzionali e home modificabile',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'La home si modifica dal pannello (Impostazioni → Home, solo admin): accessi rapidi, manifesto, cifre, foto, riquadro avviso e visita virtuale.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Guida per gli studenti con le schermate del sito e i passi numerati, nella pagina Guide e in “La mia area”.',
      },
      {
        tipo: 'nuovo',
        testo: 'Nuove pagine Assistenza (al posto di Troubleshooting), Guide e Open Days.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Storia e sedi: foto delle sedi e planimetria ridisegnata, piano per piano. Le pagine importate hanno le loro immagini.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Regolamento tasse e guide per le matricole leggibili nella pagina, con il PDF sempre scaricabile. Tabelle nel testo delle pagine.',
      },
      {
        tipo: 'migliorato',
        testo: 'In tutto il sito “Laurea” e “Laurea magistrale” al posto di Triennio e Biennio.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Menu da telefono: occupa tutto lo schermo e una sfumatura indica che continua sotto.',
      },
      {
        tipo: 'corretto',
        testo:
          'I link al sito attuale dentro le pagine portano alle pagine nuove. Tolta la sincronizzazione delle pagine dal pannello.',
      },
    ],
    pr: [93],
  },
  {
    versione: '0.39.3',
    data: '2026-11-18',
    titolo: 'Intestazione su telefono, rifiniture',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'La casetta del percorso non è più tagliata. Su telefono il menu e la X sono grandi come la casetta e allineati al titolo della pagina e alle voci del menu.',
      },
    ],
    pr: [94],
  },
  {
    versione: '0.39.2',
    data: '2026-11-18',
    titolo: 'Aggiornamento di sicurezza',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Aggiornato Next.js, il motore del sito, alla 16.4.6: corregge due falle note (dati di una pagina che potevano finire in un’altra).',
      },
    ],
    pr: [92],
  },
  {
    versione: '0.39.1',
    data: '2026-11-18',
    titolo: 'Intestazione su telefono e pagina Integrazioni',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Su telefono il pulsante del menu e la X di chiusura sono icone a filo, senza riquadro; la casetta del percorso non viene più tagliata; “Sito” e “Account” sono più vicini.',
      },
      {
        tipo: 'migliorato',
        testo: 'Con il menu aperto su telefono basta toccare la pagina a destra per chiuderlo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'La pagina “Google Drive” si chiama ora “Integrazioni”: raccoglie Google Drive e i file e i contenuti dal sito WordPress. Il vecchio indirizzo porta alla nuova pagina.',
      },
      {
        tipo: 'corretto',
        testo:
          'Il titolo della scheda del browser non dice più “Payload” in Guida, Changelog e Integrazioni.',
      },
    ],
    pr: [91],
  },
  {
    versione: '0.39.0',
    data: '2026-11-18',
    titolo: 'Registro attività completo',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Il Registro attività segna anche le sincronizzazioni da WordPress (file e contenuti), il collegamento e lo scollegamento di Google Drive, lo spostamento dei file su Drive e la pulizia annuale delle iscrizioni: chi le ha avviate, quando sono finite e con quale esito (nuovi, aggiornati, errori).',
      },
      {
        tipo: 'migliorato',
        testo:
          'In alto nel pannello “Sito” e “Account” hanno l’etichetta sotto l’icona e, al passaggio, il filetto sottile dell’header del sito.',
      },
      {
        tipo: 'corretto',
        testo:
          'Ricerca negli elenchi in italiano piano: “Cerca per chi, email o elemento” invece di “Cerca per Chi, Email Oppure Elemento”.',
      },
    ],
    pr: [90],
  },
  {
    versione: '0.38.1',
    data: '2026-11-18',
    titolo: 'Esito della sincronizzazione sempre visibile',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'L’esito dell’ultima sincronizzazione dei contenuti da WordPress resta visibile anche dopo un riavvio del server.',
      },
    ],
    pr: [89],
  },
  {
    versione: '0.38.0',
    data: '2026-11-14',
    titolo: 'Contenuti dal sito WordPress',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In Google Drive, sezione “Contenuti dal sito WordPress”: allinea Albo online, Amministrazione trasparente e avvisi al sito attuale. Aggiunge i nuovi, aggiorna quelli cambiati e importa i loro file.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Un contenuto modificato nel pannello non viene più sovrascritto: nella colonna a destra compare la spunta “Modificato nel pannello”. Se cambia anche su WordPress finisce nell’elenco da controllare a mano.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Niente cancellazioni automatiche: gli atti tolti da WordPress restano e vengono segnalati. Elenco delle pagine cambiate su WordPress dopo l’importazione, da riportare a mano.',
      },
    ],
    pr: [88],
  },
  {
    versione: '0.37.0',
    data: '2026-11-13',
    titolo: 'File dal sito WordPress',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In Google Drive, sezione “File dal sito WordPress”: importa PDF e immagini del sito attuale nella cartella Drive e aggiorna i link di avvisi, pagine, Albo e Amministrazione trasparente.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Si può rilanciare quando serve: prende solo i file nuovi o modificati su WordPress e mostra quanti ne mancano.',
      },
    ],
    pr: [87],
  },
  {
    versione: '0.36.1',
    data: '2026-11-13',
    titolo: 'Coordinatori senza preposizione',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Nella pagina della scuola si legge “Coordinatore dipartimento” e “Coordinatore scuola”.',
      },
    ],
    pr: [86],
  },
  {
    versione: '0.36.0',
    data: '2026-11-13',
    titolo: 'Registro attività del pannello',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Registro attività (solo amministratori): chi ha creato, modificato, pubblicato o eliminato cosa, quando e quali campi ha cambiato. Su telefono ogni voce è una scheda leggibile, senza tabella da scorrere.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Le voci non si possono modificare né cancellare dal pannello e si eliminano da sole dopo un anno.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Dashboard: Registro attività, Email inviate e Google Drive sono schede nella sezione Sistema; in alto restano solo Guida e Changelog, così su telefono non si accavallano.',
      },
    ],
    pr: [84],
  },
  {
    versione: '0.35.1',
    data: '2026-11-13',
    titolo: 'Piede delle email e spazi in home',
    voci: [
      {
        tipo: 'corretto',
        testo:
          'Nelle email l’indirizzo dell’Accademia resta un link sottolineato nei colori del piede, non più blu.',
      },
      {
        tipo: 'migliorato',
        testo: 'In home più spazio tra “Ultimi avvisi” e “Le scuole”.',
      },
    ],
    pr: [],
  },
  {
    versione: '0.35.0',
    data: '2026-11-13',
    titolo: 'Email del sito e registro degli invii',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Le conferme di iscrizione a corsi ed esami partono davvero, con una grafica nei colori dell’Accademia: logo, riquadro con i dati e pulsante per La mia area.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Sezione “Email inviate” (solo amministratori): ogni email spedita dal sito con destinatario, oggetto ed esito. Le voci si cancellano da sole dopo 30 giorni.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Limite di dimensione dei file caricati: 20 MB per le immagini e 10 MB per i PDF. Gli amministratori possono caricare fino a 50 MB.',
      },
      {
        tipo: 'corretto',
        testo:
          'I file più grandi di 10 MB non davano più “Something went wrong” al salvataggio: ora entrano (entro il limite) o compare un messaggio chiaro.',
      },
    ],
    pr: [],
  },
  {
    versione: '0.34.0',
    data: '2026-11-13',
    titolo: 'Rifiniture dopo i feedback: lauree, docenti, stampa e orario',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pulsante “Torna su” in tutte le pagine e intestazione dell’Accademia (stemma e contatti) quando si stampa una pagina, come l’orario.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Orario a tabella: nella colonna dei docenti compaiono i nomi mentre scrivi, e le ore si scelgono con il selettore.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nuovi nomi dei titoli: Laurea e Laurea magistrale al posto dei diplomi accademici di primo e secondo livello, anche nelle schede delle scuole.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Docenti: legenda tra scuola di afferenza principale e pro-afferenze (la prima scuola del profilo è la principale); nella pagina del docente si clicca tutta la riga del corso.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Testo base a 16 px, titoli più contenuti, pagine più larghe, nuovo effetto sui pulsanti dell’header; fino a 6 avvisi nella pagina della scuola; Albertina Press con la presentazione prima del catalogo; i PDF si aprono in una nuova scheda.',
      },
      {
        tipo: 'corretto',
        testo: 'La pagina non salta più di lato quando si apre il menu su Chrome.',
      },
    ],
    pr: [82],
  },
  {
    versione: '0.33.1',
    data: '2026-11-13',
    titolo: 'Spostamento su Drive senza interruzioni',
    voci: [
      {
        tipo: 'corretto',
        testo:
          '“Sposta su Drive” non blocca più il sito con i file grandi: ogni file viene inviato a pezzi da 8 MB.',
      },
    ],
    pr: [],
  },
  {
    versione: '0.33.0',
    data: '2026-11-13',
    titolo: 'File su Google Drive',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Le immagini e i PDF caricati nel pannello si salvano nella cartella Google Drive dell’Accademia. Gli amministratori collegano Drive una volta da “Google Drive” nella dashboard.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Il sito tiene una copia veloce dei file di Drive: le pagine si aprono rapide anche con molti visitatori.',
      },
      {
        tipo: 'nuovo',
        testo: 'Pulsante “Sposta su Drive” per trasferire i file caricati prima del collegamento.',
      },
    ],
    pr: [],
  },
  {
    versione: '0.32.1',
    data: '2026-11-10',
    titolo: 'Virtual tour con la facciata',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'L’invito al virtual tour in fondo alla home ha come sfondo la facciata di via Accademia Albertina, una foto più nitida a tutto schermo.',
      },
    ],
    pr: [78],
  },
  {
    versione: '0.32.0',
    data: '2026-11-10',
    titolo: 'Home: da dove vuoi iniziare',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Sotto lo slider della home c’è una fascia “Da dove vuoi iniziare?” con quattro accessi diretti: Ammissioni, Offerta formativa, Orari e calendari, Segreteria didattica.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Il motto “J’attends mon astre” compare appena la sezione entra nello schermo. L’invito al virtual tour ha come sfondo la Rotonda del Talucchi; la foto della pinacoteca torna tra quelle usate per gli avvisi senza immagine.',
      },
    ],
    pr: [77],
  },
  {
    versione: '0.31.2',
    data: '2026-11-10',
    titolo: 'Codice aperto con licenza EUPL 1.2',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Il codice della piattaforma diventa open source con licenza EUPL 1.2, come chiede il CAD alla pubblica amministrazione. Loghi, foto e contenuti dell’Accademia restano esclusi. Nessun cambiamento visibile.',
      },
    ],
    pr: [65],
  },
  {
    versione: '0.31.1',
    data: '2026-11-07',
    titolo: 'Librerie aggiornate',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Aggiornati i componenti su cui si basa la piattaforma (pannello, sito e strumenti di verifica) alle versioni più recenti, con le ultime correzioni di sicurezza. Nessun cambiamento visibile.',
      },
    ],
    pr: [64],
  },
  {
    versione: '0.31.0',
    data: '2026-11-07',
    titolo: 'Nuova home: motto animato, avvisi in un solo blocco, virtual tour',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Sotto lo slider c’è una sezione animata: il motto “J’attends mon astre” in corsivo sale lettera per lettera sulla foto dello scalone d’onore, poi un breve testo si accende parola per parola e le cifre dell’Accademia contano fino al loro valore. Da telefono gli effetti sono più leggeri; con “riduci movimento” è tutto fermo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Gli ultimi avvisi in home stanno in un solo blocco con le schede Tutti, Lezioni ed esami, Bandi e concorsi.',
      },
      {
        tipo: 'nuovo',
        testo:
          'La home si chiude con “Esplora l’Accademia”, l’invito al virtual tour a tutta larghezza sulla foto della pinacoteca.',
      },
    ],
    pr: [62],
  },
  {
    versione: '0.30.0',
    data: '2026-11-07',
    titolo: 'Guida del pannello con le schermate',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Ogni voce della Guida ha una schermata vera del pannello, con riquadri numerati sugli stessi punti dei passi; si vede chiara o scura come il tema scelto.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Passando sopra un passo si evidenzia il suo riquadro; un clic sulla schermata la apre a grandezza piena.',
      },
      {
        tipo: 'migliorato',
        testo: 'Per gli amministratori “Vedi come” è diventato una fila di schede, una per ruolo.',
      },
    ],
    pr: [63],
  },
  {
    versione: '0.29.0',
    data: '2026-11-07',
    titolo: 'Menu del pannello più chiaro e ritocchi alla home',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In fondo al menu del pannello ci sono “Guida” ed “Esci”, con testo e icona; il punto di domanda in alto è stato tolto.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Finestre di iscrizione, iscrizioni ai corsi, appelli e iscrizioni agli esami stanno insieme nel gruppo “Iscrizioni ed esami”.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pagina iniziale del pannello: le sezioni sono divise come nel menu e ogni scheda ha “+ Nuovo …”; in alto restano solo le azioni più frequenti.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Sito: “Le scuole” in home porta all’offerta formativa, comandi dello slider più compatti, titolo degli avvisi più piccolo, copertina delle scuole più grande da telefono.',
      },
      {
        tipo: 'migliorato',
        testo: 'Anche i docenti vedono il changelog, dalla pagina iniziale del pannello.',
      },
      {
        tipo: 'corretto',
        testo:
          '“Accedi” mostra di nuovo la pagina di accesso prima di Google e, dopo l’accesso, si torna al pannello. Nella Guida e nel Changelog la casetta del percorso è di nuovo cliccabile.',
      },
    ],
    pr: [61],
  },
  {
    versione: '0.28.0',
    data: '2026-11-06',
    titolo: 'Pulizia delle iscrizioni degli anni passati',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nella finestra di un anno accademico concluso gli uffici trovano “Elimina le iscrizioni”: dopo aver scaricato il file, cancellano in un colpo le iscrizioni di quell’anno. Doppia conferma, nessuna email agli studenti.',
      },
    ],
    pr: [59],
  },
  {
    versione: '0.27.0',
    data: '2026-11-06',
    titolo: 'Email di conferma ed elenchi in Excel',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Lo studente riceve un’email quando si iscrive o annulla l’iscrizione a un corso o a un esame, con le date e il link a “La mia area”. Parte solo quando sarà configurato TurboSMTP.',
      },
      {
        tipo: 'nuovo',
        testo:
          '“Scarica l’elenco” sopra gli iscritti di ogni corso e appello: un file CSV che si apre con Excel. Dalla finestra di iscrizione gli uffici scaricano tutte le iscrizioni dell’anno accademico.',
      },
      {
        tipo: 'corretto',
        testo:
          'Quando un’iscrizione non è possibile (finestra chiusa, livello sbagliato, doppione) lo studente legge il motivo invece di “An unknown error occurred”.',
      },
    ],
    pr: [58],
  },
  {
    versione: '0.26.0',
    data: '2026-11-06',
    titolo: 'Appelli e iscrizioni agli esami',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Appelli d’esame nel pannello: corso, sessione, livello, data, ora, aula e commissione. Li inseriscono segreteria, vicedirezione e admin; il docente può aggiungere turni ai propri corsi e prolungare le iscrizioni.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pagina /esami con gli appelli in programma, filtri per livello e ricerca; nella pagina di ogni corso la sezione “Esami”. Gli studenti si iscrivono da lì, un appello per corso e sessione, fino a una settimana prima dell’esame.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Finestre di iscrizione per sessione d’esami, con l’opzione “Solo chi è iscritto al corso” (per ora spenta). In “La mia area” la sezione “I tuoi esami”.',
      },
    ],
    pr: [57],
  },
  {
    versione: '0.25.0',
    data: '2026-11-06',
    titolo: 'Iscrizioni ai corsi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Finestre di iscrizione: segreteria, vicedirezione e admin fissano apertura e chiusura per semestre. Il docente può prolungarle sul proprio corso.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Gli studenti si iscrivono dalla pagina del corso e annullano finché la finestra è aperta. Si iscrivono solo ai corsi del proprio livello.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Il docente vede gli iscritti nella scheda “Iscritti” del corso, sempre, anche dopo la chiusura.',
      },
      {
        tipo: 'nuovo',
        testo:
          '“La mia area” per gli studenti (/la-mia-area): corsi a cui sono iscritti e una guida breve. Nell’header del sito, dopo l’accesso, le iniziali e “La mia area”: un menu con le iscrizioni e la guida per gli studenti, “Pannello” per il personale ed “Esci”.',
      },
    ],
    pr: [56],
  },
  {
    versione: '0.24.0',
    data: '2026-11-06',
    titolo: 'Guida del pannello per ruolo',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Guida d’uso nel pannello (/admin/guida, dal punto di domanda in alto a destra): passi brevi per ogni sezione, solo quelle del proprio ruolo. Negli avvisi mostra anche le categorie che si possono usare.',
      },
      {
        tipo: 'nuovo',
        testo: 'Gli amministratori possono vedere la guida “come” ogni altro ruolo.',
      },
    ],
    pr: [55],
  },
  {
    versione: '0.23.0',
    data: '2026-11-06',
    titolo: 'Pannello su misura per ogni ruolo',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nel menu e in dashboard ognuno vede solo ciò che può modificare. Il docente trova il suo profilo, i suoi corsi, i suoi avvisi e i suoi file; gli uffici le pagine a loro affidate.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Per i docenti, in dashboard: “Il mio profilo” e “I miei corsi”. I file caricati ricordano chi li ha caricati.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Permessi allineati alla tabella dei ruoli: menu del sito solo agli admin; Scuole a vicedirezione e admin; Albertina Press a redazione e biblioteca; Albo online ad amministrativo e vicedirezione. Il changelog non compare ai docenti.',
      },
    ],
    pr: [54],
  },
  {
    versione: '0.22.0',
    data: '2026-11-06',
    titolo: 'Pagine delle scuole',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Ogni scuola ha la sua pagina (/scuole/nome-scuola): presentazione, schede Triennio e Biennio con indirizzi, regolamento e piani di studio, coordinatori, docenti, video e ultimi avvisi. Testi e piani importati dal sito attuale.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pagina “Offerta formativa” (/scuole) con le scuole divise per dipartimento e il percorso dal dipartimento alla tesi.',
      },
      {
        tipo: 'migliorato',
        testo:
          'In homepage le scuole sono 3 per riga, con un riquadro introduttivo, e portano alla pagina della scuola invece che ai corsi.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nel pannello, scheda Scuole: percorsi Triennio e Biennio (si può disattivare il biennio), video YouTube e coordinatori scelti tra i docenti.',
      },
    ],
    pr: [53],
  },
  {
    versione: '0.21.0',
    data: '2026-11-06',
    titolo: 'Accesso con Google',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Pulsante “Accedi con Google” per i soli account @albertina.academy. Con Google attivo il modulo con la password sparisce: resta solo come accesso di emergenza per gli amministratori.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Al primo accesso gli studenti ricevono il ruolo Studente e i docenti in elenco il ruolo Docente, collegato al loro profilo. Il resto del personale vede una pagina di attesa finché un amministratore non assegna il ruolo.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nella dashboard gli amministratori trovano il riquadro “Da abilitare” con chi è entrato con Google ma non ha ancora un ruolo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Messaggi chiari sulla pagina di accesso quando l’account non è dell’Accademia o la richiesta è scaduta.',
      },
    ],
    pr: [52],
  },
  {
    versione: '0.20.0',
    data: '2026-11-06',
    titolo: 'Design System',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nuova pagina /design-system, linkata nel footer: logo, logo in negativo e stemma, le icone delle dieci scuole (anche con sfondo) da scaricare una per una o tutte insieme in un file ZIP.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nella stessa pagina i colori con il loro uso e il contrasto del testo, la scala dei caratteri in Albert Sans e le regole per pulsanti e link. I valori sono gli stessi usati dal sito.',
      },
    ],
    pr: [51],
  },
  {
    versione: '0.19.0',
    data: '2026-11-06',
    titolo: 'Albertina Press e ruolo Biblioteca',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Il catalogo Albertina Press in /accademia/albertina-press: 99 volumi con copertina, filtri per collana e ricerca per titolo, autore o ISBN.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Ogni volume ha la sua scheda: dati bibliografici, descrizione e indice. Nel pannello si gestiscono in Contenuti › Albertina Press.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Sotto il catalogo, il testo sulla casa editrice con comitato scientifico e collane; i nomi portano ai profili dei docenti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nuovo ruolo Biblioteca: cura il catalogo Albertina Press, modifica le pagine Biblioteca e Albertina Press e pubblica gli avvisi della nuova categoria Biblioteca (orari, chiusure, acquisizioni).',
      },
      {
        tipo: 'migliorato',
        testo:
          'La bacheca del pannello mostra a ognuno solo le sezioni in cui può modificare qualcosa; c’è anche Albertina Press, con “Nuovo volume” tra le azioni rapide.',
      },
    ],
    pr: [50],
  },
  {
    versione: '0.18.0',
    data: '2026-11-05',
    titolo: 'Le scuole con icona e dipartimento',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In home ogni scuola ha la sua scheda: foto, icona ufficiale, dipartimento e il link ai corsi.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nel pannello, in Scuole, si sceglie il dipartimento e si può caricare una foto al posto di quella di repertorio. L’icona ufficiale si vede di lato e non si cambia.',
      },
    ],
    pr: [49],
  },
  {
    versione: '0.17.0',
    data: '2026-11-05',
    titolo: 'Immagini ottimizzate, Vedi sul sito e ritocchi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Le foto caricate diventano WebP e si riducono da sole a Full HD (1920 px sul lato lungo); i dati della fotocamera e la posizione GPS vengono tolti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Il testo alternativo delle immagini si scrive da solo al caricamento, dal nome del file; si può sempre correggere.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Nel pannello, pagine, avvisi, corsi, docenti, dottorandi, calendari e trasparenza hanno in alto a destra il pulsante “Vedi sul sito”.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nello slider della home i titoli lunghi stanno su tre righe al massimo, con un corpo più contenuto.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Gli avvisi in evidenza senza foto mostrano un’immagine di repertorio: quella della scuola, o una delle sedi.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I box “In questa sezione” delle pagine genitore hanno una breve descrizione, presa dal sommario della pagina.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nel pannello le icone del sito e dell’account sono più leggere e senza riquadro; la casetta del percorso è allineata al testo.',
      },
      {
        tipo: 'corretto',
        testo: 'Il menu laterale delle pagine non finisce più sotto l’intestazione.',
      },
      {
        tipo: 'corretto',
        testo: 'Nella pagina Docenti le linee delle lettere non sono più rosse.',
      },
    ],
    pr: [48],
  },
  {
    versione: '0.16.0',
    data: '2026-11-05',
    titolo: 'Dottorandi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Sezione Dottorandi nel pannello, come i docenti: foto, ciclo, curriculum, supervisor, progetto di ricerca e biografia.',
      },
      {
        tipo: 'nuovo',
        testo:
          'La pagina Dottorandi mostra i profili a schede, raggruppati per ciclo quando è indicato; ogni scheda porta al profilo completo.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Importati dal sito attuale i 13 profili, con progetto, abstract, supervisor e co-supervisor separati dal testo.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Ogni dottorando con un account aggiorna il proprio profilo; ciclo, nome e supervisor li gestisce la vicedirezione.',
      },
    ],
    pr: [46],
  },
  {
    versione: '0.15.0',
    data: '2026-11-05',
    titolo: 'Titoli senza maiuscolo e ritocchi al pannello',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'In tutte le sezioni non si possono più salvare titoli scritti tutti in maiuscolo; le sigle (AFAM, MUR, CFA…) restano maiuscole.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I titoli in maiuscolo importati dal sito attuale (avvisi, albo, trasparenza, corsi) sono stati riscritti in minuscolo.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Nel pannello il tema chiaro/scuro si sceglie dal proprio account; in alto c’è l’icona per aprire il sito e nel percorso una casetta per tornare alla bacheca.',
      },
      {
        tipo: 'corretto',
        testo: 'L’intestazione del sito si riduce in modo fluido durante lo scorrimento.',
      },
      { tipo: 'corretto', testo: 'Nel menu del pannello su mobile non compaiono più due X.' },
    ],
    pr: [45],
  },
  {
    versione: '0.14.0',
    data: '2026-11-05',
    titolo: 'Pagine istituzionali dal sito attuale',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Importate le pagine del sito attuale: Accademia, Didattica, Studente, Dottorati, Erasmus, Contatti, Open data, privacy e cookie.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Gli indirizzi restano quelli di albertina-academy.it; le pagine Erasmus stanno sotto /erasmus e i vecchi indirizzi rimandano lì.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I box “Scopri di più” verso le sottopagine sono diventati le schede automatiche delle sottopagine.',
      },
      { tipo: 'corretto', testo: 'Menu e footer puntano alle pagine vere.' },
    ],
    pr: [44],
  },
  {
    versione: '0.13.0',
    data: '2026-11-05',
    titolo: 'Albo online e Amministrazione trasparente',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Albo online e Amministrazione trasparente nel pannello, nel gruppo “Uffici”: ufficio amministrativo, segreteria e vicedirezione pubblicano atti e documenti da soli.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Importati dal sito attuale 413 atti dell’Albo con 1.100 documenti e le 94 sottosezioni della trasparenza con 571 documenti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Sul sito l’Albo si filtra per categoria e anno, si cerca per titolo e mostra in evidenza i bandi ancora aperti.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Ogni sottosezione della trasparenza mostra la data dell’ultimo aggiornamento, che cambia da sola a ogni modifica.',
      },
      {
        tipo: 'migliorato',
        testo: 'Le schede dei filtri degli avvisi hanno la sottolineatura scura invece che rossa.',
      },
    ],
    pr: [43],
  },
  {
    versione: '0.12.2',
    data: '2026-11-05',
    titolo: 'Link a Orari e calendari',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Nel menu Didattica e nel footer la voce “Orari e calendari” porta alla pagina /calendari.',
      },
      {
        tipo: 'migliorato',
        testo:
          'I vecchi indirizzi dell’orario lezioni e dei calendari rimandano alla nuova pagina.',
      },
    ],
    pr: [42],
  },
  {
    versione: '0.12.1',
    data: '2026-11-05',
    titolo: 'Menu della sezione senza rosso',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Nel menu a destra delle pagine la voce corrente è su pannello azzurro chiaro con filetto scuro, al posto del rosso.',
      },
    ],
    pr: [41],
  },
  {
    versione: '0.12.0',
    data: '2026-11-05',
    titolo: 'Presentazioni di scuole e corsi',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Importati dal PDF della segreteria i calendari delle presentazioni 2026/2027: scuole (11 righe) e corsi (201 righe).',
      },
      {
        tipo: 'nuovo',
        testo: 'Si filtrano per scuola o corso e si cercano per docente, aula o data.',
      },
    ],
    pr: [40],
  },
  {
    versione: '0.11.0',
    data: '2026-11-05',
    titolo: 'Orari e calendari a tabella',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Sezione “Orari e calendari”: orario delle lezioni, esami e presentazioni si compilano a tabella nel pannello, anche incollando da Excel.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Sul sito la tabella si filtra per livello, giorno e semestre, si legge a schede da telefono e si stampa con un clic.',
      },
      {
        tipo: 'nuovo',
        testo: 'Importato l’orario delle lezioni 2025/2026 dal PDF della segreteria (462 righe).',
      },
      {
        tipo: 'migliorato',
        testo:
          'Box delle sottopagine e dei contatti a pannello pieno, senza bordi, come nella Vetrina tesi.',
      },
    ],
    pr: [39],
  },
  {
    versione: '0.10.0',
    data: '2026-11-05',
    titolo: 'Pagine più curate',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Testata delle pagine con occhiello, titolo grande e sommario, come nella Vetrina tesi.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Contatti e menu della sezione nella colonna di destra; da telefono i contatti vanno subito sotto il titolo.',
      },
      { tipo: 'migliorato', testo: 'Sottopagine in schede con “Apri →”.' },
      {
        tipo: 'migliorato',
        testo: 'Scheda docente con ritratto nella testata, contatti in riga e corsi in tabella.',
      },
      { tipo: 'corretto', testo: 'Tolto dai docenti un profilo cancellato dal sito attuale.' },
    ],
    pr: [38],
  },
  {
    versione: '0.9.0',
    data: '2026-11-05',
    titolo: 'Pannello da telefono e accesso',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Da telefono il menu del pannello si apre come cassetto sopra la pagina, più stretto e con più spazio tra le voci.',
      },
      {
        tipo: 'migliorato',
        testo: 'Pulsanti dell’intestazione della stessa misura, comodi da toccare.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pagina di accesso allineata a sinistra, con “Torna al sito” e logo che porta alla home.',
      },
      {
        tipo: 'migliorato',
        testo: 'Card degli avvisi con “Leggi l’avviso →” e box delle sottopagine con “Apri →”.',
      },
      {
        tipo: 'corretto',
        testo: 'Nell’anteprima online si vedono di nuovo le immagini delle scuole.',
      },
    ],
    pr: [37],
  },
  {
    versione: '0.8.0',
    data: '2026-11-04',
    titolo: 'Immagini e pagina 404',
    voci: [
      { tipo: 'nuovo', testo: 'Foto dei docenti caricate dal sito attuale.' },
      {
        tipo: 'nuovo',
        testo:
          'In homepage la sezione “Le scuole”, con le immagini di repertorio scelte per ogni scuola.',
      },
      { tipo: 'nuovo', testo: 'Immagine di anteprima quando si condivide un link del sito.' },
      { tipo: 'nuovo', testo: 'Pagina 404 con ricerca e link alle pagine più utili.' },
    ],
    pr: [36],
  },
  {
    versione: '0.7.0',
    data: '2026-11-04',
    titolo: 'Contenuti veri e rifiniture',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Importati i 1.077 avvisi del sito attuale, con gli stessi indirizzi e gli allegati come link.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Profili docenti dal sito attuale: biografie, orari di ricevimento e link al curriculum.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Pagina docente ordinata anche quando manca la biografia: contatti in alto, corsi in righe.',
      },
      { tipo: 'migliorato', testo: 'Più aria tra le voci del menu del pannello.' },
      {
        tipo: 'migliorato',
        testo:
          'Icone del sito e della web app ricavate dallo stemma ufficiale; una sola ricerca nell’header.',
      },
    ],
    pr: [33, 34],
  },
  {
    versione: '0.6.0',
    data: '2026-11-04',
    titolo: 'Revisione design, ciclo 2',
    voci: [
      {
        tipo: 'migliorato',
        testo:
          'Pulsanti scuri al posto del rosso, etichette in maiuscoletto distinte dai pulsanti, filtri a schede.',
      },
      {
        tipo: 'migliorato',
        testo:
          'Barra superiore separata dall’header, che si compatta scorrendo; hero con controlli minimi.',
      },
      {
        tipo: 'nuovo',
        testo:
          'Pannello con icone nel menu, tema chiaro e scuro, uso comodo da telefono e come web app su iPhone.',
      },
    ],
    pr: [31, 32],
  },
  {
    versione: '0.5.0',
    data: '2026-10-29',
    titolo: 'Revisione design, ciclo 1',
    voci: [
      { tipo: 'nuovo', testo: 'Indirizzi web e email negli avvisi diventano link cliccabili.' },
      {
        tipo: 'migliorato',
        testo: 'Anteprime degli avvisi senza URL lunghi; date in italiano nel pannello.',
      },
      { tipo: 'corretto', testo: 'Aggiornate due librerie per chiudere avvisi di sicurezza.' },
    ],
    pr: [29, 30],
  },
  {
    versione: '0.4.0',
    data: '2026-10-23',
    titolo: 'Corsi, docenti e anteprima online',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Catalogo corsi con scheda del corso e profili pubblici dei docenti; caricati i 267 corsi e 102 docenti attuali.',
      },
      {
        tipo: 'migliorato',
        testo: 'Pannello rinnovato: bacheca con azioni rapide e stile Albertina.',
      },
      {
        tipo: 'migliorato',
        testo: 'Header con etichette sotto le icone e menu a fisarmonica su telefono.',
      },
      { tipo: 'nuovo', testo: 'Anteprima online protetta da password.' },
    ],
    pr: [13, 14, 15, 16, 17, 18],
  },
  {
    versione: '0.3.0',
    data: '2026-10-22',
    titolo: 'Header, footer e pagine',
    voci: [
      {
        tipo: 'nuovo',
        testo: 'Header con mega menu, slider degli avvisi in evidenza e box squadrati.',
      },
      { tipo: 'nuovo', testo: 'Footer istituzionale con contatti e loghi MUR e AFAM.' },
      {
        tipo: 'nuovo',
        testo: 'Pagine istituzionali composte a blocchi e menu del sito modificabile dal pannello.',
      },
    ],
    pr: [8, 9, 10, 11, 12],
  },
  {
    versione: '0.2.0',
    data: '2026-10-21',
    titolo: 'Avvisi',
    voci: [
      {
        tipo: 'nuovo',
        testo: 'Avvisi con categorie per ruolo: ognuno pubblica solo nelle proprie.',
      },
      {
        tipo: 'nuovo',
        testo: 'Pagina avvisi con filtri, pagina del singolo avviso e ultimi avvisi in homepage.',
      },
    ],
    pr: [7],
  },
  {
    versione: '0.1.0',
    data: '2026-10-20',
    titolo: 'Fondamenta',
    voci: [
      {
        tipo: 'nuovo',
        testo:
          'Nasce la piattaforma: Next.js, Payload CMS e PostgreSQL, con design system, test automatici e controlli di accessibilità.',
      },
    ],
    pr: [1, 6],
  },
]
