/**
 * Dichiarazione di accessibilità del sito e pagina “Segnalazioni di accessibilità” (2026-12-22).
 * La struttura segue il modello AgID (Decisione UE 2018/1523 e Linee guida AgID sull'accessibilità
 * degli strumenti informatici): impegno, stato di conformità, contenuti non accessibili, redazione,
 * feedback e recapiti, procedura di attuazione. La dichiarazione ufficiale la compila e la pubblica
 * l'Accademia (il Responsabile per la transizione al digitale) su form.agid.gov.it, entro il
 * 23 settembre di ogni anno: questo testo è la base da riportare lì, e va aggiornato insieme.
 */
import { EMAIL_ACCESSIBILITA_PREDEFINITA } from '@/lib/moduli'
import { PERCORSI, percorsoSegnala } from '@/lib/percorsi'

export const DATA_DICHIARAZIONE = '22 dicembre 2026'
export const DATA_RIESAME = '23 dicembre 2026'

export const PERCORSO_DICHIARAZIONE = 'dichiarazione-accessibilita'
export const PERCORSO_SEGNALAZIONI = 'segnalazioni-di-accessibilita'

/** Modulo “Segnala un problema” già impostato su “Accessibilità”. */
export const LINK_SEGNALA_ACCESSIBILITA = percorsoSegnala(null, 'accessibilita')

const DIFENSORE_CIVICO = 'https://www.agid.gov.it/it/il-difensore-civico-il-digitale'

