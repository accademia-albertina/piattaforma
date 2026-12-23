import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { IndicePagina } from './IndicePagina'

const meta = {
  title: 'Componenti/IndicePagina',
  component: IndicePagina,
  args: {
    titoli: [
      { id: 'programma', testo: 'Programma della giornata' },
      { id: 'come-partecipare', testo: 'Come partecipare' },
      { id: 'dove-siamo', testo: 'Dove siamo' },
    ],
  },
} satisfies Meta<typeof IndicePagina>

export default meta
type Story = StoryObj<typeof meta>

/** Da computer una colonna, da telefono (sotto 64rem) un menu a tendina. */
export const InQuestaPagina: Story = {}
