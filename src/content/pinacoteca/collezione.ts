import type { StaticImageData } from 'next/image'

import bagetti from '@/assets/pinacoteca/opere/bagetti.webp'
import cavarozzi from '@/assets/pinacoteca/opere/cavarozzi.webp'
import codazzi from '@/assets/pinacoteca/opere/codazzi.webp'
import defendente from '@/assets/pinacoteca/opere/defendente.webp'
import giampietrino from '@/assets/pinacoteca/opere/giampietrino.webp'
import grosso from '@/assets/pinacoteca/opere/grosso.webp'
import heemskerck from '@/assets/pinacoteca/opere/heemskerck.webp'
import lippi1 from '@/assets/pinacoteca/opere/lippi-1.webp'
import lippi2 from '@/assets/pinacoteca/opere/lippi-2.webp'
import mellin from '@/assets/pinacoteca/opere/mellin.webp'
import piola from '@/assets/pinacoteca/opere/piola.webp'
import preti from '@/assets/pinacoteca/opere/preti.webp'
import procaccini from '@/assets/pinacoteca/opere/procaccini.webp'
import spanzotti from '@/assets/pinacoteca/opere/spanzotti.webp'

/**
 * Le opere della collezione, riprese dal sito attuale della Pinacoteca (2026-12-23) con i soli
 * refusi corretti. Nei testi _così_ è corsivo. Passeranno nel pannello.
 */
export type Quadro = {
  titolo: string
  tecnica: string
  inventario?: string
  /** Assente se la riproduzione non è libera: la scheda resta con il solo testo. */
  immagine?: StaticImageData
  alt?: string
}

export type SchedaAutore = {
  slug: string
  autore: string
  vita: string
  provenienza?: string
  opere: Quadro[]
  testo: string[]
}

