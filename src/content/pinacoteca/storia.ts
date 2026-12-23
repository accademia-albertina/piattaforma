import type { StaticImageData } from 'next/image'

import atrio from '@/assets/pinacoteca/storia/atrio.webp'
import facciata from '@/assets/pinacoteca/storia/facciata.webp'
import stemma from '@/assets/pinacoteca/storia/stemma.webp'
import theatrum from '@/assets/pinacoteca/storia/theatrum.webp'

/** Testi di Alberto Cottino, dal volume citato in FONTE_STORIA. */
export const STORIA: {
  titolo: string
  sottotitolo: string
  testo: string[]
  immagine?: StaticImageData
  alt?: string
}[] = [
  {
    titolo: 'Gli inizi',
    sottotitolo: 'L’Isola di San Francesco',
    testo: [
      'La Pinacoteca Albertina è collocata in dodici sale all’interno dell’edificio dell’Accademia Albertina. Il palazzo sorge nel luogo dove un tempo esistevano bellissimi giardini, orti e fabbricati di proprietà del convento dei frati minimi di San Francesco da Paola, come si evince dalle tavole realizzate da Giovanni Tomaso Borgonio per il Theatrum Sabaudiae (1682), la memorabile impresa editoriale che illustrava dettagliatamente tutti i possedimenti dei Savoia.',
    ],
    immagine: theatrum,
    alt: 'Tavola incisa con il convento di San Francesco da Paola e i suoi orti',
  },
  {
    titolo: 'L’isolato',
    sottotitolo: 'Madama Reale Cristina di Francia',
    testo: [
      'Nei secoli XVII e XVIII il convento si estendeva in tutto l’isolato compreso tra Contrada d’Angennes (oggi via San Francesco da Paola), via Po, contrada della Posta (l’attuale via Accademia Albertina) e via Principe Amedeo. La costruzione della chiesa e del convento di San Francesco da Paola fu iniziata intorno al 1632, con il sostegno di Vittorio Amedeo I di Savoia e soprattutto della Madama Reale Cristina di Francia, per proseguire nei decenni successivi sviluppando forse un progetto dell’architetto padre carmelitano Andrea Costaguta (ma la paternità non è certa). Nel corso del Settecento, lungo il perimetro degli orti furono costruiti altri edifici dati in affitto, ma a causa delle soppressioni napoleoniche (decreto della commissione provvisoria, 18 dicembre 1800) che purtroppo devastarono il patrimonio storico, artistico e religioso piemontese, il convento venne abbandonato e da lì a poco iniziarono le trasformazioni d’uso.',
    ],
  },
  {
    titolo: 'Il palazzo e la Rotonda',
    sottotitolo: 'Giuseppe Maria Talucchi',
    testo: [
      'Diversi locali andarono immediatamente ai regi collegi per le facoltà universitarie di teologia, legge, medicina, chirurgia e lettere e altri al collegio delle Province, che dal 1823 passarono sotto la direzione dei Gesuiti.',
      'Dallo stesso anno l’architetto di cultura neoclassica Giuseppe Maria Talucchi lavorò alla severa e monumentale facciata dell’edificio su contrada della Posta (l’attuale facciata dell’Accademia), mentre tra il 1826 e il 1828 circa costruì la cosiddetta Rotonda, un bell’edificio dall’originale forma cilindrica che originariamente doveva ospitare il Pubblico Ginnasio di latinità, situato oggi nel cortile. Lo stesso Talucchi negli anni ’30 divenne professore aggiunto di architettura presso l’Accademia.',
    ],
    immagine: facciata,
    alt: 'La lunga facciata neoclassica su via Accademia Albertina, con persone che attraversano',
  },
  {
    titolo: '1678',
    sottotitolo: 'Madama Reale Maria Giovanna Battista di Savoia-Nemours',
    testo: [
      'Il 16 aprile 1833 Carlo Alberto donò la parte di fabbricati dell’ex convento che danno sull’attuale via Accademia Albertina alla Regia Accademia, che a quell’epoca aveva ormai una sua illustre storia. Infatti, già nella prima metà del Seicento era attiva l’Università dei Pittori, Scultori e Architetti in seguito denominata Compagnia di San Luca. L’istituzione fu rifondata nel 1678 dalla Madama Reale Maria Giovanna Battista di Savoia - Nemours con il nome di Accademia dei Pittori, Scultori e Architetti, sul modello dell’Académie Royale di Parigi e riorganizzata da Vittorio Amedeo III giusto un secolo dopo.',
      'Con l’acquisizione dei fabbricati si poterono così accorpare le varie scuole d’arte che fino ad allora erano sparse tra le soffitte del palazzo dell’Università, l’Accademia delle Scienze e altri luoghi poco agevoli. In realtà l’idea di trasferire le scuole d’arte nell’ex convento dei minimi risale all’indomani delle soppressioni napoleoniche, ma per ragioni varie fino a quelle date non era mai stato attuato.',
    ],
    immagine: stemma,
    alt: 'Lo stemma reale su una pietra chiara',
  },
  {
    titolo: 'Oggi',
    sottotitolo: 'Carlo Bernardo Mosca, Ernest Melano',
    testo: [
      'Le ristrutturazioni d’epoca carloalbertina furono affidate all’ingegnere Carlo Bernardo Mosca, e in seguito all’architetto pinerolese di cultura neogotica Ernest Melano (personaggio di punta a Torino in quegli anni, che dal 1837 venne nominato accademico: suo tra l’altro il restauro dell’abbazia di Altacomba, sacrario dei Savoia, pressoché distrutta dai tumulti della Rivoluzione francese) il cui progetto, testimoniato da diversi disegni tuttora conservati presso la biblioteca dell’Accademia, divenne esecutivo nel 1838.',
      'Nei decenni successivi l’edificio subì diversi ampliamenti e adattamenti, in particolar modo dopo i gravissimi danni subiti durante i bombardamenti della seconda guerra mondiale, che tra l’altro distrussero la copertura e parte del Salone d’onore, per adattarlo alle mutate esigenze didattiche, fino a raggiungere l’aspetto attuale.',
    ],
    immagine: atrio,
    alt: 'L’atrio con colonne, volta decorata e una statua in fondo',
  },
]

export const FONTE_STORIA =
  'Testi tratti dal volume _La Pinacoteca dell’Accademia Albertina_, a cura di Alberto Cottino, AlbertinaPress, 2019, ISBN 978-88-94843-33-0.'
