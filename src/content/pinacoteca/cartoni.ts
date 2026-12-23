import type { StaticImageData } from 'next/image'

import pieta from '@/assets/pinacoteca/cartoni/323.webp'
import c302 from '@/assets/pinacoteca/cartoni/302.webp'
import c304 from '@/assets/pinacoteca/cartoni/304.webp'
import c306 from '@/assets/pinacoteca/cartoni/306.webp'
import c317 from '@/assets/pinacoteca/cartoni/317.webp'
import c337 from '@/assets/pinacoteca/cartoni/337.webp'
import c344 from '@/assets/pinacoteca/cartoni/344.webp'
import c311 from '@/assets/pinacoteca/cartoni/311.webp'
import c321 from '@/assets/pinacoteca/cartoni/321.webp'
import c330 from '@/assets/pinacoteca/cartoni/330.webp'
import c336 from '@/assets/pinacoteca/cartoni/336.webp'
import c339 from '@/assets/pinacoteca/cartoni/339.webp'
import c346 from '@/assets/pinacoteca/cartoni/346.webp'
import c349 from '@/assets/pinacoteca/cartoni/349.webp'
import c350Bis from '@/assets/pinacoteca/cartoni/350-bis.webp'
import senzaInventario from '@/assets/pinacoteca/cartoni/senza-inventario.webp'
import c357 from '@/assets/pinacoteca/cartoni/357.webp'
import c309 from '@/assets/pinacoteca/cartoni/309.webp'
import c312 from '@/assets/pinacoteca/cartoni/312.webp'
import c314 from '@/assets/pinacoteca/cartoni/314.webp'
import c327 from '@/assets/pinacoteca/cartoni/327.webp'
import c328 from '@/assets/pinacoteca/cartoni/328.webp'
import c333 from '@/assets/pinacoteca/cartoni/333.webp'
import c338 from '@/assets/pinacoteca/cartoni/338.webp'
import c343 from '@/assets/pinacoteca/cartoni/343.webp'
import c348 from '@/assets/pinacoteca/cartoni/348.webp'

/** I Cartoni Gaudenziani fotografati, per autore. */
export type Cartone = { inventario?: string; immagine: StaticImageData; alt: string }

export const PIETA = {
  autore: 'Gaudenzio Ferrari',
  vita: 'Valduggia, 1475 circa – Milano, 1546',
  titolo: 'Pietà',
  tecnica: 'Carboncino, matita nera e gessetto su carta',
  immagine: pieta,
  alt: 'Il corpo di Cristo sorretto da Maria e dalle pie donne',
}

export const CARTONI: { autore: string; cartoni: Cartone[] }[] = [
  {
    autore: 'Gaudenzio Ferrari',
    cartoni: [
      {
        inventario: '302',
        immagine: c302,
        alt: 'Due santi anziani con la barba, in piedi',
      },
      {
        inventario: '304',
        immagine: c304,
        alt: 'Maria seduta con il Bambino in braccio',
      },
      {
        inventario: '306',
        immagine: c306,
        alt: 'Un santo in saio francescano',
      },
      {
        inventario: '317',
        immagine: c317,
        alt: 'Maria seduta con il Bambino sulle ginocchia',
      },
      {
        inventario: '337',
        immagine: c337,
        alt: 'Angelo con le ali aperte',
      },
      {
        inventario: '344',
        immagine: c344,
        alt: 'Figura inginocchiata davanti a un gruppo di personaggi',
      },
    ],
  },
  {
    autore: 'G. Giovenone',
    cartoni: [
      {
        inventario: '311',
        immagine: c311,
        alt: 'Una cena con molte figure attorno alla tavola',
      },
      {
        inventario: '321',
        immagine: c321,
        alt: 'Giovane in piedi con le braccia raccolte sul petto',
      },
      {
        inventario: '330',
        immagine: c330,
        alt: 'Adorazione del Bambino con più figure',
      },
      {
        inventario: '336',
        immagine: c336,
        alt: 'Maria con il Bambino in braccio',
      },
      {
        inventario: '339',
        immagine: c339,
        alt: 'Giovane in piedi con un corto mantello',
      },
      {
        inventario: '346',
        immagine: c346,
        alt: 'Compianto sul corpo di Cristo',
      },
      {
        inventario: '349',
        immagine: c349,
        alt: 'San Giovanni con il calice',
      },
      {
        inventario: '350 bis',
        immagine: c350Bis,
        alt: 'Santo vescovo in piedi con la mitria',
      },
      {
        immagine: senzaInventario,
        alt: 'Figura al centro di un gruppo di santi',
      },
      {
        inventario: '357',
        immagine: c357,
        alt: 'Gruppo di figure, foglio molto scurito',
      },
    ],
  },
  {
    autore: 'Bernardino Lanino',
    cartoni: [
      {
        inventario: '309',
        immagine: c309,
        alt: 'Cristo in alto e sotto una folla di figure',
      },
      {
        inventario: '312',
        immagine: c312,
        alt: 'Il Bambino in piedi sulle ginocchia di una donna, tra angeli',
      },
      {
        inventario: '314',
        immagine: c314,
        alt: 'Maria in trono con il Bambino, tra santi',
      },
      {
        inventario: '327',
        immagine: c327,
        alt: 'Deposizione di Cristo',
      },
      {
        inventario: '328',
        immagine: c328,
        alt: 'Maria in trono con il Bambino e i santi',
      },
      {
        inventario: '333',
        immagine: c333,
        alt: 'Figure strette in una scena di gruppo',
      },
      {
        inventario: '338',
        immagine: c338,
        alt: 'Gruppo di figure all’aperto',
      },
      {
        inventario: '343',
        immagine: c343,
        alt: 'Scena con più figure, foglio molto scurito',
      },
      {
        inventario: '348',
        immagine: c348,
        alt: 'Sant’Anna, Maria e il Bambino, dalla composizione di Leonardo',
      },
    ],
  },
]
