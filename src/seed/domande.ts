/**
 * Prime domande frequenti (2026-12-23). Le risposte vengono dalle pagine già pubblicate sul
 * sito: Manifesto degli Studi 2026/27, Tasse, Iscrizioni, Ammissioni, Segreteria didattica,
 * Matricole, Tesi, Stage, Sportelli, Biblioteca, Erasmus, Contatti. Dove le pagine non
 * concordano (es. scadenza dei trasferimenti in entrata) la risposta rimanda alla segreteria.
 *
 * Si creano una volta sola, se non ce n'è ancora nessuna: poi si modificano dal pannello.
 */
import type { Payload } from 'payload'

import type { ArgomentoDomanda } from '@/collections/Domande'
import { LINK_ISIDATA } from '@/content/guida-studenti'
import { blocchiPagina } from '@/lib/wp-import/contenuti/pagine'
import { PERCORSI } from '@/lib/percorsi'
import type { Navigazione } from '@/payload-types'

export type DomandaIniziale = { domanda: string; altreParole: string; html: string }

const ISIDATA = `<a href="${LINK_ISIDATA}">Isidata</a>`
const EDISU = '<a href="https://www.edisu.piemonte.it/">EDISU Piemonte</a>'
const SEGRETERIA = '<a href="/studente/segreteria-didattica">Segreteria Didattica</a>'
const DIDATTICA = '<a href="mailto:didattica@albertina.academy">didattica@albertina.academy</a>'
const MANIFESTO = '<a href="/didattica/manifesto-degli-studi">Manifesto degli Studi</a>'
const TASSE = '<a href="/studente/tasse">regolamento tasse</a>'
const MODULISTICA = '<a href="/studente/modulistica">Modulistica</a>'

