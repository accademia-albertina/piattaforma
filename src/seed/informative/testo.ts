/**
 * Testi dell'Informativa privacy e della Cookie policy della nuova piattaforma (2026-12-22).
 * Scritti in linguaggio semplice sui trattamenti che il sito fa davvero; i dati del titolare e
 * del Responsabile della protezione dei dati (RPD) vengono dall'informativa ufficiale
 * “Navigatori Sito Internet” dell'Accademia (Amministrazione trasparente → Privacy Policy).
 * Prima della pubblicazione sul dominio definitivo li rilegge il RPD.
 */
import { CONTATTI } from '@/lib/navigazione'
import { PERCORSI } from '@/lib/percorsi'

export const DATA_INFORMATIVE = '22 dicembre 2026'

/** L'Informativa privacy è cambiata dopo le altre: durata degli account studente. */
export const DATA_PRIVACY = '23 dicembre 2026'

export const EMAIL_PRIVACY = 'privacy@albertina.academy'
export const EMAIL_RPD = 'dpo@albertina.academy'

const INFORMATIVE_UFFICIALI = `${PERCORSI.trasparenza}/privacy-policy`

/**
 * Chi consulta l’archivio delle tesi. Fede 2026-12-22 (sera): per ora solo lui e Gerardo, come
 * supervisori; prima era aperto a tutti gli account. Il testo vecchio resta qui perché la
 * correzione una tantum (aggiornaInformative) lo sostituisce nelle pagine già salvate.
 */
export const ARCHIVIO_TESI_VECCHIO =
  'Non è pubblico: lo consulta solo chi accede con l’account dell’Accademia (studenti, docenti e personale), per studio e ricerca; non compare nei motori di ricerca né nella ricerca del sito. Lo curano segreteria, biblioteca e vicedirezione.'
export const ARCHIVIO_TESI =
  'Non è pubblico: per ora lo consultano solo i supervisori nominati dall’Accademia; non compare nei motori di ricerca né nella ricerca del sito.'

/**
 * Durata degli account (Fede 2026-12-23, src/lib/account-studenti.ts). Come sopra, il testo
 * vecchio serve alla correzione una tantum. Se cambiano le regole, cambia anche qui.
 */
export const DURATA_ACCOUNT_VECCHIA =
  'L’accesso dura 8 ore. I dati restano finché hai un rapporto con l’Accademia e un account istituzionale attivo.'
export const DURATA_ACCOUNT =
  'L’accesso dura 8 ore. Gli studenti accedono al sito per 4 anni accademici (Laurea) o 3 (Laurea Magistrale) dall’immatricolazione, fino al 31 marzo successivo, dopo l’ultima sessione di tesi; chi ha bisogno di più tempo può chiedere una proroga alla segreteria didattica. A partire da 3 mesi dopo la consegna della tesi, quando è stata verificata, gli amministratori cancellano l’account con il profilo di studio e le iscrizioni a corsi ed esami; la tesi resta nell’archivio. Negli altri casi i dati restano finché hai un rapporto con l’Accademia e un account istituzionale attivo.'

