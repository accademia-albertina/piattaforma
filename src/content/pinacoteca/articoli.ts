import type { StaticImageData } from 'next/image'

import acquerello from '@/assets/pinacoteca/articoli/acquerello.webp'
import restauro from '@/assets/pinacoteca/articoli/restauro.webp'
import type { Mostra } from '@/lib/mostre'

/**
 * Mostre, eventi e approfondimenti, ripresi dagli articoli del sito attuale (2026-12-23).
 * Nel corpo: «## » apre un titolo, «- » una voce di elenco, _corsivo_ e [link](indirizzo).
 */
export type Evento = Mostra & {
  slug: string
  tipo: 'mostra' | 'evento'
  corpo: string[]
  immagine?: StaticImageData
  alt?: string
}

export type Approfondimento = {
  slug: string
  titolo: string
  testo: string
  corpo: string[]
  immagine?: StaticImageData
  alt?: string
  /** Video YouTube, caricati solo al clic. */
  video?: string[]
}

export const EVENTI: Evento[] = [
  {
    slug: 'rivelazioni-e-confronti',
    tipo: 'mostra',
    titolo: 'Rivelazioni e confronti',
    testo:
      'Un dipinto seicentesco del Sassoferrato, ospite d’onore, a confronto con una tela dello stesso autore di proprietà dell’Albertina.',
    inizio: '2026-06-18',
    fine: '2026-12-08',
    corpo: [
      'La mostra è visitabile tutti i giorni, tranne il mercoledì, prorogata fino all’8 dicembre 2026. Grazie alla collaborazione con la Fondazione Genta Giandomenico ETS un prezioso dipinto seicentesco del Sassoferrato è l’ospite d’onore della nostra Pinacoteca, confrontandosi con un’altra significativa tela dello stesso autore, di proprietà dell’Albertina. Una nuova occasione di valorizzazione per il grande patrimonio storico artistico dell’Accademia di Belle Arti di Torino che svela al pubblico, in contemporanea, l’esito di nuovi significativi restauri, esponendo dipinti e disegni solitamente inaccessibili. Tra questi i preziosi disegni seicenteschi di Nicolas Lagneau, dono del re Carlo Alberto alla sua Accademia, e una interessante scoperta sulla pittura del Novecento che vede protagonista Enrico Thovez.',
      'Questa collaborazione prende vita dalla convinzione condivisa che ogni opera conservata, anche quando lontana dall’esposizione permanente, continui a custodire una storia, un’emozione, una testimonianza preziosa del passato. Veri e propri “tesori nascosti” che meritano di essere nuovamente scoperti, osservati e vissuti. Attraverso Rivelazioni e Confronti, dipinti raramente visibili riemergono per dialogare tra loro, creando percorsi di confronto tra artisti, epoche e sensibilità diverse. Ogni esposizione diventa così un’occasione unica di incontro con opere che, per la loro fragilità, rarità o collocazione, difficilmente possono essere ammirate dal pubblico.',
      'La Fondazione Genta Giandomenico sostiene questo progetto con l’obiettivo di promuovere la cultura artistica e contribuire alla valorizzazione del patrimonio artistico e culturale dell’Accademia Albertina, affinché l’arte custodita possa continuare a emozionare, ispirare e appartenere a tutti.',
      'Il progetto riguardante il Sassoferrato si avvale inoltre della collaborazione della Steven and Natalie Maksin Family Collection di Las Vegas (Nevada, USA), realtà impegnata nella promozione e nella conservazione del patrimonio artistico internazionale, e del contributo scientifico dello storico dell’arte Andrea Donati, che cura l’approfondimento storico-critico e il dialogo tra le opere esposte.',
      'L’iniziativa rappresenta un esempio virtuoso di cooperazione tra istituzioni culturali, collezionismo privato e ricerca storico-artistica, accomunati dall’obiettivo di rendere accessibile e condiviso un patrimonio che appartiene alla memoria e alla cultura di tutti.',
      '## Crediti',
      '- Accademia Albertina di Belle Arti: Giovanni Quaglia, presidente; Salvo Bitonti, direttore',
      '- Allestimento coordinato da Enrico Zanellati, conservatore',
      '- Fondazione Genta Giandomenico: Gianmarco Genta, presidente',
      '- Confronto dedicato al Sassoferrato a cura di Andrea Donati',
      '- Con il sostegno di Steven and Natalie Maksin Family Collection, Las Vegas, Nevada',
      '## Biglietto',
      'La mostra è compresa nel biglietto della Pinacoteca.',
    ],
  },
  {
    slug: 'oscar-piattella-il-respiro-della-luce',
    tipo: 'mostra',
    titolo: 'Oscar Piattella. Il respiro della luce',
    testo: 'Le opere del maestro della vetrata del Santuario di Nostra Signora della Salute.',
    luogo: 'Sale 11 e 12',
    inizio: '2026-10-29',
    fine: '2026-12-08',
    corpo: [
      'Le opere allestite alla Pinacoteca Albertina vi aspettano dal 29 ottobre all’8 dicembre 2026, nelle sale 11 e 12. La mostra si connette alla monumentale vetrata realizzata da Oscar Piattella per l’abside del Santuario di Nostra Signora della Salute di Torino, al centro di un Progetto Speciale di Artissima 2026. Un’opera permanente del 1992, alta 17 metri di 170 mq di superficie, composta da circa 13.000 tessere di vetro soffiato, viene riscoperta attraverso luce, paesaggio sonoro, performance e percezione olfattiva. Il progetto proseguirà nella programmazione di Luci d’Artista 2026-27. In occasione di Artissima 2026, una delle opere monumentali meno conosciute di Oscar Piattella (Pesaro, 1932 – Urbino, 2023) diviene il centro di un intervento site-specific che porta la ricerca dell’artista fuori dagli spazi della fiera e dentro il patrimonio storico e spirituale della città.',
      'La ricerca di Oscar Piattella, le cui radici sono nel disegno e nella scansione architetturale, trova nel 1958 una matura espressione nel ciclo de _I Muri_, che evoca le barriere contro le libertà dell’uomo. Da quella stagione prende corpo un’indagine incessante sul rapporto tra materia e luce. L’artista scandaglia la materia per liberare la luce in essa racchiusa nelle superfici pittoriche attraverso una continua sperimentazione di materiali, strutture e colori, sino ad approdare a una dimensione sempre più spirituale e cosmica che nella monumentale abside vetrata di Torino ha una delle sue massime espressioni.',
      '_Il respiro della luce_, Progetto Speciale di Artissima 2026, patrocinato da Ministero della Cultura e Città di Torino, nasce intorno alla grande abside vetrata policroma che Piattella realizzò nel 1992 per il Santuario di Nostra Signora della Salute di Torino.',
      'L’opera, nel luogo per il quale fu concepita oltre trent’anni fa viene riscoperta e riletta attraverso un dispositivo di luce, suono e performance pensato specificamente per la sua architettura. Artissima diventa, così, l’occasione per riportare all’attenzione del pubblico una presenza rilevante e ancora poco conosciuta dell’arte italiana del secondo Novecento nel patrimonio della città.',
      'Alta 17 metri e sviluppata su una superficie complessiva di 170 metri quadrati, la vetrata è composta da circa 13.000 tessere di vetro soffiato a bocca di differenti tonalità, distribuite in 172 pannellature variamente sagomate. Piattella la ideò e disegnò a grandezza naturale nel corso di due anni di lavoro, avvalendosi, nei laboratori Gibo di Verona, di modelli tridimensionali realizzati per sezioni in scala 1:1, sui quali venne progressivamente definita la complessa trama destinata a essere tradotta in vetro.',
      'Piattella concepì l’abside come una grande architettura simbolica della luce. Dal basso si innalza una massa cromatica dominata dai rossi e dagli aranci, evocazione della dimensione umana e terrena; più in alto la composizione si apre in profondi campi di blu, immagine di un cosmo in continuo divenire; nella parte sommitale si dissolve infine in una costellazione luminosa di gialli e verdi, allusione alla dimensione del divino. L’umano, il cosmico e il divino costituiscono i tre momenti di una narrazione affidata alla luce, elemento centrale nell’intero percorso artistico di Piattella.',
      'Alla base dell’abside, l’urna che custodisce il corpo di san Leonardo Murialdo (Torino, 1828-1900) radica lo spazio nel tempo della devozione e della memoria. Sopra di essa la cosmologia cromatica di Piattella si sviluppa verticalmente, dalla dimensione terrena verso quella cosmica e divina.',
      '## Un’esperienza serale di luce e suono',
      '_Il respiro della luce_ nasce dalla possibilità di osservare quest’opera in una condizione percettiva completamente diversa.',
      'Nelle ore del tardo pomeriggio e serali, quando il Santuario è immerso nella penombra, la grande vetrata verrà retroilluminata facendo emergere dall’oscurità la profondità della trama cromatica e la struttura simbolica immaginate dall’artista. La luce non illumina semplicemente l’opera dall’esterno, ma sembra affiorare dalla composizione stessa, trasformando l’abside in una presenza luminosa sospesa nello spazio. Alla luce si unisce un paesaggio sonoro diffuso, costruito attraverso frequenze profonde, armonici e vibrazioni lente che si propagano nella navata. Il suono non agisce come accompagnamento spettacolare, ma come campo acustico capace di dilatare la percezione dello spazio e del tempo, accompagnando il visitatore dalla penombra verso la grande fonte luminosa.',
      'In questa relazione tra materia e luce si inserisce _Lontano Cielo Vicino_, allestimento multimediale e performance di Raffaele Lorenzo Ricciardi, Francesca Cinalli, Paolo De Santis, Teresa Priano che andrà in scena il 28 e 29 ottobre e il 7, 14, 19, 21 e 28 novembre alle ore 19:00 e il 30 e 31 ottobre alle ore 21:00.',
      'Un’azione performativa site-specific per indagare la soglia tra il divino e l’umano, tra quello che è lontano e quello che è vicino, in risonanza con la luce e la materia della vetrata policroma di Nostra Signora della Salute di Oscar Piattella. La danza e il sound design si fanno mediatori di un’astrazione, traducendo in movimento e suono la vibrazione cromatica dell’opera. La scena è immersa in tutte le sfumature del blu, e si nutre di un’alchimia tra corpi visibili e corpi invisibili che esplorano la verticalità del sacro e la lontananza del cosmo attraverso una piccola e umana ritualità. Il cielo si divide in tanti piccoli pezzettini e quattro astronauti ne esplorano i frammenti.',
      '## Artissima – Luci d’Artista – Accademia e Pinacoteca Albertina',
      'L’intervento concepito per Artissima non si conclude con i giorni della fiera. L’abside retroilluminata, accompagnata dal paesaggio sonoro appositamente creato, entra nella programmazione di Luci d’Artista 2026-27, prolungando nel tempo la riscoperta dell’opera e il suo rapporto con Torino fino al 10 gennaio 2027. Alcune opere di Oscar Piattella inoltre, saranno esposte alla Pinacoteca Albertina e saranno oggetto di specifici laboratori dell’Accademia Albertina di Belle Arti rivolti sia al pubblico sia agli allievi, offrendo un’ulteriore occasione di confronto diretto con la ricerca dell’artista e con i temi della materia, della luce e dello spazio che ne attraversano l’opera e innervano la superficie dell’abside. A questo proposito è in programma per il 19 novembre alle ore 17:15 conferenza “Il respiro della luce” con i curatori del progetto Aldo Iori e Alberto Mazzacchera. Lo stand istituzionale dell’Archivio Oscar Piattella e della Città di Torino all’interno di Artissima 2026 si dispiega nei quattro capitoli che compongono il progetto generale Risonanze, dedicato appunto ad Oscar Piattella. La parete di fondo dello stand, attraverso un grande schermo, con un video in loop, è focalizzata sulla grande abside vetrata. Tale articolazione progettuale in Torino costruisce una presenza diffusa dell’artista nella città mettendo in relazione fiera, patrimonio storico, istituzione museale e formazione artistica.',
      '## Il secondo capitolo di Risonanze',
      '_Il respiro della luce_ costituisce il secondo capitolo di Risonanze. Un itinerario d’arte contemporanea nel patrimonio storico italiano, progetto itinerante promosso dall’Archivio Oscar Piattella ETS che è partito da Bologna nel 2025, arriva a Torino e proseguirà nel 2027 al Vittoriale degli Italiani e Padova nel 2028. Risonanze nasce dalla convinzione che l’arte contemporanea possa instaurare con il patrimonio storico una relazione che vada oltre la semplice presenza delle opere in uno spazio. Ogni intervento prende forma a partire dall’identità del luogo che lo accoglie — dalla sua storia, dalla sua architettura, dalle sue stratificazioni artistiche e simboliche — per costruire un’esperienza specifica e non replicabile. La pittura di Piattella diviene così uno strumento attraverso il quale tornare a interrogare materia, luce, spazio, memoria e dimensione spirituale. Dopo Bologna (Art City – Arte Fiera 2025), dove il primo capitolo del progetto aveva posto al centro la memoria della materia, Torino individua nella luce il principio generatore di una nuova esperienza.',
    ],
  },
  {
    slug: 'world-press-photo',
    tipo: 'mostra',
    titolo: 'World Press Photo',
    testo: 'I risultati del 69° concorso internazionale di fotogiornalismo.',
    luogo: 'Rotonda dell’Accademia Albertina',
    fine: '2026-12-13',
    href: 'https://www.worldpressphototorino.it/',
    corpo: [
      'Fino al 13 dicembre 2026, la Rotonda dell’Accademia Albertina ospita la mostra che presenta i risultati del 69° World Press Photo Contest, il prestigioso concorso internazionale organizzato dalla World Press Photo Foundation, punto di riferimento del fotogiornalismo mondiale dal 1955. Ogni anno il concorso premia i migliori fotografi professionisti e documentaristi che, attraverso immagini di straordinaria forza narrativa, raccontano gli eventi, le sfide e le trasformazioni che hanno segnato l’anno precedente.',
    ],
  },
  {
    slug: 'la-musica-della-luce',
    tipo: 'evento',
    titolo: 'La musica della luce',
    testo:
      'Laboratorio musicale per famiglie con bambini da 0 a 6 anni, tra i dipinti di Oscar Piattella.',
    inizio: '2026-11-08',
    fine: '2026-11-08',
    corpo: [
      'Al mattino di domenica 8 novembre 2026 vi aspettiamo per un affascinante laboratorio musicale per famiglie con bambini e bambine da 0 a 6 anni.',
      'Nel mese dell’Arte Contemporanea, con l’accensione delle Luci d’Artista, il tradizionale laboratorio musicale per i bambini e le bambine zero-sei anni si veste dei colori della luce. I meravigliosi dipinti di Oscar Piattella, da poco arrivati quali ospiti d’onore della Pinacoteca Albertina, si mettono in dialogo con la musicista e didatta Gabriella Perugini.',
      'Luce e colori saranno i protagonisti del laboratorio, dando vita a un’orchestra creativa in cui immagini, suoni e movimento si intrecciano. Anche i più piccoli saranno immersi in un’atmosfera suggestiva, dove l’incontro tra arte e musica stimolerà la curiosità, la percezione e la libera espressione, trasformando l’esperienza in un momento di scoperta e meraviglia.',
      '## Orari',
      '- Ore 10: da 0 a 2 anni, durata 45 minuti',
      '- Ore 11: da 3 a 6 anni, durata 60 minuti',
      '## Costo',
      '- 15 € per famiglia: un bambino e i suoi accompagnatori',
      '- 5 € per ogni altro bambino della stessa famiglia',
      '- Più il biglietto d’ingresso: intero 10 €, ridotto 8 €, gratuito fino ai 6 anni e con Abbonamento Musei o Passaporto Culturale',
      '## Prenotazione',
      'Obbligatoria: [pinacoteca.albertina@coopculture.it](mailto:pinacoteca.albertina@coopculture.it), [011 0897370](tel:+390110897370), tutti i giorni dalle 10 alle 18 tranne il mercoledì.',
    ],
  },
  {
    slug: 'workshop-di-pittura-per-adulti',
    tipo: 'evento',
    titolo: 'Pittura per adulti, a novembre',
    testo:
      'Workshop di acquerello e di pittura a olio davanti alle opere, massimo sei partecipanti.',
    inizio: '2026-11-08',
    fine: '2026-11-23',
    corpo: [
      'I workshop di novembre di pittura ad acquerello e a olio.',
      '## Acquerello',
      'In questo workshop artistico potrete scoprire la pittura ad acquerello, la scelta del colore e la conoscenza di supporti e pennelli. Le opere esposte presso la Pinacoteca Albertina, unite al materiale iconografico selezionato dagli insegnanti, saranno il modello con il quale confrontarsi per mettersi facilmente alla prova.',
      '- Nove ore, in tre appuntamenti dalle 10 alle 13',
      '- Domenica 8, 15 e 22 novembre, oppure lunedì 9, 16 e 23 novembre',
      '- 130 €, oppure 110 € con Abbonamento Musei',
      '- Massimo 6 partecipanti',
      '## Olio',
      'In questo workshop artistico potrete scoprire la pittura ad olio, la tecnica delle velature, la preparazione della tavolozza e del supporto. Le opere esposte presso la Pinacoteca Albertina, unite a materiale iconografico selezionato dagli insegnanti, saranno il modello con il quale confrontarsi per mettersi facilmente alla prova.',
      '- Dodici ore, in tre appuntamenti dalle 14 alle 18',
      '- Domenica 8, 15 e 22 novembre, oppure lunedì 9, 16 e 23 novembre',
      '- 150 €, oppure 130 € con Abbonamento Musei',
      '- Massimo 6 partecipanti',
      '## Materiali e prenotazione',
      'Materiali a carico dei partecipanti, da acquistare presso colorifici o negozi di belle arti solo al momento della conferma dell’attivazione del workshop.',
      'Informazioni e prenotazioni: [pinacoteca.albertina@coopculture.it](mailto:pinacoteca.albertina@coopculture.it), [011 0897370](tel:+390110897370), tutti i giorni dalle 10 alle 18 tranne il mercoledì.',
    ],
    immagine: acquerello,
    alt: 'Una mano dipinge ad acquerello una figura in abiti rossi, accanto a una tavolozza',
  },
]