export const DOMANDE_INIZIALI: Record<ArgomentoDomanda, DomandaIniziale[]> = {
  ammissioni: [
    {
      domanda: 'Come mi iscrivo all’esame di ammissione?',
      altreParole:
        'test d’ingresso, prova di ammissione, entrare in Accademia, domanda di ammissione, candidatura, quando sono le ammissioni, scadenza ammissioni, iscriversi al triennio, iscriversi al biennio',
      html: `<p>La domanda si presenta solo online, su Isidata, nel periodo indicato nella pagina <a href="/didattica/ammissioni">Ammissioni</a>. Per l’A.A. 2026/2027 era aperta dal 13 luglio al 31 agosto 2026, con gli esami dal 14 settembre.</p>
<p>Modalità e termini per l’anno successivo si pubblicano sul sito all’inizio di luglio. Ci si può iscrivere a un solo esame di ammissione.</p>`,
    },
    {
      domanda: 'Quali titoli servono per iscriversi?',
      altreParole:
        'requisiti, diploma, maturità, laurea triennale, accesso diretto, biennio, triennio, senza esame',
      html: `<p>Per la Laurea (Triennio) serve il diploma di scuola secondaria di secondo grado, o un titolo estero riconosciuto idoneo, e si deve superare l’esame di ammissione.</p>
<p>Per la Laurea Magistrale (Biennio) serve una Laurea o un titolo equivalente. Di norma c’è l’esame di ammissione; chi ha i requisiti di accesso diretto si immatricola senza: sono nella tabella degli accessi ai bienni, nella pagina <a href="/didattica/iscrizioni">Iscrizioni</a>.</p>`,
    },
    {
      domanda: 'Quanto costa l’esame di ammissione?',
      altreParole: 'tassa ammissione, contributo ammissione, prezzo, pagare test',
      html: `<p>Tutti versano 50,00 € con PagoPA, generando il bollettino su Isidata. Chi ha la cittadinanza italiana versa anche 15,13 € sul conto corrente postale n. 1016 intestato all’Agenzia delle Entrate, Centro Operativo di Pescara.</p>`,
    },
    {
      domanda: 'Sono uno studente internazionale: cosa serve per l’ammissione?',
      altreParole:
        'straniero, stranieri, extra UE, estero, visto, Universitaly, preiscrizione, permesso di soggiorno, dichiarazione di valore, CIMEA, certificato B2, italiano, foreign students, Turandot',
      html: `<p>Oltre alla domanda su Isidata servono la dichiarazione di valore o la certificazione CIMEA e la traduzione legalizzata del titolo di studio.</p>
<p>Chi non è cittadino dell’Unione Europea deve anche preiscriversi su <a href="https://www.universitaly.it/">Universitaly</a> scegliendo l’Accademia di Torino (senza, la domanda non è accettata) e presentare il certificato di italiano B2.</p>
<p>L’elenco completo dei documenti è nella pagina <a href="/didattica/ammissioni">Ammissioni</a>. Per orientarti puoi scrivere al <a href="/studente/tutoraggio-interculturale">Tutoraggio interculturale</a>.</p>`,
    },
    {
      domanda: 'Come rinnovo l’iscrizione agli anni successivi?',
      altreParole:
        'iscrizione secondo anno, terzo anno, fuori corso, rinnovo iscrizione, reiscrizione, iscrivermi al nuovo anno accademico',
      html: `<p>Dal tuo profilo Isidata: Gestione dati principale, poi Gestione esami, poi “Iscrivi al Corso principale per l’A.A. corrente”. La segreteria registra l’iscrizione, inserisce le tasse da pagare e ti avvisa per email.</p>
<p>Per l’A.A. 2026/2027 la procedura era aperta dal 13 luglio al 16 ottobre 2026. I passaggi completi sono nella pagina <a href="/didattica/iscrizioni">Iscrizioni</a>.</p>`,
    },
    {
      domanda: 'Posso trasferirmi da un’altra Accademia o da un’Università?',
      altreParole:
        'trasferimento, trasferirsi, nulla osta, cambiare accademia, riconoscimento esami',
      html: `<p>Da un’altra Accademia di Belle Arti sì, con domanda di trasferimento e l’elenco degli esami sostenuti con date e crediti: il modulo è nella pagina <a href="/didattica/trasferimenti">Trasferimenti</a>. Per la scadenza dell’anno in corso chiedi conferma alla ${SEGRETERIA}.</p>
<p>Da un’Università il trasferimento non è possibile: si sostiene l’esame di ammissione e poi si può chiedere il riconoscimento degli esami già dati.</p>`,
    },
    {
      domanda: 'Posso cambiare scuola all’interno dell’Accademia?',
      altreParole:
        'passaggio di corso, cambio corso, cambiare indirizzo, passare a un’altra scuola',
      html: `<p>Sì, con il passaggio di corso: si fa domanda alla ${SEGRETERIA} entro il 30 giugno e si sostiene l’esame di ammissione della nuova scuola. Dopo si può chiedere il riconoscimento dei crediti.</p>
<p>Si pagano 30,00 € di contributo e 16,00 € di imposta di bollo. Le regole sono nel ${MANIFESTO}, articolo 27.</p>`,
    },
    {
      domanda: 'Posso iscrivermi a due corsi di studio insieme?',
      altreParole:
        'doppia iscrizione, doppia laurea, università e accademia contemporaneamente, DM 933',
      html: `<p>Sì: il DM 933 del 2 agosto 2022 permette l’iscrizione contemporanea a due corsi di studio, universitari e accademici, alle condizioni previste dal decreto. I dettagli sono nel ${MANIFESTO}, articolo 7.</p>`,
    },
    {
      domanda: 'Posso frequentare solo un corso singolo?',
      altreParole: 'corsi singoli, singolo insegnamento, uditore, seguire una materia',
      html: `<p>Sì, con l’iscrizione ai corsi singoli: il modulo è nella pagina ${MODULISTICA}. Non equivale all’immatricolazione e non dà la qualifica di studente iscritto a un corso di studio.</p>`,
    },
    {
      domanda: 'Quando sono gli Open Days?',
      altreParole:
        'open day, porte aperte, visitare l’Accademia, orientamento, vedere i laboratori',
      html: `<p>Di solito a maggio: ogni scuola ha le sue date, con visite in sede e incontri online. Il programma esce qualche settimana prima negli <a href="/avvisi">avvisi</a> e nella pagina <a href="/open-days">Open Days</a>.</p>`,
    },
  ],
  tasse: [
    {
      domanda: 'Quando scadono le tasse?',
      altreParole:
        'scadenza rate, prima rata, seconda rata, terza rata, entro quando pagare, retta, contributo accademico, data pagamento',
      html: `<p>Il contributo accademico si paga in tre rate: entro il 20 novembre, il 18 dicembre e il 31 marzo.</p>
<p>Entro il 30 settembre si pagano invece la tassa regionale EDISU e, per chi ha la cittadinanza italiana, la tassa statale di iscrizione e frequenza. Il testo completo è nel ${TASSE}.</p>`,
    },
    {
      domanda: 'Quanto si paga di tasse?',
      altreParole:
        'importo, costo, quanto costa l’Accademia, retta annuale, fasce ISEE, contributo, prezzo iscrizione',
      html: `<p>Dipende dall’ISEE. Per gli studenti UE in regola con anni di corso e crediti il contributo accademico è zero fino a 22.000 €, ridotto fino a 30.000 € e a fasce oltre questa soglia. Le tabelle, anche per gli studenti extra UE, sono nel ${TASSE}.</p>
<p>A parte si pagano ogni anno 140,00 € di tassa regionale EDISU e 16,00 € di imposta di bollo; chi ha la cittadinanza italiana paga anche la tassa statale.</p>`,
    },
    {
      domanda: 'Dove inserisco l’ISEE?',
      altreParole:
        'ISEE universitario, ISEU, reddito, ISEE parificato, CAF, attestazione, caricare ISEE',
      html: `<p>Su ${ISIDATA}, in Anagrafica: serve il valore dell’ISEE per il diritto allo studio universitario in corso di validità, da inserire ogni anno. Senza, si paga l’importo massimo.</p>
<p>Gli studenti extra UE chiedono l’ISEE parificato a un CAF e lo caricano su Isidata, in Fascicolo. La procedura è nella pagina <a href="/didattica/iscrizioni">Iscrizioni</a>.</p>`,
    },
    {
      domanda: 'Come si pagano le tasse?',
      altreParole:
        'PagoPA, bollettino, IUV, pagamento, pagare online, contanti, banca, posta, conto corrente 1016, come pago le rate',
      html: `<p>Con PagoPA: generi il bollettino dal tuo profilo ${ISIDATA}, nella sezione Tasse, e lo paghi con l’home banking, in banca, alle Poste o nei punti SISAL e Lottomatica. Non serve caricare la ricevuta.</p>
<p>Fa eccezione la tassa statale: si versa sul conto corrente postale n. 1016 intestato all’Agenzia delle Entrate, Centro Operativo di Pescara, e la ricevuta va caricata su Isidata.</p>`,
    },
    {
      domanda: 'Cosa succede se pago in ritardo?',
      altreParole:
        'mora, more, ritardo pagamento, non ho pagato, rata scaduta, sanzione, profilo bloccato',
      html: `<p>Si paga una mora: 50 € fino a 30 giorni di ritardo, 100 € fino a 60. Oltre i 60 giorni il profilo Isidata viene disattivato.</p>
<p>Finché i pagamenti non sono in regola non si possono sostenere esami né la tesi. Vedi il ${TASSE}, articolo 28.</p>`,
    },
    {
      domanda: 'Chi è esonerato dalle tasse?',
      altreParole:
        'esonero, esenzione, non pagare, invalidità, disabilità, rifugiato, esonero tasse governative, no tax area',
      html: `<p>Sono esonerati, tra gli altri, gli studenti con invalidità riconosciuta pari o superiore al 66% e gli studenti UE vincitori o idonei della borsa EDISU, per il contributo accademico. I titolari di protezione internazionale pagano solo i 16,00 € di bollo.</p>
<p>Con un ISEE fino a 22.000 € si può chiedere anche l’esonero dalla tassa statale, con il modulo che trovi in ${MODULISTICA}. Tutti i casi sono nel ${TASSE}.</p>`,
    },
    {
      domanda: 'Come chiedo un rimborso delle tasse?',
      altreParole:
        'rimborsare, restituzione, pagato due volte, versamento non dovuto, rimborso rata',
      html: `<p>Con il modulo “Richiesta rimborso tasse” che trovi in ${MODULISTICA}, da presentare alla ${SEGRETERIA}. Il rimborso arriva solo su un conto intestato a chi lo chiede.</p>
<p>Chi rinuncia agli studi può chiedere il rimborso del contributo solo entro 15 giorni dall’inizio dell’anno accademico.</p>`,
    },
    {
      domanda: 'Come chiedo una borsa di studio?',
      altreParole:
        'EDISU, borse, diritto allo studio, mensa, residenza, alloggio, posto letto, aiuto economico, graduatoria',
      html: `<p>La domanda si fa sul sito di ${EDISU}, l’ente regionale che eroga le borse, seguendo il bando dell’anno.</p>
<p>La tassa EDISU di 140,00 € va pagata comunque: chi vince la borsa viene rimborsato dall’ente. Per gli studenti UE che hanno fatto domanda le rate dell’Accademia sono sospese fino alla graduatoria definitiva.</p>`,
    },
  ],
  'lezioni-esami': [
    {
      domanda: 'Dove trovo l’orario delle lezioni?',
      altreParole: 'calendario lezioni, orari, aule, quando iniziano le lezioni, dove ho lezione',
      html: `<p>In <a href="${PERCORSI.calendari}">Orari e calendari</a>: l’orario si filtra e si stampa, con le aule. Le comunicazioni sulle lezioni sono negli <a href="/avvisi?categoria=lezioni">avvisi sulle lezioni</a>.</p>`,
    },
    {
      domanda: 'Come mi iscrivo a un corso?',
      altreParole: 'iscrizione corsi, prenotare corso, scegliere materia, frequentare insegnamento',
      html: `<p>Accedi al sito con l’account @albertina.academy, apri il corso da <a href="${PERCORSI.corsi}">Corsi</a> e premi “Iscriviti al corso”, se le iscrizioni sono aperte. L’iscrizione compare subito in <a href="/la-mia-area">La mia area</a>.</p>`,
    },
    {
      domanda: 'Come mi iscrivo a un esame?',
      altreParole: 'prenotare esame, prenotazione appello, iscrizione esami, appelli, prenotarsi',
      html: `<p>Accedi al sito, apri <a href="${PERCORSI.esami}">Esami e iscrizioni</a>, scegli l’appello e premi “Iscriviti all’appello”. Le iscrizioni chiudono una settimana prima dell’esame, salvo una data diversa indicata sul sito.</p>
<p>Per ogni corso puoi essere iscritto a un solo appello per sessione.</p>`,
    },
    {
      domanda: 'Quando sono le sessioni d’esame?',
      altreParole: 'date esami, calendario esami, appello, sessione invernale, estiva, autunnale',
      html: `<p>Sono tre: invernale (febbraio e marzo), estiva (giugno e luglio) e autunnale (settembre). Le date dei singoli appelli sono in <a href="${PERCORSI.esami}">Esami e iscrizioni</a>.</p>`,
    },
    {
      domanda: 'La frequenza è obbligatoria?',
      altreParole:
        'assenze, obbligo di frequenza, 80%, studente lavoratore, lavoro, servizio civile, mancare a lezione, presenze',
      html: `<p>Sì, per almeno l’80% delle lezioni. Scende al 50% per chi lavora o svolge il servizio civile.</p>
<p>Gli studenti lavoratori caricano su Isidata, in Fascicolo, un’autocertificazione o il contratto di lavoro e avvisano i docenti all’inizio dei corsi. Altri casi particolari, come genitori o motivi di salute, sono nel ${MANIFESTO}, articolo 20.</p>`,
    },
    {
      domanda: 'Posso rifiutare un voto?',
      altreParole:
        'rifiutare voto, ripetere esame, bocciato, voto basso, non passare esame, insufficiente',
      html: `<p>Sì, ma va detto durante l’appello, prima che il docente lo registri: un voto già verbalizzato non si può rifiutare né migliorare. Chi non raggiunge 18/30 o si ritira può ripresentarsi agli appelli successivi.</p>`,
    },
  ],
  tesi: [
    {
      domanda: 'Come presento la domanda di tesi?',
      altreParole:
        'laurearsi, laurea, diploma, richiesta tesi, relatore, modulo tesi, tassa di diploma, sessione di laurea, discussione, quanto costa laurearsi, scadenza tesi',
      html: `<p>Compila il modulo “Domanda Tesi” che trovi in ${MODULISTICA}, fallo firmare e caricalo su Isidata, in Fascicolo. Le scadenze sono scritte sul modulo, sessione per sessione.</p>
<p>Servono una marca da bollo da 16,00 € e, per chi ha la cittadinanza italiana, la ricevuta della tassa di diploma di 90,84 €. Prima è obbligatoria la revisione del piano di studi con la segreteria. I dettagli sono nella pagina <a href="/studente/tesi">Tesi</a>.</p>`,
    },
    {
      domanda: 'Come consegno la tesi?',
      altreParole: 'caricare tesi, upload tesi, PDF tesi, consegna online, inviare tesi',
      html: `<p>In PDF, da <a href="${PERCORSI.consegnaTesi}">Consegna la tesi</a>, con il tuo account da studente, entro la data indicata sul modulo di domanda. Il file può pesare al massimo 100 MB.</p>
<p>Si consegna una volta sola e dopo l’invio non si modifica: ricontrolla il riepilogo prima di confermare.</p>`,
    },
    {
      domanda: 'Quando sono le sessioni di tesi?',
      altreParole:
        'date lauree, sessione laurea, calendario tesi, discussione tesi, diploma marzo, prolungamento, quando mi laureo, laurearsi a giugno, luglio, ottobre, novembre, febbraio, marzo',
      html: `<p>Sono tre per ogni anno accademico: estiva, autunnale e invernale (marzo). Le date si pubblicano sul sito.</p>
<p>Chi sceglie la sessione di marzo carica su Isidata il modulo di prolungamento entro il 30 settembre: è in ${MODULISTICA}.</p>`,
    },
  ],
  segreteria: [
    {
      domanda: 'Quando è aperta la segreteria didattica?',
      altreParole:
        'orari segreteria, ufficio, sportello, telefono segreteria, ricevimento, contattare segreteria, chiamare, email segreteria',
      html: `<p>Ricevimento: lunedì e venerdì dalle 10 alle 12, mercoledì dalle 13:30 alle 15 (non per i certificati).</p>
<p>Sportello telefonico (numero dell’Accademia <a href="tel:+39011889020">011 88 90 20</a>): martedì dalle 9:30 alle 11, mercoledì dalle 9:30 alle 10:30, giovedì dalle 13:30 alle 15. Oppure scrivi a ${DIDATTICA}.</p>
<p>Per ritirare documenti <a href="${PERCORSI.prenotaSegreteria}">prenota un appuntamento</a>.</p>`,
    },
    {
      domanda: 'Come chiedo un certificato?',
      altreParole:
        'certificato di iscrizione, certificato di laurea, autocertificazione, attestato, certificato esami, certificato con voti, permesso di soggiorno, documenti',
      html: `<p>Fai richiesta alla ${SEGRETERIA} con il modulo che trovi in ${MODULISTICA}, poi <a href="${PERCORSI.prenotaSegreteria}">prenota il ritiro</a>, almeno due giorni prima.</p>
<p>Per gli uffici pubblici i certificati non valgono: serve l’autocertificazione, che stampi da solo su Isidata, in Stampe.</p>`,
    },
    {
      domanda: 'Come ritiro il libretto?',
      altreParole:
        'libretto universitario, ritirare libretto, duplicato libretto, perso il libretto, smarrito, fototessera',
      html: `<p>Non serve richiederlo: <a href="${PERCORSI.prenotaSegreteria}">prenota il ritiro</a> in segreteria e porta una fototessera. Se l’hai perso, il modulo per il duplicato è in ${MODULISTICA}.</p>`,
    },
    {
      domanda: 'Come ritiro la pergamena di laurea?',
      altreParole:
        'pergamena, diploma originale, ritirare diploma, titolo di studio, certificato sostitutivo',
      html: `<p><a href="${PERCORSI.prenotaSegreteria}">Prenota il ritiro</a> in segreteria e porta una marca da bollo da 16,00 €. Fino a quale anno accademico sono pronte è scritto nella pagina della ${SEGRETERIA}.</p>
<p>Può ritirarla anche un’altra persona, con delega scritta e copia del tuo documento.</p>`,
    },
    {
      domanda: 'Posso sospendere gli studi o rinunciare?',
      altreParole:
        'congelamento, congelare carriera, sospensione, interruzione, ritirarsi, abbandonare, lasciare l’Accademia, rinuncia agli studi, maternità, malattia, pausa',
      html: `<p>La sospensione (congelamento) è possibile per maternità, malattia con cure oltre i quattro mesi o iscrizione a un altro corso di studi, per tre anni al massimo: in quel periodo non si pagano tasse e non si danno esami.</p>
<p>La rinuncia invece è irrevocabile e chiude la carriera. I moduli sono in ${MODULISTICA}, le regole nel ${MANIFESTO}, articoli 28-31.</p>`,
    },
    {
      domanda: 'Come attivo la carriera Alias?',
      altreParole:
        'alias, nome di elezione, transizione di genere, identità di genere, cambiare nome',
      html: `<p>Rivolgiti alla ${SEGRETERIA} e compila il modulo che ti viene consegnato: riceverai un nuovo libretto con il nome scelto. Maggiori informazioni nella pagina <a href="/studente/matricole">Matricole</a>.</p>`,
    },
  ],
  servizi: [
    {
      domanda: 'Come attivo uno stage o un tirocinio?',
      altreParole:
        'stage, tirocinio, convenzione, crediti stage, lavoro, azienda, laboratorio esterno, ore',
      html: `<p>L’ente deve avere una convenzione con l’Accademia, firmata prima dell’inizio: se non c’è, si chiede a <a href="mailto:stage@albertina.academy">stage@albertina.academy</a>.</p>
<p>Ogni 25 ore vale un credito: alla fine carica su Isidata, in Fascicolo, l’attestazione dell’ente. Tutti i passaggi sono in <a href="/studente/stage-tirocinio">Stage e tirocinio</a>.</p>`,
    },
    {
      domanda: 'Come parto in Erasmus?',
      altreParole:
        'Erasmus+, studiare all’estero, mobilità, scambio, bando Erasmus, learning agreement, borsa Erasmus, tirocinio estero',
      html: `<p>Compila il modulo di candidatura e invialo all’Ufficio Erasmus entro la scadenza del <a href="/erasmus/bandi">bando</a>, con lettera di motivazione, curriculum, piano di studi e portfolio. Per studio si può stare via da 3 a 12 mesi.</p>
<p>Le fasi e la borsa sono spiegate in <a href="/erasmus/mobilita-studenti">Mobilità studenti</a>.</p>`,
    },
    {
      domanda: 'La biblioteca presta i libri?',
      altreParole: 'biblioteca, prestito, orari biblioteca, consultazione, aperta, libri, studiare',
      html: `<p>No, i libri si consultano solo in sede. La biblioteca è aperta a tutti dal lunedì al venerdì, dalle 9:00 alle 17:30. Per il fondo antico e l’archivio serve una richiesta: il modulo è nella pagina <a href="/accademia/biblioteca">Biblioteca</a>.</p>`,
    },
    {
      domanda: 'Ho una disabilità o un DSA: a chi mi rivolgo?',
      altreParole:
        'dislessia, disturbi dell’apprendimento, BES, strumenti compensativi, misure dispensative, handicap, sostegno',
      html: `<p>Allo sportello DSA e disabilità, che aiuta a concordare strumenti compensativi e piani personalizzati per gli esami. Riceve su appuntamento il giovedì dalle 13:30 alle 15, in presenza o online: i contatti sono nella pagina <a href="/studente/sportelli">Sportelli</a>.</p>`,
    },
    {
      domanda: 'C’è un supporto psicologico?',
      altreParole: 'psicologo, ascolto, ansia, stress, aiuto, benessere, sportello psicologico',
      html: `<p>Sì, lo Sportello Psicologico di Ascolto, in convenzione con l’Università di Torino. Come accedere è spiegato nella pagina <a href="/studente/sportelli">Sportelli</a>.</p>`,
    },
    {
      domanda: 'Dove si trova l’Accademia?',
      altreParole:
        'indirizzo, sede, sedi, Incet, come arrivare, mezzi pubblici, tram, autobus, mappa, dove siete',
      html: `<p>La sede centrale è in via Accademia Albertina 6, 10123 Torino. La sede Ex-Incet è in via Francesco Cigna 96/17, 10155 Torino. Mappa e mezzi pubblici sono nella pagina <a href="/contatti">Contatti</a>.</p>`,
    },
  ],
  sito: [
    {
      domanda: 'Come accedo al sito?',
      altreParole:
        'login, accesso, entrare, registrarsi, registrazione, account, Google, area riservata, la mia area',
      html: `<p>Premi “Accedi” e poi “Accedi con Google”, con il tuo account @albertina.academy: non serve registrarsi. Se qualcosa non funziona, guarda <a href="/assistenza">Assistenza</a>.</p>`,
    },
    {
      domanda: 'Ho dimenticato la password: come la recupero?',
      altreParole:
        'non ricordo la password, password dimenticata, credenziali, recupero password, reimpostare, non riesco a entrare, password Isidata, codice Isidata',
      html: `<p>Per il sito e la posta la password è quella dell’account Google dell’Accademia: si recupera dalla <a href="https://accounts.google.com/signin/recovery">pagina di Google</a>.</p>
<p>Isidata ha credenziali separate: usa “Password dimenticata” nella pagina di accesso, oppure scrivi a ${DIDATTICA}.</p>`,
    },
    {
      domanda: 'Come attivo la mail istituzionale?',
      altreParole:
        'email istituzionale, casella di posta, posta, indirizzo albertina.academy, attivare mail, gmail',
      html: `<p>La casella @albertina.academy viene attribuita all’immatricolazione: fai il primo accesso a Google con le credenziali che hai ricevuto. Serve per le comunicazioni con l’Accademia e per entrare nel sito, quindi attivala per prima.</p>`,
    },
  ],
}

