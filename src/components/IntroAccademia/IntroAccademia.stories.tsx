import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import aulaPittura from '@/assets/repertorio/aula-pittura.webp'
import scalone from '@/assets/repertorio/scalone.webp'
import salaBlu from '@/assets/repertorio/sala-blu.webp'

import { IntroAccademia } from './IntroAccademia'

const meta = {
  title: 'Componenti/IntroAccademia',
  component: IntroAccademia,
  parameters: { layout: 'fullscreen' },
  args: {
    foto: scalone,
    dettagli: [salaBlu, aulaPittura],
    testo:
      'Fondata nel 1678 nel cuore di Torino, l’Accademia Albertina è un’istituzione di rilievo internazionale nella formazione artistica, dalle arti visive alle nuove tecnologie. Un patrimonio di inestimabile valore e la collaborazione con importanti istituzioni culturali uniscono tradizione e innovazione, per coltivare il talento e l’espressione di ogni studente.',
    cifre: [
      { valore: 1678, etichetta: 'Anno di fondazione' },
      { valore: 10, etichetta: 'Scuole' },
      { valore: 2, etichetta: 'Livelli: Laurea e Laurea Magistrale' },
    ],
  },
} satisfies Meta<typeof IntroAccademia>

export default meta
type Story = StoryObj<typeof meta>

export const Predefinito: Story = {}