export const COLLEZIONE: SchedaAutore[] = [
  {
    slug: 'filippo-lippi',
    autore: 'Filippo Lippi',
    vita: 'Firenze, 1406 – Spoleto, 1469',
    provenienza: 'Collezione Mossi di Morano',
    opere: [
      {
        titolo: 'Sant’Agostino e Sant’Ambrogio',
        tecnica: 'Tempera su tavola, cm 128 × 65',
        inventario: '141',
        immagine: lippi1,
        alt: 'I due santi vescovi in piedi, con mitria, pastorale e ricchi manti verdi e rossi',
      },
      {
        titolo: 'San Gregorio e San Girolamo',
        tecnica: 'Tempera su tavola, cm 130 × 65',
        inventario: '140',
        immagine: lippi2,
        alt: 'Un papa con la tiara legge un libro rosso accanto a un santo barbuto in saio grigio',
      },
    ],
    testo: [
      'Non conosciamo le vicende antiche dei dipinti, forse eseguiti per una sede agostiniana fiorentina, in quanto la prima menzione risale al 1828, quando si trovava nella collezione Mossi di Morano. Si tratta di una tra le più celebri opere della Pinacoteca, pienamente rappresentativa dell’arte di Lippi, uno dei protagonisti del rinascimento fiorentino.',
      'In origine costituivano le due ante laterali di un trittico smembrato in data imprecisata (forse all’epoca delle soppressioni napoleoniche) la cui parte centrale (Madonna in trono col Bambino) è conservata al Metropolitan Museum di New York. Le figure dei quattro dottori della chiesa riempiono lo spazio con maestosa monumentalità, accentuata dalla _gravitas_ dei gesti e delle pose, e sostenute da un disegno rigoroso. Sant’Agostino a sinistra, visto di scorcio mentre si volta verso lo spettatore con lentezza e sguardo intenso, sembra ricavato in una colonna dorica, che l’ombra densa rende in una compiuta tridimensionalità. Ciò testimonia l’attenzione rivolta da Filippo Lippi non solo alla potente volumetria di Masaccio, ma anche alla scultura di Donatello, che abilmente riesce a ‘tradurre’ attraverso il colore e i contrasti di luce e ombra nella fisiologica bidimensionalità del mezzo pittorico. La datazione più verosimile dovrebbe risalire agli anni immediatamente seguenti il 1437-38 per le affinità stilistiche con la _Madonna di Tarquinia_ (Roma, Galleria Nazionale d’Arte Antica) e la Pala Barbadori (Parigi, Louvre), datate proprio a quegli anni.',
    ],
  },
  {
    slug: 'giovanni-martino-spanzotti',
    autore: 'Giovanni Martino Spanzotti',
    vita: 'Casale, 1455 circa – Chivasso, 1528',
    provenienza: 'Casale, chiesa di San Francesco; collezione Mossi di Morano',
    opere: [
      {
        titolo: 'San Francesco, Sant’Agata e un donatore',
        tecnica: 'Tecnica mista su tavola, cm 128 × 60',
        inventario: '127',
        immagine: spanzotti,
        alt: 'Il donatore di profilo in ginocchio, presentato da san Francesco e sant’Agata, con un paesaggio collinare',
      },
    ],
    testo: [
      'Questa bellissima tavola costituiva lo scomparto in basso a sinistra di un grande polittico a sei scomparti (più la predella) commissionato dalla famiglia dal Ponte, smembrato e disperso in varie sedi: la tavola centrale con Sant’Andrea e quella laterale destra con i Santi Caterina d’Alessandria e Sebastiano sono conservati alla Pinacoteca di Brera, i due più piccoli in alto (a sinistra i Santi Nicola da Tolentino e Giovanni battista, a destra i Santi Evasio e Pietro Martire) alla National Gallery di Londra, mentre quello centrale, con l’Adorazione del Bambino si conserva presso una collezione privata. La chiesa e il convento di San Francesco a Casale furono oggetto delle soppressioni napoleoniche e il polittico fu forse smembrato in quell’occasione: da lì il solo pannello con il ritratto del committente potrebbe essere stato acquisito dai Mossi di Morano, come ricordo di famiglia (i dal Ponte erano loro antenati).',
      'Le figure, caratterizzate, specialmente la Sant’Agata, da un colore brillante e luminoso, si stagliano sullo sfondo di paesaggio collinoso con notevole presenza scenica e intensità negli sguardi rivolti allo spettatore, mentre il profilo del committente a sinistra si caratterizza come uno dei più bei ritratti del primo rinascimento piemontese per acutezza d’indagine naturalistica. Spanzotti dà anche prova di muoversi a proprio agio con la prospettiva, come si evince dalla perfetta scansione del magnifico pavimento marmoreo intarsiato.',
    ],
  },
  {
    slug: 'defendente-ferrari',
    autore: 'Defendente Ferrari',
    vita: 'Chivasso, 1480 circa – dopo il 1540',
    provenienza:
      'Biella Piazzo, chiesa di San Domenico, altare maggiore; collezione Mossi di Morano',
    opere: [
      {
        titolo: 'Adorazione del Bambino',
        tecnica: 'Olio su tavola, cm 240 × 130',
        inventario: '218',
        immagine: defendente,
        alt: 'Maria inginocchiata davanti al Bambino, tra santi e architetture, in una cornice dorata',
      },
    ],
    testo: [
      'L’opera, di committenza Gromo di Ternengo e anticamente posta sull’altare maggiore della chiesa di San Domenico a Biella, viene generalmente datata tra il 1496 e il 1500, quindi molto precocemente nell’ambito della lunga carriera di Defendente. Raffigura la Madonna in adorazione del bambino (posto su un lembo del manto, un motivo di origine nordica), con i santi Giovanni Battista, Domenico, Francesco, Stefano e Giacomo; a sinistra è dipinto un santo vescovo. Per la qualità e il perfetto equilibrio compositivo è da considerarsi uno dei più alti raggiungimenti del pittore chivassese e dell’intero Rinascimento in Piemonte. Si tratta di un dipinto estremamente colto e sofisticato dal punto di vista della comunicazione visiva. La scena sacra è ambientata – con perfetta soluzione prospettica – sotto un ampio portico a pianta centrale con decorazioni classicheggianti e prosegue in profondità con una fuga di edifici chiusi in fondo da un bel palazzotto rinascimentale. Il portico, una specie di cappella aperta, sembra in diretto contatto con invenzioni bramantesche forse studiate dal vero, a partire da Santa Maria presso San Satiro a Milano per finire a derivazioni sul tipo dell’Incoronata di Lodi.',
      'La datazione corrente sembra piuttosto alta per un pittore la cui data di nascita secondo la critica recente si deve porre intorno al 1480 se non poco dopo (anche per la presenza in alto di decorazioni classicheggianti con sfingi, di gusto pienamente cinquecentesco), per cui verosimilmente andrà ritardata di qualche anno.',
    ],
  },
  {
    slug: 'giampietrino',
    autore: 'Giovan Pietro Rizzoli detto Giampietrino',
    vita: 'Milano, documentato dal 1495 al 1549',
    opere: [
      {
        titolo: 'Natività',
        tecnica: 'Olio su tela applicata su tavola (trasporto da tavola), cm 202 × 151',
        inventario: '221',
        immagine: giampietrino,
        alt: 'Maria a mani giunte e Giuseppe in ginocchio davanti al Bambino, con un angelo dalle ali colorate',
      },
    ],
    testo: [
      'Il bellissimo dipinto proviene probabilmente dall’Abbazia di Staffarda, insieme all’altra tavola di Giampietrino conservata in Pinacoteca, il _Cristo deriso_. L’opera, che purtroppo ha parecchio sofferto nel corso del tempo, raffigura in primo piano Gesù bambino, adagiato al suolo su un lenzuolino bianco, voltato verso lo spettatore e in atto di benedizione; anche l’angelo a destra, dalle bellissime ali variopinte, si volta verso chi guarda con un lieve sorriso, coinvolgendolo nell’evento sacro; la Vergine e san Giuseppe sono inginocchiati in atto di adorazione del piccolo Gesù.',
      'Sullo sfondo si vede un edificio sorretto da un’elegante colonna classica angolare ma provvisto anche di una rozza tettoia posticcia con un tetto in paglia parzialmente rovinato; sulla parte sinistra della scena si nota una colonna spezzata e sullo sfondo alcuni pastori, con un angelo in volo che reca un cartiglio con l’annuncio della nascita. La figura della Madonna ripropone con alcune varianti quella della Madonna e Santi della Pinacoteca Ambrosiana, a sua volta probabilmente legata a studi di Leonardo per un’_Adorazione dei Magi_, ma la composizione nel suo insieme si avvicina maggiormente alla Natività con due angeli del museo civico di Lugano. L’angelo a destra è una chiara rivisitazione di quello della prima versione della _Vergine delle rocce_ (Parigi, Louvre), evidentemente esemplato su un cartone o su qualche derivazione, visto che alla presumibile data del quadro (anni Trenta del Cinquecento), l’originale vinciano era emigrato in Francia già da parecchio tempo.',
    ],
  },
  {
    slug: 'maarten-van-heemskerck',
    autore: 'Maarten van Heemskerck',
    vita: 'Heemskerck, 1498 – Haarlem, 1574',
    opere: [
      {
        titolo: 'Deposizione nel sepolcro',
        tecnica: 'Olio su tavola, cm 78 × 79',
        immagine: heemskerck,
        alt: 'Il corpo di Cristo sorretto da figure dolenti che riempiono tutta la scena',
      },
    ],
    testo: [
      'Pur nelle non enormi dimensioni, la tavola impressiona per la forza e l’intensa drammaticità che promana dal corpo terreo di Cristo e dalle espressioni della Vergine e delle altre figure che lo circondano. Le figure sono inserite in uno spazio compresso e saturo, e definite da un segno energico e vibrante, quasi tagliente, in rapporto con la scultura michelangiolesca e le figure della volta della Cappella Sistina (il pittore era stato a Roma tra il 1532 e il 1536).',
      'Appartenuto alla collezione Mossi di Morano, il quadro era attribuito ad Andrea Mantegna, fin quando nel 1933 fu riconosciuto al grande pittore olandese Maarten van Heemskerck.',
    ],
  },
  {
    slug: 'bartolomeo-cavarozzi',
    autore: 'Bartolomeo Cavarozzi',
    vita: 'Viterbo, 1587 circa – Roma, 1625',
    opere: [
      {
        titolo: 'Sacra Famiglia',
        tecnica: 'Olio su tela, cm 174 × 130',
        inventario: '107',
        immagine: cavarozzi,
        alt: 'Maria in manto blu con il Bambino in braccio e Giuseppe alle spalle, su fondo scuro',
      },
    ],
    testo: [
      'Questo strepitoso dipinto, vertice della pittura caravaggesca e una delle più importanti opere conservate alla Pinacoteca Albertina, ha un’accertata provenienza genovese: è infatti attestato nel 1706 nelle collezioni dei nobili Saluzzo, da cui viene poi alienato ai Balbi. Intorno al 1823 le figlie di Costantino Balbi cedettero gran parte della collezione avita e fu probabilmente in quell’occasione che il dipinto (insieme ad altri ex Balbi) pervenne a monsignor Mossi di Morano (per le vicende complete si veda Sanguineti, 2005). È possibile che in una fase precedente il quadro provenisse dalla Spagna.',
      'La Madonna e il bambino campeggiano monumentali in primo piano, mentre San Giuseppe è in posizione lievemente arretrata, parzialmente avvolto nell’ombra.',
      'Il profondo naturalismo con cui sono condotte le figure e le stoffe (si noti la luminosità abbacinante del panno che avvolge il bambino, degna di Orazio Gentileschi), memore dei modelli diffusi a Roma dal Merisi, è appena attenuato dalla ricerca di bellezza idealizzata nel volto della Madonna, mentre la posa della Madre e del Figlio rimanda a una chiara suggestione di un classico capolavoro del Cinquecento, la _Madonna della seggiola_ di Raffaello. Si tratta di un primo superamento della totale ortodossia caravaggesca cui Cavarozzi aveva aderito nelle opere più giovanili. Del dipinto esistono numerose varianti autografe e di scuola (cfr. Sanguineti, cit.).',
    ],
  },
  {
    slug: 'giulio-cesare-procaccini',
    autore: 'Giulio Cesare Procaccini',
    vita: 'Bologna, 1574 – Milano, 1625',
    opere: [
      {
        titolo: 'Caino e Abele',
        tecnica: 'Olio su tela, cm 122,5 × 99,5',
        immagine: procaccini,
        alt: 'Caino alza il braccio per colpire Abele, a terra e con la mano tesa',
      },
    ],
    testo: [
      'Siglato “G.C.P.F.” e datato 1623.',
      'La spettacolare tela raffigura uno dei momenti più drammatici dell’Antico Testamento, narrata nel Libro della Genesi 4,1-8: Caino, il primogenito di Adamo ed Eva e quindi primo uomo nato sulla terra, deluso dal fatto che Dio non aveva apprezzato i suoi doni preferendo quelli di Abele, uccide l’ignaro fratello, da considerarsi quindi la prima vittima della storia umana. Giulio Cesare Procaccini, uno dei leaders della pittura milanese nell’età di Federico Borromeo, per questo soggetto forse prende spunto da un Ercole e Caco di Giambologna (questo potrebbe spiegare le torsioni neomanieriste dei corpi e le forti tensioni muscolari di michelangiolesca memoria), pur se lo declina attraverso forti contrasti luministici, tinte fosche (ad accentuare la drammaticità) e una teatralità ormai barocche.',
      'Le figure, colte nel culmine del pathos dell’azione, con una forte rotazione si proiettano infatti dall’interno verso l’esterno della tela, coinvolgendo così emotivamente lo spettatore. Interessante è la proposta di Enrico Zanellati (2015) che nelle pose complesse delle figure ritiene si possa cogliere uno spunto dai trattati di ginnastica che iniziavano a diffondersi dalla seconda metà del Cinquecento (il più noto era quello di Girolamo Mercuriale, 1569).',
      'Si tratta di un’opera della tarda maturità del pittore, paragonabile stilisticamente al Giacobbe e Rachele di Santa Maria di Canepanova a Pavia. Dello stesso soggetto esiste una diversa redazione ascritta agli esordi di Ercole Procaccini il Giovane, nipote di Giulio Cesare, conservata presso il Museo Diocesano di Milano.',
    ],
  },
  {
    slug: 'charles-mellin',
    autore: 'Charles Mellin (attribuito a)',
    vita: 'Nancy, 1597 circa – Roma, 1649',
    opere: [
      {
        titolo: 'Achille riconosciuto alla corte di Licomede',
        tecnica: 'Olio su tela, cm 107 × 162',
        immagine: mellin,
        alt: 'Figure femminili in abiti azzurri e viola attorno ai gioielli, davanti a un drappo rosso',
      },
    ],
    testo: [
      'Il soggetto di questo eccezionale dipinto è tratto dalle vicende di Achille trattate dai poeti postomerici, in particolare nel libro primo dell’Achilleide di Stazio. In prossimità della guerra di Troia, l’indovino Calcante profetizzò che, se il giovane Achille avesse partecipato alla spedizione, sarebbe morto. La madre Teti cercò di sottrarlo al suo destino (ma ciò ovviamente non era possibile), inviandolo a Sciro alla corte del Re Licomede, dov’egli si travestì da donna passando il tempo con le figlie del re. Con una di esse, Deidamia, ebbe una relazione da cui nacque il figlio Neottolemo. Tuttavia Calcante aveva anche profetizzato che Troia non si sarebbe potuta vincere senza la partecipazione di Achille, e pertanto Ulisse si assunse l’incarico di trovare il giovane eroe e convincerlo a combattere, cosa che avvenne grazie alla sua proverbiale astuzia: giunto alla corte di Licomede travestito da mercante, Ulisse aveva portato con sé molti gioielli fra i quali aveva nascosto delle armi. Mentre le figlie del re guardavano ammirate i gioielli, Achille invece impugnò subito le armi e quindi fu riconosciuto. Questo è il momento raffigurato nel dipinto. La qualità è eccellente, le figure si stagliano a grandezza naturale attraverso raffinati giochi di luce e controluce, le vesti giocate su elegantissimi colori prevalentemente freddi quali azzurri e violacei di varie gradazioni, contro uno sfondo di un caldo color rosso.',
      'L’attribuzione del quadro, documentato fin dal 1755 nella collezione Mossi di Morano, è sempre stata problematica, ma negli ultimi anni è stata orientata verso Mellin, uno dei più importanti allievi di Simon Vouet, vissuto a Roma per quasi tutta la sua vita, di cui questo potrebbe essere il capolavoro giovanile (verso il 1625-26).',
    ],
  },
  {
    slug: 'gregorio-e-mattia-preti',
    autore: 'Gregorio e Mattia Preti',
    vita: 'Taverna, 1603 – Roma, 1672; Taverna, 1613 – La Valletta, 1699',
    opere: [
      {
        titolo: 'Concerto con scena di buona ventura (Allegoria dei cinque sensi)',
        tecnica: 'Olio su tela, cm 195 × 285',
        immagine: preti,
        alt: 'Musicisti, osti e una zingara che legge la mano attorno a un tavolo coperto da un tappeto',
      },
    ],
    testo: [
      'Dipinto estremamente complesso ed articolato, frammentato in diverse scenette ma ugualmente molto affascinante (“tanto geniale quanto faticoso” lo definì giustamente Raffaello Causa nel 1972). Le varie scene si leggono in maniera paratattica da sinistra a destra e sono ambientate in una taverna. Intorno a un tavolo ricoperto da un bellissimo tappeto si notano: la buona ventura, in cui la zingara legge la mano al giovane dal cappello piumato mentre un ragazzino cerca di rubargli i denari (e due birri dietro a loro s’insospettiscono), un giovane uomo dal cappello piumato nella tipica posizione dell’_humor melancolicus_, un oste con una caraffa di vino, un giovane violinista, una ragazza alla spinetta che si volta verso un maturo suonatore di liuto coronato d’alloro (un poeta: forse lo stesso Giovan Battista Marino, viste le somiglianze fisionomiche con i suoi ritratti) ripreso con la bocca aperta mentre sta cantando, un altro oste con uno spiedo.',
      'Appartenuto alla collezione Mossi di Morano, il quadro assurse a notevole notorietà dal 1916 quando Roberto Longhi lo attribuì al giovane Mattia Preti, uno dei protagonisti della stagione pittorica post caravaggesca a Roma e nell’Italia meridionale. Tutta l’impostazione della scena recupera chiaramente modelli creati dal Merisi e divulgati dai suoi più diretti seguaci, da Bartolomeo Manfredi a Valentin de Boulogne (basti pensare alla scena della Buona Ventura, o a quella del concertino sulla destra) in una sorta di nostalgico recupero neocaravaggesco in date piuttosto tarde (si suppone tra il 1630 e il 1635). Non è semplice comprendere genesi e significato dell’opera: certamente ci sono precisi riferimenti ai cinque sensi, ma il giovane al centro allude chiaramente alla malinconia, che all’epoca si riteneva uno dei quattro temperamenti dell’uomo, mentre quello collerico potrebbe essere rappresentato dai birri, quello flemmatico dal giovane della Buona Ventura e quello sanguigno dal poeta cantore (Primarosa, cit.).',
      'Oggi si ritiene opera di collaborazione tra Gregorio Preti e il giovane fratello Mattia, il quale sarebbe responsabile in particolare del poeta cantore e di altri brani circoscritti, mentre a Gregorio spetterebbero l’invenzione e la stesura delle restanti parti.',
    ],
  },
  {
    slug: 'viviano-codazzi',
    autore: 'Viviano Codazzi',
    vita: 'Taleggio, Bergamo, 1606 circa – Roma, 1670',
    opere: [
      {
        titolo: 'Rovine antiche con il riposo nella Fuga in Egitto',
        tecnica: 'Olio su tela, cm 95 × 162',
        inventario: '73',
        immagine: codazzi,
        alt: 'Grandi archi romani in rovina con la piccola scena della Sacra Famiglia in basso',
      },
    ],
    testo: [
      'Questa tela sontuosa fa pendant con una _Cacciata dei mercanti dal tempio_ (inv. 44): entrambe provengono dalla donazione Mossi di Morano. La scena neotestamentaria della _Fuga in Egitto_ (Matteo, 2, 13-23) curiosamente è interpretata in mezzo a enormi rovine architettoniche romane (a sinistra è rappresentato un possente arco di trionfo, sullo sfondo una serie di arcate che sembrerebbero ricordare la Basilica di Massenzio): un angioletto appare in mezzo a tanta antica magnificenza – così diruta, tanto da sottolineare, probabilmente, il senso della caducità delle cose terrene tipicamente seicentesco – quasi a voler indicare la strada alla Sacra Famiglia che si avvia verso la ricerca della salvezza.',
      'Viviano Codazzi, bergamasco, sicuramente è presente a Roma fin dal 1627 (ma forse vi giunse anche prima), per poi spostarsi a Napoli intorno al 1632 e ritornare a Roma dopo i tumulti legati alla rivolta di Masaniello (1647). Codazzi era specialista nella rappresentazione di rovine, prospettive architettoniche e vedute, probabilmente tratte più da repertori incisi che da disegni dal vivo, secondo la suddivisione nei vari generi pittorici propria della pittura seicentesca.',
      'Spesso lavorava con dei figuristi: in questo caso pare che si possa riconoscere il romano Michelangelo Cerquozzi (seppure nel 1999 David Marshall apparisse dubbioso) piuttosto che Jan Miel (come invece si supponeva in precedenza). La datazione dovrebbe corrispondere a un momento di piena maturità del pittore, nel corso degli anni Cinquanta del Seicento.',
    ],
  },
  {
    slug: 'domenico-piola',
    autore: 'Domenico Piola',
    vita: 'Genova, 1628 – 1703',
    opere: [
      {
        titolo: 'Riposo durante la fuga in Egitto',
        tecnica: 'Olio su tela, cm 70 × 55',
        inventario: '224',
        immagine: piola,
        alt: 'La Sacra Famiglia riposa nell’ombra, con angeli in volo sopra di lei',
      },
    ],
    testo: [
      'La bella tela è preparatoria per la parte centrale dell’immensa lunetta conservata a Genova nella chiesa dei Santi Ambrogio e Andrea detta del Gesù. La redazione finale – le cui dimensioni provocano un allentamento della qualità pittorica, vivissima invece in questo modello – è caratterizzata dalla struttura maggiormente orizzontale e lunettata, che permette all’artista (con la possibile collaborazione del cognato Stefano Camogli) ampie variazioni nel soggetto sia ai lati che in alto.',
      'Nella tela dell’Accademia Albertina, dall’andamento verticale, la composizione appare maggiormente serrata, le figure più ravvicinate, la stesura materica più fluida e veloce. Si notano qui – come di consueto in Piola – echi correggeschi, in particolare negli angeli in alto, e la conoscenza profonda del Rubens genovese e di Valerio Castello, dimostrata dalla libertà pittorica da cui discende una materia guizzante e pastosa.',
      'La datazione del quadro, già di proprietà Mossi di Morano, è ovviamente legata a quella della tela genovese, terminata nel 1661, quindi andrà posta al 1660 circa.',
    ],
  },
  {
    slug: 'giuseppe-pietro-bagetti',
    autore: 'Giuseppe Pietro Bagetti',
    vita: 'Torino, 1764 – 1831',
    opere: [
      {
        titolo: 'Plenilunio sul mare',
        tecnica: 'Acquerello su carta incollata su cartoncino, cm 64,3 × 73,5',
        immagine: bagetti,
        alt: 'Mare notturno e costa con rovine sotto un grande cielo di nubi illuminate dalla luna',
      },
    ],
    testo: [
      'In questa poetica veduta di fantasia, ricca di effetti atmosferici, Bagetti si concentra soprattutto sull’ampio cielo avvolgente solcato da nubi, illuminate dalla luce di una luna che non si vede perché troppo bassa e coperta dal costone di roccia e dalle rovine, ma vividamente presente con i suoi bagliori.',
      'Il pensiero corre subito al celebre canto leopardiano _Alla luna_ (che è del 1819, quindi verosimilmente oltre un decennio dopo questo mirabile acquerello, databile nel primo decennio dell’Ottocento: “o graziosa luna, io mi rammento” ne è l’incipit), o al _Canto notturno di un pastore errante per l’Asia_. Leopardi rappresenta uno dei vertici del romanticismo italiano, ma con un soggetto come questo Bagetti si pone ormai sullo stesso piano, con alta vena poetica e in anticipo sul poeta (come un piccolo Constable nostrano), per la ricerca degli effetti più che della verosimiglianza vedutistica del luogo, per il senso panico della natura che sovrasta la piccolezza degli esseri umani e per il senso di caducità che suggeriscono le rovine sulla destra.',
      'Il topografo Bagetti, grande e fedele illustratore delle battaglie napoleoniche, partecipa qui, con piglio di protagonista, alla grande rivoluzione partita dal nord Europa che portò nei primi decenni dell’Ottocento a passare dal neoclassicismo al romanticismo, scardinando il linguaggio figurativo tradizionale per far affiorare una visione nuova, diversa, soggettiva, perfettamente visibile in questo acquerello.',
    ],
  },
  {
    slug: 'giacomo-grosso',
    autore: 'Giacomo Grosso',
    vita: 'Cambiano, 1860 – Torino, 1938',
    opere: [
      {
        titolo: 'Nudo di donna (La Nuda)',
        tecnica: 'Olio su tela, cm 200 × 69',
        immagine: grosso,
        alt: 'Figura femminile nuda in piedi, con un braccio dietro la testa, davanti a una cornice dorata',
      },
    ],
    testo: [
      'Questa magnifica tela mostra tutta l’abilità e la facilità di pittura di Giacomo Grosso, la brillantezza della sua pennellata e l’audacia dei suoi soggetti (da immaginarsi di forte impatto nella Torino tra fine Ottocento e primi decenni del Novecento), talvolta permeati di erotismo soprattutto legato alla contemplazione del corpo femminile, come in questo caso.',
      'Il dipinto è ambientato nello studio di Grosso ubicato all’interno dell’Accademia Albertina, oggi purtroppo disperso: la figura è posta di fronte alla nota cornice d’alcova tardo seicentesca, allora di proprietà del pittore e oggi conservata presso Palazzo Madama, Museo Civico di Arte Antica di Torino, davanti alla quale Grosso ambientò numerosi ritratti e figure.',
      'Appare evidente l’ispirazione – colta e accademica – al celebre _La source_ di Ingres (Parigi, Musée d’Orsay), il cui classicismo idealizzato e ‘senza tempo’ viene tradotto però in una carezzevole sensualità, meno aulica e più domestica.',
    ],
  },
  {
    slug: 'evangelina-alciati',
    autore: 'Evangelina Alciati',
    vita: 'Torino, 1883 – 1959',
    opere: [
      {
        titolo: 'Ritratto di Fiorenza Boccalatte',
        tecnica: 'Olio su tela, cm 59 × 44,5',
      },
    ],
    testo: [
      'Questo bel ritratto raffigura una giovane donna di profilo seduta con composta eleganza in un interno impreziosito da un vaso di calle. La donna guarda con intensa concentrazione verso una fonte di luce (presumibilmente una finestra), come se fosse chiusa nei propri pensieri – o, meglio, speranze o premonizioni del futuro – e indifferente a quanto la circonda. Qui si nota poco o nulla, in senso figurativo, del suo maestro Grosso, quanto piuttosto emerge un rigore formale che sa un po’ di ‘ritorno all’ordine’ ma sembra anche partecipe in qualche modo dell’austera visione casoratiana.',
      'Evangelina Alciati fu l’unica donna ammessa a seguire i corsi dell’Accademia Albertina nel 1899 (ma nel 1897-98 erano iscritte ai corsi solo 35 donne contro 171 uomini) e fu curiosamente voluta proprio da Giacomo Grosso, di cui sono ben note le profonde diffidenze nei confronti delle donne artiste. Fu la prima a conseguire il diploma di professoressa di disegno e pittura.',
      'Era di carattere deciso e indipendente, come ricorda l’amica Carola Prosperi in una vivace nota biografica (“conobbi Evangelina Alciati alla Scuola Femminile Domenico Berti, dove si studiava per diventare maestre… Era piccola di statura e graziosa, ma non fragile, sebbene avesse mani e piedi piccolissimi… Aveva i capelli fini come seta, di un castano bruno, molto lisci, e una ciocca le cadeva sempre sulla fronte… Portava la gonna e la camicetta come tutte noi, ma metteva spesso sotto il colletto la cravatta alla Vallière, come portavano allora gli allievi pittori, quelli che chiamavano bohémien…”). L’artista divenne celebre già dai primi anni di carriera e almeno fino alla fine degli anni ’30, come dimostra la personale di una quindicina di dipinti all’interno della seconda Esposizione Internazionale Femminile di Belle Arti tenutasi a Torino (Parco del Valentino) nel 1913, che la consacrò definitivamente (cfr. F. Lombardi, _L’Esposizione Internazionale Femminile di Belle Arti_ (Torino, 1910-1911; 1913)). Dopo un giovanile soggiorno a Parigi, più che seguire l’imprinting di Grosso, si accostò gradualmente alla Secessione romana, in particolare a Spadini, di cui fu amica, come di Ferrazzi, Boldini e altri, esponendo più volte nella capitale in importanti mostre.',
    ],
  },
]
