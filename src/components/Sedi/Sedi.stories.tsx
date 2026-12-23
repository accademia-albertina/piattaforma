import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import facciata from '@/assets/repertorio/facciata.webp'

import { Sedi } from './Sedi'

const meta = {
  title: 'Componenti/Sedi',
  component: Sedi,
  args: {
    foto: { src: facciata.src, alt: 'Facciata della sede centrale', width: 1920, height: 2392 },
    sedi: [
      {
        nome: 'Sede Centrale',
        indirizzo: 'Via Accademia Albertina 6\n10123 Torino (TO)',
      },
      {
        nome: 'Sede Ex-Incet',
        indirizzo: 'Via Francesco Cigna 96/17\n10155 Torino (TO)',
      },
    ],
  },
} satisfies Meta<typeof Sedi>

export default meta
type Story = StoryObj<typeof meta>

export const DueSedi: Story = {}

export const SenzaFoto: Story = { args: { foto: null } }