export const PRIVACY = {
  titolo: 'Informativa privacy',
  sommario:
    'Quali dati personali tratta il sito, perché, per quanto tempo e come esercitare i tuoi diritti.',
  html: `
<p>Questa informativa spiega quali dati personali tratta il sito dell’Accademia Albertina, perché e per quanto tempo, chi li può vedere e come puoi esercitare i tuoi diritti (articoli 13 e 14 del Regolamento UE 2016/679, “GDPR”, e Codice in materia di protezione dei dati personali, D.lgs. 196/2003). Per cookie, mappe, video e statistiche c’è la <a href="/cookie-policy">Cookie policy</a>.</p>
<p>Ultimo aggiornamento: ${DATA_PRIVACY}.</p>

<h2>Chi tratta i tuoi dati</h2>
<p><strong>Titolare del trattamento</strong> è l’Accademia Albertina di Belle Arti di Torino, ${CONTATTI.indirizzo.join(', ')}, codice fiscale ${CONTATTI.codiceFiscale}, nella persona del legale rappresentante pro tempore. Scrivi a <a href="mailto:${EMAIL_PRIVACY}">${EMAIL_PRIVACY}</a> oppure via PEC a <a href="mailto:${CONTATTI.pec}">${CONTATTI.pec}</a>.</p>
<p><strong>Responsabile della protezione dei dati (RPD o DPO)</strong>: Avv. Alessandro Medori, <a href="mailto:${EMAIL_RPD}">${EMAIL_RPD}</a>.</p>

<h2>Quali dati trattiamo e perché</h2>
<p>Il sito tratta solo i dati che servono ai suoi servizi. La base giuridica è, salvo dove indicato, l’esecuzione dei compiti di interesse pubblico dell’Accademia come istituzione di alta formazione (articolo 6, paragrafo 1, lettera e del GDPR). Il sito non fa profilazione, non mostra pubblicità, non prende decisioni automatizzate su di te e non vende né cede i tuoi dati.</p>

<h3>Navigazione</h3>
<p>Quando apri una pagina, il server registra in automatico l’indirizzo IP, la data e l’ora, la pagina richiesta, l’esito e il tipo di browser. Servono a far funzionare il sito, a proteggerlo da abusi e attacchi e a risolvere i guasti; non li usiamo per riconoscerti. Restano nei registri del fornitore di hosting al massimo 30 giorni, salvo che servano ad accertare un attacco o un reato.</p>

<h3>Accesso con l’account dell’Accademia</h3>
<p>Al sito si accede solo con l’account Google istituzionale (@albertina.academy): non ci sono password del sito. All’accesso Google ci comunica indirizzo email, nome e cognome; il sito li conserva con il ruolo (studente, docente, personale) e i dati delle sessioni attive. Per gli studenti il livello (Laurea o Laurea Magistrale) si ricava dall’indirizzo email. ${DURATA_ACCOUNT}</p>

<h3>Iscrizioni a corsi ed esami</h3>
<p>Al primo accesso ogni studente compila il proprio profilo di studio (scuola, indirizzo, anno di immatricolazione, esame a scelta): serve a proporre solo i corsi del suo piano di studi. Lo vedono lo studente e gli uffici della didattica, che possono correggerlo.</p>
<p>Se ti iscrivi a un corso o a un appello, il sito registra corso o appello, data dell’iscrizione e i tuoi dati di accesso (nome, cognome, email, matricola ricavata dall’email). Li vedono il docente del corso e gli uffici della didattica, che li esportano per i propri adempimenti. Le iscrizioni di un anno accademico concluso vengono cancellate dagli uffici dopo l’esportazione; la carriera ufficiale resta negli archivi della segreteria.</p>

<h3>Archivio delle tesi</h3>
<p>L’archivio raccoglie le tesi discusse in Accademia: autore, titolo, relatore, scuola, livello, anno, abstract, parole chiave e, se presente, il file della tesi. ${ARCHIVIO_TESI} Le tesi restano nell’archivio come documentazione dell’attività didattica; se sei l’autore puoi chiedere in ogni momento di toglierla o di nasconderne il file scrivendo a <a href="mailto:${EMAIL_PRIVACY}">${EMAIL_PRIVACY}</a>.</p>

<h3>Prenotazioni allo sportello della segreteria</h3>
<p>Per prenotare un appuntamento chiediamo nome, cognome, email, un telefono per avvisarti se l’appuntamento cambia e il documento o servizio richiesto; per gli studenti che accedono con l’account dell’Accademia anche la matricola. Chi non ha l’account dell’Accademia conferma l’indirizzo con un codice di 6 cifre inviato via email: conserviamo solo un’impronta cifrata del codice, che scade dopo 15 minuti e si cancella il giorno dopo. Le prenotazioni le vede solo la segreteria e si cancellano da sole 12 mesi dopo la data dell’appuntamento.</p>

<h3>Moduli di contatto</h3>
<p><strong>Richiedi informazioni</strong> (pagina Contatti): nome, email, ufficio, oggetto e messaggio diventano un’email all’ufficio che scegli, che ti risponde. Il sito non conserva il messaggio, salvo la riga nel registro delle email inviate (vedi sotto).</p>
<p><strong>Segnala un problema</strong>: tipo di problema, descrizione, pagina, email (facoltativa) e immagine dello schermo (facoltativa). Le segnalazioni arrivano via email agli amministratori del sito (quelle di accessibilità anche al Responsabile per la transizione digitale), restano nel pannello visibili solo a loro e si cancellano 12 mesi dopo la chiusura.</p>
<p>Per bloccare lo spam non usiamo servizi esterni né captcha: il limite di invii si calcola sull’indirizzo IP, che non viene salvato.</p>

<h3>Email di servizio</h3>
<p>Il sito invia email solo per i servizi che usi: conferme di iscrizioni e prenotazioni, codici di verifica, risposte ai moduli, avvisi per il personale. Di ogni invio tiene un registro (destinatario, oggetto, esito) per 30 giorni, per verificare che le email arrivino. Non inviamo newsletter né pubblicità.</p>

<h3>Personale che gestisce il sito</h3>
<p>Per docenti e personale che lavorano nel pannello di gestione il sito registra chi crea, modifica, pubblica o elimina un contenuto, e quando. Il registro lo leggono solo gli amministratori, serve alla sicurezza e alla ricostruzione delle modifiche (articolo 32 del GDPR) e si cancella da solo dopo un anno.</p>

<h3>Contenuti pubblicati</h3>
<p>Profili dei docenti (nome, foto, email istituzionale, curriculum e programmi), Albo online e Amministrazione trasparente contengono dati personali pubblicati per legge o per i compiti istituzionali dell’Accademia (articolo 6, paragrafo 1, lettere c ed e del GDPR; D.lgs. 33/2013; legge 69/2009, articolo 32). Restano online per i tempi previsti dalle norme.</p>

<h3>Mappe, video e statistiche</h3>
<p>Mappe di Google e video di YouTube si caricano solo quando li apri o se scegli di mostrarli sempre; gli eventuali strumenti di statistica partono solo con il tuo consenso (articolo 6, paragrafo 1, lettera a del GDPR), che puoi ritirare in ogni momento da “Preferenze cookie” in fondo alle pagine. I dettagli sono nella <a href="/cookie-policy">Cookie policy</a>.</p>

<h2>Chi vede i dati</h2>
<p>All’interno dell’Accademia solo il personale autorizzato, per i compiti del proprio ufficio: segreteria e uffici della didattica, docenti per i propri corsi, Servizi informatici e amministratori del sito.</p>
<p>Il sito usa questi fornitori, nominati responsabili del trattamento (articolo 28 del GDPR), che trattano i dati solo per conto dell’Accademia:</p>
<ul>
<li><strong>Render Services, Inc.</strong> (Stati Uniti): server e database del sito, nel centro dati di Francoforte (Germania);</li>
<li><strong>Google</strong>, con il contratto Google Workspace dell’Accademia: accesso con l’account istituzionale e archiviazione dei file pubblicati su Google Drive;</li>
<li><strong>turboSMTP</strong> (Edisplay S.r.l., Italia): invio delle email, da centri dati nell’Unione europea.</li>
</ul>
<p>I dati possono essere comunicati alle autorità pubbliche solo quando lo prevede la legge.</p>

<h2>Trasferimenti fuori dall’Unione europea</h2>
<p>I dati del sito sono conservati in Europa. Render e Google sono società statunitensi: un eventuale accesso dagli Stati Uniti è coperto dall’EU-US Data Privacy Framework, a cui entrambe aderiscono (decisione di adeguatezza della Commissione europea del 10 luglio 2023), e dalle clausole contrattuali tipo.</p>

<h2>Come proteggiamo i dati</h2>
<p>Connessioni sempre cifrate (HTTPS), accesso solo con l’account istituzionale, permessi per ruolo (ognuno vede solo ciò che gli serve), registro delle modifiche, copie di sicurezza e aggiornamenti costanti del software.</p>

<h2>I tuoi diritti</h2>
<p>Puoi chiedere in ogni momento di accedere ai tuoi dati, di correggerli o cancellarli, di limitarne il trattamento, di opporti e di riceverli in un formato leggibile (articoli 15–22 del GDPR), e ritirare un consenso dato, senza conseguenze sui trattamenti già fatti. Scrivi a <a href="mailto:${EMAIL_PRIVACY}">${EMAIL_PRIVACY}</a> o al RPD (<a href="mailto:${EMAIL_RPD}">${EMAIL_RPD}</a>): rispondiamo entro un mese.</p>
<p>Se ritieni che il trattamento violi la normativa puoi presentare reclamo al <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati personali</a>.</p>

<h2>Altre informative dell’Accademia</h2>
<p>Studenti, personale, fornitori e altri interessati trovano le informative specifiche in <a href="${INFORMATIVE_UFFICIALI}">Amministrazione trasparente</a>.</p>
<p>Questa informativa può cambiare quando cambiano i servizi del sito o le norme: la data dell’ultimo aggiornamento è in alto.</p>
`,
}

