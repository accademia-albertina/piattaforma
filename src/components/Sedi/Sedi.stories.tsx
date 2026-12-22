import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import cortileIncet from '@/assets/repertorio/cortile-incet.webp'
import facciata from '@/assets/repertorio/facciata.webp'

import { Sedi } from './Sedi'

const meta = {
  title: 'Componenti/Sedi',
  component: Sedi,
  args: {
    intro: (
      <p>
        L’Accademia Albertina è in Via Accademia Albertina 6, nel cuore della vecchia Torino, a due
        passi dal Museo Egizio e quasi sotto la Mole Antonelliana.
      </p>
    ),
    sedi: [
      {
        nome: 'Sede Centrale',
        indirizzo: 'Via Accademia Albertina 6\n10123 Torino (TO)',
        foto: { src: facciata.src, alt: 'Facciata della sede centrale', width: 1920, height: 2392 },
      },
      {
        nome: 'Sede Ex-Incet',
        indirizzo: 'Via Francesco Cigna 96/17\n10155 Torino (TO)',
        foto: {
          src: cortileIncet.src,
          alt: 'Cortile coperto dell’Ex-Incet',
          width: 1920,
          height: 1277,
        },
      },
    ],
  },
} satisfies Meta<typeof Sedi>

export default meta
type Story = StoryObj<typeof meta>

export const DueSedi: Story = {}

export const SenzaFoto: Story = {
  args: {
    sedi: [{ nome: 'Sede Centrale', indirizzo: 'Via Accademia Albertina 6\n10123 Torino (TO)' }],
  },
}