export const DICHIARAZIONE = {
  titolo: 'Dichiarazione di accessibilità',
  sommario:
    'Quanto è accessibile il sito, cosa non lo è ancora e come chiedere aiuto o segnalare un problema.',
  html: `
<p>L’Accademia Albertina di Belle Arti di Torino si impegna a rendere il proprio sito web accessibile, conformemente alla Legge 9 gennaio 2004, n. 4, come modificata dal Decreto legislativo 10 agosto 2018, n. 106, che recepisce la Direttiva (UE) 2016/2102.</p>
<p>La presente dichiarazione si applica al sito istituzionale dell’Accademia, comprese l’area riservata a studenti e personale e il pannello di gestione dei contenuti.</p>

<h2>Stato di conformità</h2>
<p>Questo sito è <strong>parzialmente conforme</strong> ai requisiti previsti dall’allegato A alla norma UNI CEI EN 301549:2021 (WCAG 2.1, livello AA), in ragione dei casi di non conformità elencati di seguito.</p>
<p>La verifica automatica ha compreso anche i nuovi criteri delle WCAG 2.2, che la versione 4.1.1 della norma EN 301549 renderà obbligatori dopo la pubblicazione nella Gazzetta ufficiale dell’Unione europea.</p>

<h2>Contenuti non accessibili</h2>
<h3>Casi di non conformità</h3>
<ul>
<li><strong>Documenti PDF.</strong> Molti documenti pubblicati negli anni (bandi, verbali, moduli, atti dell’Albo e dell’Amministrazione trasparente) sono scansioni o file senza struttura: un lettore di schermo può non leggerli, o leggerli senza titoli e tabelle. I documenti nuovi vengono pubblicati, quando possibile, anche come testo nella pagina, oltre che in PDF. Se ti serve un documento in formato accessibile puoi chiederlo con il <a href="${LINK_SEGNALA_ACCESSIBILITA}">modulo di segnalazione</a>.</li>
<li><strong>Video e virtual tour.</strong> I video incorporati da YouTube non sono ancora stati controllati uno per uno: alcuni possono avere solo i sottotitoli generati automaticamente, o non avere l’audiodescrizione. Nel virtual tour le foto a 360 gradi non hanno una descrizione e i pulsanti dentro il tour, fatto con 3DVista, non si raggiungono da tastiera: si può però entrare in ogni ambiente dall’elenco della pagina, girare la vista con le frecce e uscire con la tastiera.</li>
<li><strong>Immagini nei contenuti importati.</strong> Una parte delle immagini arrivate dal vecchio sito ha un testo alternativo poco utile, per esempio il nome del file.</li>
<li><strong>Pannello di gestione.</strong> Alcuni controlli del pannello (i menu a tendina con più scelte e le schede in cima alle schede di modifica) vengono dal sistema di gestione dei contenuti usato, Payload CMS, e non sono ancora pienamente utilizzabili con un lettore di schermo. Il sito corregge in automatico le etichette che mancano; il resto si correggerà con gli aggiornamenti del sistema.</li>
</ul>
<h3>Contenuti che non rientrano nell’ambito della legge</h3>
<ul>
<li>Documenti in formato PDF, Word o Excel pubblicati prima del 23 settembre 2018, salvo quelli necessari per procedure amministrative in corso.</li>
<li>Contenuti di terzi non finanziati né controllati dall’Accademia: la mappa di Google Maps (l’indirizzo è sempre scritto anche come testo), i video ospitati su YouTube e i servizi esterni collegati dal sito, come Isidata per la carriera degli studenti.</li>
</ul>

<h2>Redazione della dichiarazione</h2>
<p>La dichiarazione è stata redatta il ${DATA_DICHIARAZIONE} sulla base di un’<strong>autovalutazione</strong> effettuata direttamente dall’Accademia: verifica con lo strumento axe-core (criteri WCAG 2.1 e 2.2, livelli A e AA) e con lo schermo largo 320 pixel (ingrandimento al 400%) di un campione di circa 200 pagine pubbliche di ogni tipo; verifica con axe-core delle pagine principali dell’area studenti e del pannello; prova da tastiera di menu, ricerca, collegamento al contenuto e virtual tour; controllo dei messaggi di errore dei moduli di contatto e di consegna della tesi. Non è ancora stata fatta una prova completa con un lettore di schermo. I controlli automatici di accessibilità fanno parte delle verifiche eseguite a ogni modifica del codice del sito.</p>
<p>La dichiarazione è stata riesaminata l’ultima volta il ${DATA_RIESAME}. Viene riesaminata almeno una volta l’anno e a ogni cambiamento importante del sito.</p>

<h2>Feedback e recapiti</h2>
<p>Se trovi un contenuto che non riesci a usare, o vuoi ricevere un’informazione o un documento in un formato accessibile, scrivici con il <a href="${LINK_SEGNALA_ACCESSIBILITA}">modulo “Segnala un problema di accessibilità”</a>: indica la pagina, cosa non funziona e lo strumento che usi (per esempio il lettore di schermo o il browser). Le segnalazioni arrivano al Responsabile per la transizione al digitale, che risponde entro 30 giorni.</p>
<p>Puoi scrivere anche direttamente al Responsabile per la transizione al digitale: <a href="mailto:${EMAIL_ACCESSIBILITA_PREDEFINITA}">${EMAIL_ACCESSIBILITA_PREDEFINITA}</a>. Gli altri recapiti dell’Accademia sono nella pagina <a href="${PERCORSI.contatti}">Contatti</a>.</p>

<h2>Procedura di attuazione</h2>
<p>Se non ricevi risposta entro 30 giorni dalla segnalazione, o la risposta non è soddisfacente, puoi rivolgerti al <a href="${DIFENSORE_CIVICO}">Difensore civico per il digitale</a> dell’Agenzia per l’Italia Digitale (AgID), come previsto dall’articolo 3-quinquies della Legge 4/2004.</p>
`,
}