export const APPROFONDIMENTI: Approfondimento[] = [
  {
    slug: 'esau-e-giacobbe-un-restauro',
    titolo: 'Esaù e Giacobbe: le fasi di un restauro',
    testo: 'Come il restauro ha portato ad attribuire a Francesco Bassano una tela dei depositi.',
    immagine: restauro,
    alt: 'Una restauratrice in guanti e camice lavora sulla superficie del dipinto',
    corpo: [
      '## Il soggetto',
      'Il dipinto raffigura un soggetto biblico: _Esaù vende la primogenitura a Giacobbe_, uno degli episodi centrali della _Storia di Isacco_, tratto dall’Antico Testamento (Genesi 25, 29-34). Esaù e Giacobbe erano gemelli, figli del patriarca Isacco e di Rebecca. La coppia, impossibilitata a generare, aveva a lungo pregato Dio per avere una discendenza. Esaù, abile cacciatore, era il preferito di Isacco: ciò scatenò le invidie e le gelosie di Giacobbe, che era invece il preferito della madre. Un giorno, rientrato da una battuta di caccia, Esaù trovò il fratello intento a cucinare una minestra di lenticchie. Alla richiesta di poterne avere un piatto, Giacobbe pretese in cambio la primogenitura. Stremato dalla fame, Esaù accettò perdendo così i suoi privilegi e i diritti di precedenza sul fratello. Questo abile stratagemma fu congegnato da Giacobbe insieme alla madre Rebecca per ingannare l’ormai anziano Isacco. Indossato il vello di una pecora, per imitare la villosità del fratello, Giacobbe si recò dal padre il quale, a causa della sua cecità, lo scambiò per Esaù impartendogli così la sua benedizione.',
      'Il dipinto si concentra sul momento più drammatico della storia: al lume di una fioca candela, all’interno di un ambiente domestico di cui si intravedono un tavolo e alcuni utensili, Giacobbe porge una scodella al fratello affamato che ha appena rinunciato ai suoi diritti di primogenito.',
      '## L’attribuzione',
      'In occasione delle ricerche condotte per il _Repertorio dei dipinti veneti nelle chiese e nei musei di Torino (XVI-XVIII secolo)_ è stato possibile circoscrivere in maniera più convincente la paternità del dipinto, conservato nei depositi della Pinacoteca dell’Accademia Albertina. All’ingresso nelle collezioni del museo, esso era genericamente assegnato a “scuola milanese”. Tale indicazione fu poi corretta da Noemi Gabrielli nel 1933 in favore della bottega di Jacopo Bassano, attribuzione accolta dalla critica successiva e ribadita dai cartigli apposti sul retro del telaio. Sotto uno di questi, durante il recente restauro, è emersa una scritta lacunosa, redatta ad inchiostro su legno, nella quale si legge: «luchese…del…scolare».',
      'Fondamentale per lo studio dell’opera è stato il recente restauro che ha rimosso lo strato di vernice alterata, permettendo una corretta lettura dei valori cromatici e luministici, a seguito della quale è stata proposta l’attribuzione a Francesco Bassano (Bassano del Grappa, 1549 – Venezia, 1592), figlio primogenito di Jacopo e fratello maggiore di Leandro e Gerolamo che, insieme a questi, si era formato nella bottega paterna.',
      'La tela torinese deriva infatti, sia dal punto di vista della composizione che dello stile, da un dipinto di medesimo soggetto conservato presso il Musée Baron Gérard di Bayeux (inv. Po173). Il dipinto francese, di maggiori dimensioni (89.5 x 128.3 cm) rispetto a quello qui schedato e databile all’ultimo quarto del Cinquecento, è certamente riconducibile a Francesco grazie alla firma apposta in alto a sinistra («FRANC.us BASS.is/FACIEBAT»).',
      'Nella tela di Bayeux il soggetto biblico non si limita a illustrare la vendita occorsa tra i due fratelli, ma è ampliato includendo anche l’anziano Isacco, al margine sinistro, e Rebecca, che sopraggiunge alle spalle dei figli con un altro piatto di minestra in mano. Anche l’ambiente domestico in cui si svolge la scena è descritto con maggiore accuratezza, che rispecchia in pieno la capacità della bottega dei Bassano di rileggere le storie sacre in chiave personale, calando gli episodi all’interno di ambientazioni quotidiane. L’episodio avviene dunque in una cucina dove sono esposti in bella vista piatti e stoviglie nonché la cacciagione, elemento iconografico che allude all’abilità di Esaù nella caccia. Anche in questo caso la scena avviene a lume di candela.',
      'I Bassano, soprattutto Jacopo, erano specializzati nella raffigurazione di scene notturne, in particolare tratte dalla _Passione di Cristo_. Questi ‘notturni’ conobbero una grande diffusione presso i collezionisti ma anche presso gli altri pittori, che spesso li presero a modello. Ad esempio gli studi hanno rilevato come il fiammingo Hendrick ter Brugghen, per realizzare un _Esaù che vende la primogenitura_, abbia liberamente rielaborato proprio una delle molte versioni del dipinto di Bayeux.',
      'L’alta qualità dell’esemplare di Bayeux, nonché la presenza della firma di Francesco Bassano, lasciano intendere che questa sia la prima versione da cui discendono numerose copie e repliche, tra cui quella di Torino. È quindi probabile che sia stato Francesco a introdurre questo soggetto all’interno dell’attiva e prolifica bottega dei Bassano, codificando forse un prototipo paterno. Nella biografia di Jacopo Bassano, Carlo Ridolfi ricorda infatti un «Esaù, che vendeva al fratello Giacob la primagenitura per una scodella di Lente». Un dipinto di soggetto simile è registrato anche nell’inventario dei beni del pittore, stilato nel 1592: «71. Un altro quadretto di notte di Giacob ed Esaù, di quarti tre per ogni verso: in circa».',
      'Sicuramente si trattò di un tema di ampio successo come testimoniano i numerosi esemplari sparsi tra i musei e le collezioni private di tutto il mondo. Tra le repliche prodotte nell’ambito della bottega se ne segnala una al Musée des Beaux-Arts di Caen assegnata a Francesco Bassano e una in collezione privata attribuita al fratello minore, Gerolamo: entrambe riprendono la composizione intera del dipinto di Bayeux. Ancora più diffusi sembrano essere gli esemplari che semplificano la tela francese, riducendo la narrazione alle sole due figure di Esaù e Giacobbe. Oltre al dipinto presso l’Accademia Albertina se ne conoscono almeno altre cinque versioni, di qualità e fattura diverse. Tra queste il dipinto torinese, in seguito al restauro, sembra presentare una qualità tale da poter sostenere il nome di Francesco Bassano.',
      '## La collezione Mossi di Morano',
      'La tela entrò nelle collezioni dell’Accademia nel 1828, insieme ad un _pendant_ oggi disperso rappresentante l’_Annunciazione_. Entrambe le opere erano parte del cospicuo lascito, costituito da 202 dipinti, databili tra Quattrocento e Settecento, che erano appartenuti al casalese Monsignor Vincenzo Maria Mossi di Morano (1752-1829), vescovo di Vercelli e persona vicina alla corte dei Savoia.',
      'In realtà non sappiamo ricostruire con certezza la formazione della collezione del vescovo casalese, nel 1828 destinata «all’istruzione dei giovani inclinati alla bell’arte del disegno e della pittura», ma con buona probabilità gran parte dei quadri va ricondotta agli interessi del fratello del vescovo, tal Tommaso Ottavio Maria (1747-1802), viaggiatore appassionato e mecenate d’arte, committente di diverse iniziative artistiche e architettoniche per la città di Casale, morto senza discendenza, dopo aver nominato suo erede universale proprio il fratello Vincenzo Maria Mossi, donatore dell’Albertina. Oltre a questi, una parte della collezione Mossi di Morano è da ricondursi ad un altro avo, Francesco Giovanni Tommaso (1669-1742), gentiluomo di camera di Vittorio Amedeo II e di Carlo Emanuele III, e, per conto di quest’ultimo sovrano, ambasciatore straordinario a Venezia. Il suo testamento redatto il 28 giugno 1710 e aperto il 18 gennaio 1743, oggi conservato presso la Biblioteca Reale di Torino, elenca sommariamente i 270 dipinti posseduti dall’ambasciatore sabaudo che a loro volta erano stati in parte ereditati da uno zio morto nel 1702.',
      'Le descrizioni spesso generiche non consentono di identificare facilmente i dipinti veneti ora in Pinacoteca Albertina, tra questi l’Esaù; si ritrova, invece, «una cucina con varij uomini, e donne» attribuita «al Bassano, o sul suo fare», ossia la tela seicentesca avente come soggetto un assemblaggio di figure e motivi desunti dalle opere di Jacopo Bassano e in particolare dal _Grande Mercato_ della Galleria Sabauda (inv. 432).',
      '## Il restauro',
      'Il dipinto è stato restaurato dalla dott.ssa Giulia Rollo tra maggio 2023 e aprile 2024, nell’ambito di un progetto internazionale organizzato dal Getty Conservation Institute e denominato _Conserving Canvas,_ che ha visto coinvolti il C2RMF (_Centre de Recherche et de Restauration des Musées de France_) e la Pinacoteca Albertina di Torino. Il restauro è stato sostenuto economicamente dall’Associazione Amici dell’arte e dell’antiquariato e da un finanziamento del Getty stesso.',
      'Durante lo studio preliminare sul dipinto che ha preceduto la realizzazione dell’intervento, è stato possibile rilevare un precedente e antico restauro, probabilmente antecedente al 1828 (anno di ingresso nella collezione dell’Accademia a seguito della donazione Mossi), che aveva previsto l’esecuzione di una foderatura, con l’apposizione di un supporto ausiliario simile alla tela originale.',
      'Il supporto tessile originale del dipinto si presentava quindi molto infragilito e indurito, e le due tele presenti apparivano tra loro deadese, con ampie porzioni distaccate. La precedente operazione di foderatura aveva poi lasciato compromesse diffuse zone della superficie pittorica, che presentavano ampi segni caratterizzati da un andamento ortogonale e causati dalla pressione applicata sul dipinto durante l’incollaggio della tela ausiliaria.',
      'Durante il recente restauro si è proceduto a rimuovere la vecchia foderatura, riappianare il dipinto, quindi foderarlo nuovamente con la tecnica del “reintoilage mixte”. Tale tecnica, inedita in Italia, è stata realizzata in collaborazione con il restauratore francese Ludovic Roudet, l’esperto incaricato dal C2RMF di seguire il progetto, e si basa principalmente sull’impiego di adesivi di natura diversa per garantire una maggiore durabilità della foderatura nel tempo.',
      'La pulitura dell’opera ha messo in luce una superficie molto segnata dall’azione di puliture precedentemente condotte sul dipinto, come dimostra la presenza di diffuse abrasioni che interessavano gli strati pittorici. Le poche lacune presenti sono state poi stuccate e quindi integrate cromaticamente con velature ad acquerello e successivamente con i colori a vernice. Con la verniciatura finale dell’opera si è concluso l’intervento di restauro.',
      'Testo di Francesca Romana Gaja, Giulia Rollo ed Elisabetta Silvello.',
    ],
  },
  {
    slug: 'le-tecniche-dell-incisione',
    titolo: 'Le tecniche dell’incisione',
    testo: 'Due video sulla storia delle tecniche incisorie.',
    corpo: [],
    video: ['sZF_gHVpUcQ', 'mXTThtEys78'],
  },
]