export const COOKIE = {
  titolo: 'Cookie policy',
  sommario: 'Quali cookie usa il sito, a cosa servono e come cambiare le tue preferenze.',
  /** Testo prima della tabella dei cookie (che viene dal codice, blocco “Tabella dei cookie”). */
  primaDellaTabella: `
<p>I cookie sono piccoli file che un sito salva nel browser per ricordare qualcosa tra una pagina e l’altra. Il sito dell’Accademia usa solo i cookie tecnici indispensabili; tutto il resto (mappe, video e, se attivi, strumenti di statistica) parte solo con il tuo consenso, secondo le <a href="https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876">Linee guida del Garante sui cookie</a> del 10 giugno 2021.</p>
<p>Ultimo aggiornamento: ${DATA_INFORMATIVE}.</p>
<h2>Le tue scelte</h2>
<p>Se il sito usa strumenti che chiedono consenso, alla prima visita compare un avviso con “Accetta”, “Rifiuta” e “Scegli cosa attivare”: chiuderlo con la X vale come rifiuto. La scelta resta salvata per 6 mesi, poi la chiediamo di nuovo; la chiediamo prima solo se cambiano gli strumenti usati. Puoi cambiare idea in ogni momento con il pulsante qui sotto o da “Preferenze cookie” in fondo a ogni pagina.</p>
<p>Le mappe di Google si mostrano solo quando premi “Mostra la mappa”, i video di YouTube solo quando premi “Guarda il video”: fino a quel momento il browser non contatta Google. Con “Mostra sempre mappe e video” la scelta vale per tutto il sito.</p>
`,
  dopoLaTabella: `
<h2>Gestire i cookie dal browser</h2>
<p>Puoi anche cancellare o bloccare i cookie dalle impostazioni del browser (<a href="https://support.google.com/chrome/answer/95647?hl=it">Chrome</a>, <a href="https://support.mozilla.org/it/kb/Gestione%20dei%20cookie">Firefox</a>, <a href="https://support.apple.com/it-it/guide/safari/sfri11471/mac">Safari</a>, <a href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09">Edge</a>). Se blocchi i cookie tecnici non potrai accedere all’area riservata.</p>
<h2>Titolare e diritti</h2>
<p>Il titolare è l’Accademia Albertina di Belle Arti di Torino (<a href="mailto:${EMAIL_PRIVACY}">${EMAIL_PRIVACY}</a>); il Responsabile della protezione dei dati risponde a <a href="mailto:${EMAIL_RPD}">${EMAIL_RPD}</a>. Come trattiamo i dati e come esercitare i tuoi diritti è spiegato nell’<a href="/privacy-policy">Informativa privacy</a>.</p>
`,
}