export const SEGNALAZIONI = {
  titolo: 'Segnalazioni di accessibilità',
  sommario:
    'Come segnalare un problema di accessibilità del sito o chiedere un documento accessibile.',
  html: `
<p>L’Accademia Albertina di Belle Arti di Torino vuole che il sito sia usabile da tutte e tutti, anche con il lettore di schermo, la sola tastiera, l’ingrandimento dello schermo o altri strumenti di supporto.</p>
<p>Se una pagina, un modulo o un documento non è accessibile, o se ti serve un’informazione in un altro formato, compila il <a href="${LINK_SEGNALA_ACCESSIBILITA}">modulo “Segnala un problema di accessibilità”</a>. Indica la pagina, cosa non funziona e lo strumento che usi. Puoi allegare uno screenshot, ma non è obbligatorio.</p>
<p>La segnalazione arriva al Responsabile per la transizione al digitale, che risponde entro 30 giorni. Se non ricevi risposta, o la risposta non è soddisfacente, puoi rivolgerti al <a href="${DIFENSORE_CIVICO}">Difensore civico per il digitale</a> dell’AgID.</p>
<p>Questo modulo non serve per i problemi di accesso con l’account istituzionale o per le iscrizioni a corsi ed esami: per quelli c’è la pagina <a href="${percorsoSegnala()}">Segnala un problema</a>.</p>
<p>Cosa è già accessibile e cosa non ancora è spiegato nella <a href="/${PERCORSO_DICHIARAZIONE}">Dichiarazione di accessibilità</a>.</p>
`,
}

/**
 * Frasi della prima versione che dicevano più di quanto era stato verificato (2026-12-23):
 * si correggono nella pagina già creata senza toccare il resto del testo.
 */
export const CORREZIONI_DICHIARAZIONE: readonly (readonly [prima: string, dopo: string])[] = [
  ['"Video."', '"Video e virtual tour."'],
  [
    'riesaminata l’ultima volta il 22 dicembre 2026',
    `riesaminata l’ultima volta il ${DATA_RIESAME}`,
  ],
  [
    'dall’allegato A alla norma UNI EN 301549:2018 (WCAG 2.1, livello AA)',
    'dall’allegato A alla norma UNI CEI EN 301549:2021 (WCAG 2.1, livello AA)',
  ],
  [
    'Il sito è stato progettato e verificato anche sui nuovi criteri delle WCAG 2.2, che',
    'La verifica automatica ha compreso anche i nuovi criteri delle WCAG 2.2, che',
  ],
  [
    'Alcuni video incorporati da YouTube hanno solo i sottotitoli generati automaticamente, che possono contenere errori, e non hanno l’audiodescrizione.',
    'I video incorporati da YouTube non sono ancora stati controllati uno per uno: alcuni possono avere solo i sottotitoli generati automaticamente, o non avere l’audiodescrizione. Nel virtual tour le foto a 360 gradi non hanno una descrizione e i pulsanti dentro il tour, fatto con 3DVista, non si raggiungono da tastiera: si può però entrare in ogni ambiente dall’elenco della pagina, girare la vista con le frecce e uscire con la tastiera.',
  ],
  [
    'Una parte delle immagini delle pagine e degli avvisi pubblicati prima della nuova piattaforma non ha ancora un testo alternativo che ne descriva il contenuto.',
    'Una parte delle immagini arrivate dal vecchio sito ha un testo alternativo poco utile, per esempio il nome del file.',
  ],
  [
    'effettuata direttamente dall’Accademia: verifica automatica di tutte le pagine pubbliche e dell’area riservata con lo strumento axe-core (criteri WCAG 2.1 e 2.2, livelli A e AA) e verifica manuale di navigazione da tastiera, ordine e visibilità del focus, ingrandimento fino al 400% (schermo largo 320 pixel), contrasto dei colori, struttura dei titoli, moduli e messaggi di errore.',
    'effettuata direttamente dall’Accademia: verifica con lo strumento axe-core (criteri WCAG 2.1 e 2.2, livelli A e AA) e con lo schermo largo 320 pixel (ingrandimento al 400%) di un campione di circa 200 pagine pubbliche di ogni tipo; verifica con axe-core delle pagine principali dell’area studenti e del pannello; prova da tastiera di menu, ricerca, collegamento al contenuto e virtual tour; controllo dei messaggi di errore dei moduli di contatto e di consegna della tesi. Non è ancora stata fatta una prova completa con un lettore di schermo.',
  ],
]
