/**
 * Guide d'uso del pannello, una per sezione. Ognuno vede solo quelle delle sezioni che
 * può modificare (stessa tabella di src/access/pannello.ts); l'admin le vede tutte e può
 * vederle "come" un altro ruolo. Testi brevi, passi concreti, nomi dei pulsanti come
 * compaiono nel pannello.
 */
import { vedeSezione, type SezionePannello } from '@/access/pannello'
import { hasRole, isAdmin, type Role } from '@/access/roles'

export type Guida = {
  id: string
  titolo: string
  /** Sezione del pannello a cui si riferisce: la guida si vede solo a chi vede la sezione. */
  sezione?: SezionePannello
  /** In alternativa (o in più), i soli ruoli a cui serve. */
  ruoli?: Role[]
  intro: string
  /** I numeri dei passi sono gli stessi dei riquadri nelle schermate. */
  passi: string[]
  consigli?: string[]
  /**
   * Schermate del pannello con i riquadri numerati, in ordine. L'id rimanda a
   * scripts/guida/scene.mjs: immagini in public/guida/, riquadri in guida-schermate.json.
   */
  schermate?: { id: string; didascalia: string }[]
}

export const GUIDE: Guida[] = [
  {
    id: 'primi-passi',
    titolo: 'Primi passi',
    intro:
      'Il pannello è il retro del sito: qui si scrivono avvisi, pagine e programmi. Vedi solo le sezioni che puoi modificare.',
    passi: [
      'Entra da “Accedi” in alto a destra sul sito con “Accedi con Google” e il tuo account @albertina.academy. Non serve una password diversa.',
      'Il menu a sinistra elenca le sezioni del tuo ruolo. Da telefono si apre con il pulsante ☰ in alto a sinistra.',
      'La pagina iniziale ha le azioni rapide e una scheda per sezione, con “Apri →” e “+ Nuovo…”.',
      'In fondo al menu trovi “Guida” (questa pagina) ed “Esci”.',
      'In alto a destra il globo apre il sito in una nuova scheda; l’icona del profilo cambia nome, lingua e tema (chiaro o scuro).',
    ],
    consigli: [
      'Se una sezione che ti serve non compare, chiedi all’amministratore: dipende dal tuo ruolo.',
    ],
    schermate: [
      { id: 'primi-passi', didascalia: 'La pagina iniziale del pannello con il menu aperto.' },
    ],
  },
  {
    id: 'bozze',
    titolo: 'Bozze, pubblicazione e versioni',
    ruoli: [
      'admin',
      'vicedirezione',
      'redazione',
      'segreteria',
      'amministrativo',
      'erasmus',
      'biblioteca',
      'pinacoteca',
      'consulta',
      'docente',
    ],
    intro: 'Avvisi, pagine, corsi, calendari e atti hanno una bozza e una versione pubblicata.',
    passi: [
      '“Salva bozza” conserva il lavoro senza mostrarlo sul sito.',
      '“Pubblica modifiche” lo rende visibile subito a tutti.',
      'Nella scheda “Versioni” trovi le versioni precedenti e puoi ripristinarne una.',
      'Nelle pagine, il pulsante “Anteprima” mostra come apparirà la pagina prima di pubblicarla.',
    ],
    schermate: [
      {
        id: 'bozze',
        didascalia: 'Un avviso aperto: i pulsanti in alto valgono per tutte le sezioni.',
      },
    ],
  },
  {
    id: 'avvisi',
    titolo: 'Avvisi',
    sezione: 'avvisi',
    intro:
      'Gli avvisi compaiono in /avvisi, nella homepage e nelle pagine delle scuole scelte. Puoi usare solo le categorie del tuo ruolo.',
    passi: [
      'Dalla dashboard scegli “Nuovo avviso”.',
      'Scrivi un titolo breve e un sommario di una o due righe: è quello che si legge negli elenchi.',
      'Scegli una o più categorie e, se riguarda solo alcune scuole, le scuole.',
      'Scrivi il testo; aggiungi un’immagine e gli allegati (PDF) se servono.',
      'Controlla la data di pubblicazione e premi “Pubblica modifiche”.',
    ],
    consigli: [
      'Il titolo va scritto normalmente, non tutto in maiuscolo.',
      'Ognuno modifica solo i propri avvisi: il docente quelli che ha scritto, gli uffici quelli del proprio ufficio. Quelli degli altri li modifica solo un amministratore.',
      'La firma sotto il titolo è automatica: per i docenti il loro nome, per tutti gli altri il nome dell’ufficio o della Consulta. Un amministratore può attribuire l’avviso a un’altra persona dal campo “Autore”: la firma la segue.',
      'La Consulta degli Studenti vede e modifica solo i propri avvisi e la pagina “Consulta studentesca”.',
      'Coordinatori di scuola: con la categoria “Ammissioni” l’avviso compare nella pagina Ammissioni, sotto la vostra scuola (si imposta da sola), e in /avvisi, ma non in homepage. Con “Visibile fino al” sparisce dalla pagina Ammissioni dopo quel giorno.',
    ],
    schermate: [{ id: 'avvisi', didascalia: 'Il modulo di un nuovo avviso.' }],
  },
  {
    id: 'file',
    titolo: 'File e immagini',
    sezione: 'media',
    intro: 'Qui stanno le foto e i PDF usati in avvisi, pagine e profili.',
    passi: [
      'Scegli “Carica un file” e trascina il file: sono ammessi JPG, PNG, WebP, SVG e PDF.',
      'Scrivi il testo alternativo: descrive l’immagine a chi non la vede. Se lo lasci vuoto lo ricaviamo dal nome del file.',
      'Le foto vengono ridotte e convertite da sole per caricarsi in fretta: puoi caricare l’originale.',
    ],
    consigli: ['I docenti vedono solo i file che hanno caricato loro.'],
    schermate: [{ id: 'file', didascalia: 'Il caricamento di un file.' }],
  },
  {
    id: 'profilo',
    titolo: 'Il tuo profilo da docente',
    ruoli: ['docente'],
    intro:
      'Il profilo compare in /docenti e nelle schede dei tuoi corsi. Al primo accesso con Google viene collegato al tuo account.',
    passi: [
      'Dalla dashboard scegli “Il mio profilo”.',
      'Aggiungi una foto (quadrata o verticale), l’orario di ricevimento e una breve biografia.',
      'Se vuoi, carica il curriculum in PDF.',
      'Premi “Salva”.',
    ],
    consigli: ['Nome, scuole e ruolo li aggiorna la vicedirezione: scrivile se c’è un errore.'],
    schermate: [{ id: 'profilo', didascalia: 'Il profilo di un docente.' }],
  },
  {
    id: 'corsi-docente',
    titolo: 'I tuoi corsi',
    ruoli: ['docente'],
    intro:
      'Ogni corso ha un programma che aggiorni tu. Titolo, docenti, crediti e piano di studio li gestisce la vicedirezione.',
    passi: [
      'Dalla dashboard scegli “I miei corsi” e apri il corso.',
      'Nella scheda “Programma” scrivi obiettivi e contenuti, bibliografia e altre informazioni; indica se sono previsti esoneri o revisioni.',
      'Nella scheda “Orari” aggiungi giorno, ora e aula delle lezioni per ogni periodo.',
      'Premi “Pubblica modifiche”: la scheda del corso sul sito si aggiorna subito.',
    ],
    consigli: [
      'Se un corso che insegni non compare, o compare un corso non tuo, scrivi alla vicedirezione.',
    ],
    schermate: [
      { id: 'corsi-docente', didascalia: 'Un corso aperto dal docente, scheda “Programma”.' },
    ],
  },
  {
    id: 'iscritti',
    titolo: 'Gli iscritti ai tuoi corsi',
    ruoli: ['docente'],
    intro:
      'Gli studenti si iscrivono dalla pagina del corso sul sito, nella finestra aperta dalla segreteria. L’elenco lo vedi sempre, anche dopo la chiusura.',
    passi: [
      'Apri il corso da “I miei corsi” e vai nella scheda “Iscritti”: trovi nome, matricola, livello ed email di ogni studente.',
      'Per tenere aperte le iscrizioni più a lungo, compila “Prolunga le iscrizioni fino al” e premi “Pubblica modifiche”.',
      'Per l’elenco in Excel premi “Scarica l’elenco” sopra gli iscritti.',
      'In “Iscrizioni ai corsi” trovi gli iscritti di tutti i tuoi corsi in un solo elenco.',
    ],
    consigli: [
      'La proroga può solo allungare la chiusura, non anticiparla.',
      'Per togliere o aggiungere uno studente a iscrizioni chiuse scrivi alla segreteria.',
    ],
    schermate: [{ id: 'iscritti', didascalia: 'La scheda “Iscritti” di un corso.' }],
  },
  {
    id: 'esami-docente',
    titolo: 'I tuoi appelli d’esame',
    ruoli: ['docente'],
    intro:
      'Gli appelli li inserisce la segreteria; tu vedi gli iscritti e puoi aggiungere turni ai tuoi corsi.',
    passi: [
      'In “Appelli d’esame” trovi gli appelli dei tuoi corsi: aprine uno e scorri fino a “Studenti iscritti”.',
      'Per un turno in più premi “Nuovo appello”, scegli il corso e indica sessione, data, ora, aula e commissione.',
      'Per tenere aperte le iscrizioni più a lungo compila “Prolunga le iscrizioni fino al”: chiudono comunque una settimana prima dell’esame.',
      'Per il verbale in Excel premi “Scarica l’elenco” sopra gli iscritti dell’appello.',
      'In “Iscrizioni agli esami” trovi tutti i tuoi iscritti in un solo elenco.',
    ],
    consigli: [
      'Data, aula e commissione degli appelli inseriti dalla segreteria li cambia la segreteria: scrivile se serve.',
    ],
    schermate: [
      {
        id: 'esami-docente',
        didascalia: 'Un appello aperto dal docente: iscritti, proroga e file Excel.',
      },
    ],
  },
  {
    id: 'corsi-docenti',
    titolo: 'Corsi e docenti',
    ruoli: ['admin', 'vicedirezione'],
    intro:
      'Un corso è una materia con il suo docente (o la co-docenza) per un anno accademico: stessa materia con docenti diversi = corsi diversi.',
    passi: [
      'In “Corsi” crea il corso con titolo, livello, anno accademico, crediti e settore.',
      'Assegna uno o più docenti: da quel momento il docente può aggiornarne programma e orari.',
      'In “Docenti” tieni aggiornati nome, scuole, ruolo e “In servizio”. Chi non è più in servizio sparisce dal sito ma resta nello storico.',
      'L’account del docente si collega da solo al primo accesso con Google, se l’email è la stessa del profilo.',
    ],
    schermate: [{ id: 'corsi-docenti', didascalia: 'Un corso aperto dalla vicedirezione.' }],
  },
  {
    id: 'pagine',
    titolo: 'Pagine',
    sezione: 'pagine',
    intro:
      'Le pagine istituzionali (Didattica, Ammissioni, Erasmus…) sono fatte a blocchi: testo, immagini, elenchi di link e documenti.',
    passi: [
      'Apri la pagina dall’elenco o creane una nuova (solo redazione, vicedirezione e admin).',
      'Aggiungi, sposta o elimina i blocchi; ogni blocco ha un titolo che lo riassume quando è chiuso.',
      'La “Pagina genitore” decide l’indirizzo: per esempio Iscrizioni sotto Didattica diventa /didattica/iscrizioni.',
      'Premi “Pubblica modifiche”.',
    ],
    consigli: [
      'Gli uffici vedono solo le pagine a loro affidate: la redazione le affida dal campo “Uffici che possono modificarla”.',
      'Eliminare una pagina rompe link e menu: lo fa solo l’amministratore.',
    ],
    schermate: [{ id: 'pagine', didascalia: 'Una pagina istituzionale con i suoi blocchi.' }],
  },
  {
    id: 'calendari',
    titolo: 'Calendari',
    sezione: 'calendari',
    intro:
      'Orario delle lezioni, esami e presentazioni si compilano come una tabella; il sito li mostra in /calendari con i filtri e la stampa.',
    passi: [
      'Apri il calendario dell’anno accademico o creane uno scegliendo il tipo.',
      'Aggiungi le righe della tabella: ogni riga è una lezione, un appello o una presentazione.',
      'Scrivi avvertenze e sedi; se esiste, allega anche il PDF ufficiale.',
      'Premi “Pubblica modifiche”.',
    ],
    schermate: [
      { id: 'calendari', didascalia: 'Un calendario aperto: la tabella si compila riga per riga.' },
    ],
  },
  {
    id: 'finestre',
    titolo: 'Finestre di iscrizione',
    sezione: 'finestre-iscrizione',
    intro:
      'Decidono quando gli studenti possono iscriversi ai corsi di un semestre e agli esami di una sessione. Dopo la chiusura non ci si iscrive né si annulla più.',
    passi: [
      'Dalla dashboard scegli “Nuova finestra di iscrizione”.',
      'Scegli tipo, anno accademico e periodo: semestre per i corsi (gli annuali seguono il primo), sessione per gli esami.',
      'Indica giorno e ora di apertura e di chiusura e premi “Salva”: la pagina di ogni corso mostra subito le date.',
      'In “Iscrizioni ai corsi” vedi tutti gli iscritti; puoi aggiungere a mano uno studente anche a finestra chiusa.',
      'Nella colonna laterale di una finestra già salvata scarichi in CSV tutte le iscrizioni di quell’anno accademico.',
      'A inizio anno accademico, nella finestra dell’anno precedente: prima scarica il file, poi “Elimina le iscrizioni” per alleggerire il database.',
    ],
    consigli: ['Ogni docente può prolungare la chiusura solo sul proprio corso.'],
    schermate: [{ id: 'finestre', didascalia: 'Una nuova finestra di iscrizione.' }],
  },
  {
    id: 'profili-studio',
    titolo: 'Profili di studio e piano',
    sezione: 'profili-studio',
    intro:
      'Ogni studente indica una volta sola, al primo accesso da “La mia area”, scuola, indirizzo e anno di immatricolazione: dopo la conferma la scelta è definitiva. Da qui il sito calcola il suo piano di studi: i corsi del suo anno e di quelli precedenti, un docente per insegnamento, un esame a scelta fuori piano.',
    passi: [
      'In “Profili di studio” cerca lo studente per email o matricola.',
      'Se ha sbagliato scuola, indirizzo o anno correggilo tu: lo studente da solo non può più cambiarlo.',
      'In “Corsi autorizzati fuori piano” aggiungi i corsi concessi dalla vicedirezione, ad esempio un altro docente per incompatibilità di orario (Manifesto, Art. 20).',
      '“Esame a scelta” si compila da solo alla prima iscrizione fuori piano e si libera se lo studente la annulla: cambialo solo su richiesta.',
      'Puoi anche creare tu il profilo prima del primo accesso, con la spunta “Compilato dalla segreteria”: lo studente lo trova già pronto.',
    ],
    consigli: [
      'L’admin decide in “Regole delle iscrizioni” se il piano dà solo un avviso o blocca le iscrizioni fuori piano.',
    ],
    schermate: [
      { id: 'profili-studio', didascalia: 'Il profilo di studio di uno studente di prova.' },
    ],
  },
  {
    id: 'appelli',
    titolo: 'Appelli d’esame',
    ruoli: ['admin', 'vicedirezione', 'segreteria'],
    intro:
      'Ogni appello è una riga del calendario esami: il sito li mostra in /esami e nella pagina del corso, con l’iscrizione.',
    passi: [
      'Prima apri la finestra della sessione in “Finestre di iscrizione” (tipo “Iscrizioni agli esami”).',
      'In “Appelli d’esame” premi “Nuovo appello”: corso, anno accademico, sessione, data, ora, aula e commissione.',
      'Se Laurea e Laurea Magistrale hanno date diverse, crea un appello per livello scegliendo “Livello”.',
      'Gli iscritti sono in fondo a ogni appello e, tutti insieme, in “Iscrizioni agli esami”.',
    ],
    consigli: [
      'Il docente può aggiungere turni ai propri corsi e prolungare le iscrizioni ai propri appelli.',
      '“Solo chi è iscritto al corso” nella finestra blocca l’iscrizione a chi non segue il corso: per ora lascialo spento.',
    ],
    schermate: [{ id: 'appelli', didascalia: 'Un nuovo appello d’esame.' }],
  },
  {
    id: 'sportello',
    titolo: 'Appuntamenti allo sportello',
    sezione: 'prenotazioni-segreteria',
    intro:
      'Chi viene in segreteria a ritirare un documento prenota un turno dal sito (Studente › Segreteria didattica › Prenota). Qui vedi gli appuntamenti e segni chi è passato.',
    passi: [
      'Apri “Appuntamenti”: trovi gli appuntamenti di oggi in ordine di orario, con documento, matricola e telefono.',
      'Scegli “Giorno”, “Settimana” o “Mese”. Le frecce portano al periodo prima o dopo, “Vai al giorno” a una data precisa. Nel mese ogni giorno mostra appuntamenti e posti (es. 23/24): toccalo per aprire l’elenco.',
      'Quando la persona passa premi “Ritirato”, se non viene “Non presentato”. Uno stato segnato per sbaglio si toglie con “Annulla la segnatura”.',
      '“Annulla…” disdice l’appuntamento: puoi scrivere il motivo, la persona riceve un’email.',
      '“Stampa” stampa l’elenco senza menu né pulsanti. “Cerca una persona” trova gli appuntamenti per cognome, email o matricola.',
    ],
    consigli: [
      'Per chi telefona o si presenta senza prenotazione usa “Nuovo appuntamento”.',
      'Da telefono gli appuntamenti compaiono come schede, uno sotto l’altro.',
    ],
    schermate: [{ id: 'sportello', didascalia: 'Gli appuntamenti di un giorno.' }],
  },
  {
    id: 'sportello-orari',
    titolo: 'Orari, chiusure e documenti dello sportello',
    sezione: 'sportello-segreteria',
    intro:
      'Da qui il sito calcola i turni prenotabili. Le modifiche valgono subito; le prenotazioni già fatte restano, tranne quelle che cadono in una chiusura.',
    passi: [
      'Da “Appuntamenti” premi “Orari e chiusure”, oppure apri “Orari e documenti dello sportello” dal menu.',
      'Scheda “Orari”: durata di un turno, persone per turno, preavviso minimo (2 = si prenota al più tardi due giorni prima) e fino a quanti giorni avanti si prenota. Sotto, l’orario settimanale e le aperture in più.',
      'Scheda “Chiusure”: aggiungi un giorno, un periodo (“Fino al”) o solo alcune ore (“Dalle ore” e “Alle ore”), con il motivo. Al salvataggio le prenotazioni in quei turni vengono annullate e le persone ricevono un’email con il motivo.',
      'Scheda “Documenti”: cosa si può prenotare. Per toglierne uno togli la spunta “Prenotabile” invece di eliminarlo.',
      'Premi “Salva”.',
    ],
    consigli: [
      'Festività nazionali, Pasquetta e San Giovanni (24 giugno) sono già escluse: non serve aggiungerle.',
      'Per sospendere le prenotazioni senza toccare gli orari togli la spunta “Prenotazioni aperte sul sito”.',
    ],
    schermate: [
      { id: 'sportello-orari', didascalia: 'La scheda “Orari” dello sportello.' },
      {
        id: 'sportello-orari-2',
        didascalia: 'La scheda “Chiusure”: ogni riga riporta giorno, ore e motivo.',
      },
    ],
  },
  {
    id: 'albo',
    titolo: 'Albo online',
    sezione: 'albo',
    intro: 'Bandi, procedure e comunicazioni con valore ufficiale, in /albo.',
    passi: [
      'Crea un atto con titolo, sezione, categoria e date di pubblicazione e scadenza.',
      'Aggiungi i documenti (file o link).',
      'Quando arrivano nomina, verbali o graduatoria, aggiungili allo stesso atto: non crearne uno nuovo.',
      'Premi “Pubblica modifiche”.',
    ],
    schermate: [{ id: 'albo', didascalia: 'Un nuovo atto dell’Albo.' }],
  },
  {
    id: 'trasparenza',
    titolo: 'Amministrazione trasparente',
    sezione: 'trasparenza',
    intro: 'Le sottosezioni previste dalla legge, in /amministrazione-trasparente.',
    passi: [
      'Apri la sottosezione da aggiornare.',
      'Aggiorna il testo o i documenti.',
      'Premi “Pubblica modifiche”: la data di aggiornamento mostrata sul sito cambia da sola.',
    ],
    schermate: [
      { id: 'trasparenza', didascalia: 'Una sottosezione dell’Amministrazione trasparente.' },
    ],
  },
  {
    id: 'domande',
    titolo: 'Domande frequenti',
    sezione: 'domande',
    intro:
      'Le domande e risposte di /domande-frequenti. La ricerca del sito le usa per rispondere a chi scrive una domanda per esteso.',
    passi: [
      'Premi “Crea nuovo” e scrivi la domanda come la farebbe uno studente.',
      'Scrivi una risposta breve, con il link alla pagina completa.',
      'In “Altri modi di chiederlo” aggiungi le parole che userebbe chi non conosce i termini giusti (es. “retta, bollettino”): non si vedono sul sito, ma la ricerca le usa.',
      'Scegli l’argomento e la posizione, poi premi “Pubblica modifiche”.',
    ],
    consigli: [
      'All’inizio dell’anno accademico ricontrolla le risposte con date e importi.',
      'Se una domanda arriva spesso per email, aggiungila qui.',
    ],
    schermate: [{ id: 'domande', didascalia: 'Una nuova domanda frequente.' }],
  },
  {
    id: 'press',
    titolo: 'Albertina Press',
    sezione: 'pubblicazioni',
    intro: 'Il catalogo della casa editrice, in /accademia/albertina-press.',
    passi: [
      'Crea un volume con titolo, autori, copertina e descrizione.',
      'Compila collana, anno, pagine, ISBN e prezzo; l’indice è facoltativo.',
      'Premi “Salva”.',
    ],
    consigli: ['Eliminare un volume dal catalogo spetta solo all’amministratore.'],
    schermate: [{ id: 'press', didascalia: 'Un nuovo volume del catalogo.' }],
  },
  {
    id: 'pinacoteca',
    titolo: 'Pinacoteca: da dove si comincia',
    ruoli: ['admin', 'redazione', 'pinacoteca'],
    intro:
      'Il sito della Pinacoteca si aggiorna dallo stesso pannello dell’Accademia. Con il ruolo Pinacoteca vedi solo ciò che riguarda il museo: non puoi modificare per sbaglio il sito dell’Accademia.',
    passi: [
      '“Mostre ed eventi”: il programma, i laboratori e gli approfondimenti.',
      '“Opere”: le schede della collezione, una per autore.',
      '“Orari e prezzi”: apertura, biglietti, riduzioni e contatti.',
      '“File e immagini”: le riproduzioni e le foto del museo, comprese quelle dei colleghi.',
    ],
    consigli: [
      'Ogni modifica pubblicata si vede subito sul sito: ricarica la pagina per controllarla.',
      'Cartoni Gaudenziani, storia e organizzazione non si modificano dal pannello: per correggerli scrivi all’amministratore.',
      'Se sbagli, apri la scheda “Versioni” di un’opera o di una mostra e ripristina quella di prima.',
    ],
    schermate: [
      { id: 'pinacoteca', didascalia: 'La pagina iniziale di chi ha il ruolo Pinacoteca.' },
    ],
  },
  {
    id: 'mostre',
    titolo: 'Pinacoteca: mostre, eventi e approfondimenti',
    sezione: 'mostre',
    intro: 'Il programma del sito della Pinacoteca, in home e nella pagina Mostre ed eventi.',
    passi: [
      'Premi “Crea nuovo” e scegli il tipo: mostra, evento o approfondimento.',
      'Scrivi titolo e sommario: il sommario compare negli elenchi e su Google.',
      'Aggiungi una foto, se avete i diritti per pubblicarla, e il testo.',
      'Indica le date: “In arrivo”, “In corso” e “Conclusa” compaiono da sole nel giorno giusto.',
      'Premi “Pubblica modifiche”.',
    ],
    consigli: [
      'Se una mostra è prorogata basta cambiare “Ultimo giorno”.',
      'Non eliminare le mostre finite: restano nell’archivio del sito come concluse.',
    ],
    schermate: [{ id: 'mostre', didascalia: 'Una nuova mostra.' }],
  },
  {
    id: 'opere',
    titolo: 'Pinacoteca: opere',
    sezione: 'opere',
    intro: 'Le schede della collezione: una per autore, con uno o più dipinti.',
    passi: [
      'Apri la scheda dell’autore, oppure premi “Crea nuovo”.',
      'Per ogni dipinto scrivi titolo, tecnica e misure e carica la riproduzione intera, non ritagliata.',
      'Scrivi il testo e la provenienza.',
      'Con “Mostra in home” la scheda compare tra i capolavori: se ne vedono al massimo quattro. “Posizione” decide l’ordine, i numeri più bassi vengono prima.',
      'Premi “Pubblica modifiche”.',
    ],
    consigli: [
      'Per gli autori morti da meno di 70 anni servono i diritti: senza immagine la scheda resta con il solo testo.',
    ],
    schermate: [{ id: 'opere', didascalia: 'La scheda di un autore.' }],
  },
  {
    id: 'pinacoteca-immagini',
    titolo: 'Pinacoteca: immagini',
    ruoli: ['admin', 'redazione', 'pinacoteca'],
    intro: 'Riproduzioni e foto si caricano dalle schede o da “File e immagini”.',
    passi: [
      'Scegli un file grande e nitido: almeno 1.800 pixel sul lato lungo, massimo 20 MB. Il sito prepara da solo le versioni più leggere.',
      'Scrivi il “Testo alternativo”: che cosa si vede, in una frase. Lo leggono i lettori di schermo.',
      'Premi “Salva”.',
    ],
    consigli: [
      'Per cambiare la foto di un dipinto apri la sua scheda in “Opere”, togli quella vecchia con la × e carica la nuova.',
      'Prima di eliminare un file controlla che nessuna scheda lo usi: l’immagine sparirebbe dal sito.',
      'Carica solo immagini di cui l’Accademia ha i diritti.',
    ],
    schermate: [{ id: 'pinacoteca-immagini', didascalia: 'La scheda di una riproduzione.' }],
  },
  {
    id: 'orari-pinacoteca',
    titolo: 'Pinacoteca: orari e prezzi',
    sezione: 'orari-pinacoteca',
    intro: 'Orari, biglietti, riduzioni e contatti: si scrivono qui una volta sola.',
    passi: [
      'Apri la scheda da cambiare: Orari, Biglietti, Gruppi e scuole o Contatti.',
      'Correggi i valori: un campo lasciato vuoto torna al valore predefinito.',
      'Premi “Salva”: cambiano subito home, visita, scuole e fondo pagina.',
    ],
    schermate: [{ id: 'orari-pinacoteca', didascalia: 'I prezzi dei biglietti e le riduzioni.' }],
  },
  {
    id: 'tesi',
    titolo: 'Archivio tesi',
    sezione: 'tesi',
    intro:
      'Le tesi discusse in Accademia, in /studente/tesi/archivio. Per ora le vedono e le curano solo i supervisori dell’archivio (spunta “Supervisore dell’archivio tesi” nella scheda dell’utente): non sono pubbliche, nemmeno i PDF.',
    passi: [
      'Premi “Crea nuovo” e carica il PDF della tesi (massimo 50 MB; se pesa di più, salvalo con una qualità più bassa).',
      'Scrivi titolo, studente, scuola, livello e anno accademico (es. 2025/2026); relatore, sessione, abstract e parole chiave aiutano a trovarla.',
      'Premi “Salva”: la tesi compare subito nell’archivio.',
    ],
    consigli: [
      'Gli studenti consegnano da soli la tesi da La mia area (una volta sola): arriva con Verifica “Da verificare”. Controlla dati e PDF, correggi se serve e scegli “Verificata”. I PDF consegnati sono nella cartella Tesi consegnate su Drive.',
      'Se uno studente ha sbagliato la consegna, spunta “Consenti un nuovo caricamento” nella sua tesi: potrà ricaricarla una volta e il PDF vecchio finisce nel cestino di Drive.',
      'Togli la spunta “Visibile nell’archivio” per tenerla solo nel pannello.',
      'Le tesi consegnate col modulo del sito attuale si importano tutte insieme da Integrazioni (amministratore): il PDF resta nella cartella Tesi su Drive.',
      'Per aprire l’archivio a tutti gli account l’amministratore cambia “Consultazione” in Didattica → Consultazione archivio tesi: la voce compare da sola nel menu del sito.',
      'Eliminando una tesi importata, il PDF resta comunque nella cartella Tesi su Drive.',
    ],
    schermate: [{ id: 'tesi', didascalia: 'Il modulo di una nuova tesi.' }],
  },
  {
    id: 'scuole',
    titolo: 'Scuole',
    sezione: 'scuole',
    intro: 'Le dieci scuole con la loro pagina in /scuole.',
    passi: [
      'Nella scheda “Scuola” cambi presentazione, foto e video (solo link YouTube).',
      'Nelle schede “Laurea” e “Laurea Magistrale” aggiorni sezioni e piani di studio; togli la spunta alla Laurea Magistrale se la scuola non la prevede.',
      'In “Persone” scegli i coordinatori tra i docenti. L’elenco dei docenti della scuola viene dai loro profili.',
    ],
    schermate: [{ id: 'scuole', didascalia: 'Una scuola aperta, con le sue schede.' }],
  },
  {
    id: 'profilo-dottorando',
    titolo: 'Il tuo profilo da dottorando',
    ruoli: ['dottorando'],
    intro:
      'Il profilo compare in /dottorati/albertina/dottorandi. È l’unica sezione che ti serve nel pannello.',
    passi: [
      'Dalla dashboard scegli “Il mio profilo”.',
      'Aggiorna foto (quadrata o verticale), titolo e abstract del progetto di ricerca, biografia.',
      'Premi “Salva”: la pagina sul sito si aggiorna subito.',
    ],
    consigli: [
      'Nome, ciclo, curriculum e supervisor li aggiorna la vicedirezione: scrivile se c’è un errore.',
    ],
    schermate: [
      {
        id: 'profilo-dottorando',
        didascalia: 'Il profilo di un dottorando: i campi grigi li gestisce la vicedirezione.',
      },
    ],
  },
  {
    id: 'dottorandi',
    titolo: 'Dottorandi',
    ruoli: ['admin', 'vicedirezione'],
    intro: 'I profili dei dottorandi, in /dottorati/albertina/dottorandi.',
    passi: [
      'Crea o aggiorna il profilo con ciclo, curriculum, supervisor e progetto di ricerca.',
      'Scrivi l’email @albertina.academy: quando l’amministratore assegna il ruolo Dottorando, l’account con la stessa email si collega da solo.',
      'Togli “In corso” quando il dottorato è concluso: il profilo esce dall’elenco.',
    ],
    consigli: ['Con l’account collegato ognuno aggiorna da solo foto, progetto e biografia.'],
    schermate: [{ id: 'dottorandi', didascalia: 'Un profilo aperto dalla vicedirezione.' }],
  },
  {
    id: 'utenti',
    titolo: 'Utenti e ruoli',
    sezione: 'users',
    intro:
      'Gli studenti (12345t@, 12345b@) ricevono il ruolo da soli; i docenti pure, se l’email coincide con un profilo. Il resto del personale attende che tu assegni un ruolo.',
    passi: [
      'In dashboard, il riquadro “Da abilitare” elenca chi è entrato con Google ma non ha un ruolo.',
      'Apri l’account, scegli il ruolo (uno o più) e salva: la persona riceve un’email che le dice che è abilitata.',
      'Per togliere l’accesso al pannello basta togliere i ruoli.',
    ],
    consigli: ['Assegna il ruolo minimo che serve: ognuno vede solo le sezioni del suo ruolo.'],
    schermate: [
      { id: 'utenti', didascalia: 'Il riquadro “Da abilitare” nella pagina iniziale.' },
      { id: 'utenti-2', didascalia: 'L’account di una persona: il ruolo si sceglie in “Ruoli”.' },
    ],
  },
  {
    id: 'home',
    titolo: 'Home del sito',
    sezione: 'home',
    intro: 'Testi, collegamenti rapidi e foto della homepage.',
    passi: [
      'Apri “Home” dalle impostazioni.',
      'Scegli la scheda: “Slider”, “Accessi rapidi”, “Presentazione”, “Scuole”, “Avviso” o “Visita virtuale”.',
      'Cambia testi, collegamenti o foto; un campo lasciato vuoto torna al testo predefinito.',
      'Premi “Salva”: la home si aggiorna subito.',
    ],
    consigli: [
      'Lo slider mostra gli avvisi in evidenza: per metterne uno in cima apri l’avviso e aggiungi la categoria “In evidenza”.',
    ],
    schermate: [{ id: 'home', didascalia: 'La home del sito, scheda “Accessi rapidi”.' }],
  },
  {
    id: 'menu',
    titolo: 'Menu del sito',
    sezione: 'navigazione',
    intro: 'Mega menu, barra in alto e link del footer.',
    passi: [
      'Apri “Menu del sito” dalle impostazioni.',
      'Scegli la parte da cambiare: “Mega menu”, “Barra in alto” o “Footer”.',
      'Aggiungi o sposta le voci; per le pagine interne l’indirizzo inizia con “/”.',
      'Premi “Salva”: il sito si aggiorna subito.',
    ],
    schermate: [{ id: 'menu', didascalia: 'Il menu del sito, scheda “Mega menu”.' }],
  },
  {
    id: 'regole-iscrizioni',
    titolo: 'Regole delle iscrizioni',
    sezione: 'regole-iscrizioni',
    intro:
      'Che cosa succede quando uno studente sceglie un corso o un esame fuori dal suo piano di studi.',
    passi: [
      'Apri “Regole delle iscrizioni” e scegli una delle tre voci.',
      '“Avviso”: i corsi fuori piano sono segnalati, ma ci si può iscrivere. “Blocco”: solo i corsi del piano, un esame a scelta e quelli autorizzati. “Spento”: nessun controllo.',
      'Premi “Salva”: vale subito per tutti.',
    ],
    consigli: [
      'Prima di passare a “Blocco” controlla che ogni insegnamento abbia il suo docente: i corsi senza docente assegnato potrebbero restare fuori dal piano.',
    ],
    schermate: [{ id: 'regole-iscrizioni', didascalia: 'Le tre regole tra cui scegliere.' }],
  },
  {
    id: 'account-studenti',
    titolo: 'Account degli studenti',
    sezione: 'account-studenti',
    intro:
      'Quanto durano gli account degli studenti e quali si possono cancellare dopo la tesi. I due interruttori partono spenti e agli studenti non arriva nessuna email.',
    passi: [
      '“Chiudi l’accesso alla scadenza”: lo studente non entra più dal 1° aprile dopo i suoi 4 anni accademici (triennio) o 3 (biennio). Non si cancella niente.',
      '“Permetti di cancellare gli account dopo la tesi”: si può da 3 mesi dopo la consegna, se la tesi è verificata.',
      'Premi “Salva”.',
      'Negli elenchi sotto trovi gli account da cancellare e quelli scaduti. Per cancellare scegli gli account, premi “Cancella i selezionati” e conferma.',
    ],
    consigli: [
      'La cancellazione non si annulla: spariscono anche il profilo di studio e le iscrizioni. La tesi resta nell’archivio.',
      'Per dare più tempo a uno studente apri la sua scheda in “Utenti” e scrivi una data in “Accesso fino al”.',
    ],
    schermate: [
      {
        id: 'account-studenti',
        didascalia: 'I due interruttori e, sotto, gli elenchi degli account.',
      },
    ],
  },
  {
    id: 'segnalazioni',
    titolo: 'Segnalazioni',
    sezione: 'segnalazioni',
    intro:
      'I problemi che i visitatori scrivono da “Segnala un problema”. A ogni segnalazione arriva anche un’email.',
    passi: [
      'Apri “Segnalazioni”: le più recenti sono in cima, quelle nuove hanno lo stato “Da guardare”.',
      'Apri la segnalazione e leggi che cosa non va, in quale pagina e, se c’è, lo screenshot. “Vedi sul sito” apre la pagina.',
      'Cambia lo “Stato”: “In lavorazione” mentre te ne occupi, poi “Risolta” o “Non è un problema”.',
      'In “Note interne” scrivi che cosa hai fatto e premi “Salva”.',
    ],
    consigli: [
      'Chi segnala non riceve una risposta automatica: se ha lasciato l’email, nella colonna laterale, scrivigli tu.',
      'Alle segnalazioni di accessibilità va data risposta entro 30 giorni.',
      'Le segnalazioni chiuse si cancellano da sole dopo 12 mesi.',
    ],
    schermate: [
      { id: 'segnalazioni', didascalia: 'L’elenco delle segnalazioni.' },
      { id: 'segnalazioni-2', didascalia: 'Una segnalazione aperta.' },
    ],
  },
  {
    id: 'moduli-contatto',
    titolo: 'Moduli di contatto',
    sezione: 'moduli-contatto',
    intro:
      'A chi arrivano i messaggi della pagina Contatti e le segnalazioni dei problemi del sito.',
    passi: [
      'In “Uffici” aggiungi, togli o riordina gli uffici tra cui sceglie chi scrive: per ognuno servono nome ed email.',
      'In “Chi riceve le segnalazioni” scrivi uno o più indirizzi, separati da virgola.',
      'In “Chi riceve anche le segnalazioni di accessibilità” va il Responsabile per la Transizione Digitale.',
      'Premi “Salva”: i moduli usano subito i nuovi indirizzi.',
    ],
    consigli: [
      'I messaggi della pagina Contatti non si salvano nel pannello: arrivano per email all’ufficio, che risponde direttamente a chi ha scritto.',
    ],
    schermate: [
      { id: 'moduli-contatto', didascalia: 'Gli uffici della pagina Contatti.' },
      { id: 'moduli-contatto-2', didascalia: 'Chi riceve le segnalazioni.' },
    ],
  },
  {
    id: 'email-inviate',
    titolo: 'Email inviate',
    sezione: 'email-inviate',
    intro:
      'Le email spedite dal sito negli ultimi 30 giorni: serve quando qualcuno dice di non aver ricevuto una conferma.',
    passi: [
      'Cerca per oggetto, oppure usa i filtri per trovare un destinatario.',
      'Guarda “Esito”: “Inviata”, “Errore” o “Non spedita (SMTP spento)”.',
      'Apri l’email per leggere il testo e, se c’è stato un errore, il motivo.',
    ],
    consigli: [
      'Se l’esito è “Inviata” ma la persona non la trova, falle controllare la posta indesiderata.',
      'In anteprima tutte le email vanno a un solo indirizzo di prova: è quello scritto in “Consegnata a”.',
    ],
    schermate: [{ id: 'email-inviate', didascalia: 'L’elenco delle email spedite.' }],
  },
  {
    id: 'registro-attivita',
    titolo: 'Registro attività',
    sezione: 'registro-attivita',
    intro:
      'Chi ha creato, modificato, pubblicato o eliminato che cosa nel pannello. Si legge soltanto: nessuno può cambiarlo.',
    passi: [
      'Cerca il titolo di un elemento oppure il nome o l’email di una persona.',
      'Con i filtri restringi per azione, sezione o data.',
      'Ogni riga dice quando, chi, che cosa ha fatto e quali campi ha cambiato: aprila per i dettagli e per andare all’elemento.',
    ],
    consigli: [
      'Si vedono i nomi dei campi cambiati, non i testi: per ritrovare un testo di prima apri l’elemento e la scheda “Versioni”.',
      'Le voci si cancellano da sole dopo un anno.',
    ],
    schermate: [{ id: 'registro-attivita', didascalia: 'Le ultime attività nel pannello.' }],
  },
  {
    id: 'integrazioni',
    titolo: 'Integrazioni: Google Drive e sito WordPress',
    sezione: 'integrazioni',
    intro:
      'I servizi collegati al pannello: Google Drive, dove si salvano immagini e PDF, e il sito WordPress attuale, da cui arrivano file e contenuti.',
    passi: [
      '“Google Drive”: se “Collegamento” dice “Attivo” non serve fare nulla. Se dice “Da ricollegare” premi “Ricollega Google Drive” ed entra con l’account indicato nella pagina.',
      '“File dal sito WordPress” importa i PDF e le immagini nuovi o modificati e aggiorna i link nei contenuti.',
      '“Contenuti dal sito WordPress” allinea Albo, Amministrazione trasparente e avvisi. Non tocca ciò che è stato modificato nel pannello e non cancella nulla.',
      'Durante un’importazione ricarica la pagina per seguirla; alla fine l’esito resta scritto sotto.',
    ],
    consigli: [
      'Non premere “Scollega” su Google Drive: i nuovi file resterebbero sul server.',
      'Le pagine cambiate su WordPress non si aggiornano da sole: l’esito le elenca, vanno riportate a mano.',
      'Le due sezioni di WordPress servono solo fino al passaggio al nuovo sito.',
    ],
    schermate: [{ id: 'integrazioni', didascalia: 'File e contenuti dal sito WordPress.' }],
  },
]

type Utente = { roles?: (Role | string)[] | null } | null | undefined

/** Le guide che servono a un utente, nell'ordine di GUIDE. L'admin le ha tutte. */
export function guideDi(user: Utente): Guida[] {
  if (isAdmin(user)) return GUIDE
  return GUIDE.filter(
    (g) =>
      (!g.ruoli && !g.sezione) ||
      (g.ruoli && hasRole(user, ...g.ruoli)) ||
      (g.sezione && vedeSezione(user, g.sezione)),
  )
}