export const NOTE_LEGALI = {
  titolo: 'Note legali',
  sommario:
    'Chi gestisce il sito, valore dei contenuti, riuso di testi e dati, codice sorgente e link esterni.',
  /** Testo che segna la versione nuova (vedi aggiornaInformative). */
  marcatore: 'EUPL 1.2',
  html: `
<p>Ultimo aggiornamento: ${DATA_INFORMATIVE}.</p>

<h2>Chi gestisce il sito</h2>
<p>Il sito è dell’Accademia Albertina di Belle Arti di Torino, ${CONTATTI.indirizzo.join(', ')}, codice fiscale ${CONTATTI.codiceFiscale}, PEC <a href="mailto:${CONTATTI.pec}">${CONTATTI.pec}</a>, che ne cura i contenuti.</p>

<h2>Valore dei contenuti</h2>
<p>Le pagine del sito informano su corsi, servizi e attività dell’Accademia. Hanno valore legale solo gli atti pubblicati nell’<a href="${PERCORSI.albo}">Albo online</a> (articolo 32 della legge 69/2009) e i documenti ufficiali allegati, che prevalgono in caso di differenze con il testo delle pagine. Facciamo il possibile perché le informazioni siano corrette e aggiornate: se trovi un errore, <a href="${PERCORSI.segnalaProblema}">segnalalo</a>.</p>

<h2>Riuso di testi e dati</h2>
<p>Dati e documenti pubblicati per obbligo di legge, in particolare in <a href="${PERCORSI.trasparenza}">Amministrazione trasparente</a>, sono dati aperti: puoi riutilizzarli liberamente citando la fonte (“Accademia Albertina di Belle Arti di Torino”) e senza alterarne il senso (articolo 7 del D.lgs. 33/2013 e articolo 52 del Codice dell’amministrazione digitale).</p>
<p>Fotografie, immagini, video, opere di studenti e docenti, il logo e lo stemma dell’Accademia restano dei rispettivi autori e titolari: per usarli serve un’autorizzazione, da chiedere a <a href="mailto:${CONTATTI.peo}">${CONTATTI.peo}</a>.</p>

<h2>Codice sorgente</h2>
<p>Il sito è software libero, sviluppato dall’Accademia: il codice è pubblico su <a href="https://github.com/accademia-albertina/piattaforma">GitHub</a> con licenza EUPL 1.2, riutilizzabile da altre pubbliche amministrazioni (articolo 69 del Codice dell’amministrazione digitale).</p>

<h2>Accesso all’area riservata</h2>
<p>All’area riservata si accede con l’account Google istituzionale (@albertina.academy), che è personale: non condividerlo e segnala subito ai Servizi informatici un accesso che non riconosci. Non è consentito usare il sito per aggirarne le protezioni, sovraccaricarlo o raccogliere dati personali altrui.</p>

<h2>Link ad altri siti</h2>
<p>Il sito rimanda anche a siti di altri enti e servizi (Ministero, Isidata, social network). Non ne controlliamo i contenuti né il modo in cui trattano i dati: valgono le loro condizioni e informative.</p>

<h2>Disponibilità del servizio</h2>
<p>Il sito può restare irraggiungibile per pochi minuti durante gli aggiornamenti o per guasti; lo stato attuale e gli ultimi disservizi sono nella pagina <a href="/stato">Stato del sito</a>. In quei casi fanno fede le scadenze indicate negli atti ufficiali.</p>

<h2>Privacy, cookie e accessibilità</h2>
<p>Come trattiamo i dati personali è spiegato nell’<a href="/privacy-policy">Informativa privacy</a>, l’uso dei cookie nella <a href="/cookie-policy">Cookie policy</a>. Per l’accessibilità del sito vedi la <a href="/dichiarazione-accessibilita">Dichiarazione di accessibilità</a>; puoi segnalare un problema di accessibilità dalla pagina <a href="/segnalazioni-di-accessibilita">Segnalazioni di accessibilità</a>.</p>

<h2>Legge applicabile</h2>
<p>Queste note e l’uso del sito sono regolati dalla legge italiana. Possono cambiare con i servizi del sito: la data dell’ultimo aggiornamento è in alto.</p>
`,
}