type Voce = NonNullable<Navigazione['inEvidenza']>[number]

/** Voci “In evidenza” con Domande frequenti prima di Assistenza, o null se non serve. */
export function conDomande(voci: Navigazione['inEvidenza']): Voce[] | null {
  // Elenco vuoto: il sito usa quello predefinito, che la voce ce l'ha già. Massimo 8 voci.
  if (!voci?.length || voci.length >= 8 || voci.some((v) => v.url === PERCORSI.domande)) return null
  const nuove = [...voci]
  const assistenza = nuove.findIndex((v) => v.url === '/assistenza')
  nuove.splice(assistenza >= 0 ? assistenza : nuove.length, 0, {
    etichetta: 'Domande frequenti',
    tipo: 'percorso',
    url: PERCORSI.domande,
  })
  return nuove
}

export async function creaDomande(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'domande', overrideAccess: true })
  if (totalDocs > 0) return
  const testo = async (html: string) => {
    const [blocco] = await blocchiPagina([{ tipo: 'testo', html }], payload.config)
    return blocco.blockType === 'testo' ? blocco.testo : null
  }
  let create = 0
  for (const [argomento, voci] of Object.entries(DOMANDE_INIZIALI)) {
    for (const [i, v] of voci.entries()) {
      await payload.create({
        collection: 'domande',
        data: {
          domanda: v.domanda,
          altreParole: v.altreParole,
          risposta: (await testo(v.html)) as never,
          argomento: argomento as ArgomentoDomanda,
          ordine: (i + 1) * 10,
          _status: 'published',
        },
        overrideAccess: true,
        context: { importazione: true },
      })
      create++
    }
  }
  const n = await payload.findGlobal({ slug: 'navigazione', depth: 0, overrideAccess: true })
  const inEvidenza = conDomande(n.inEvidenza)
  if (inEvidenza)
    await payload.updateGlobal({
      slug: 'navigazione',
      data: { inEvidenza },
      overrideAccess: true,
      context: { importazione: true },
    })
  payload.logger.info(`Domande frequenti: create ${create}.`)
}
