import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { MENU_SERVIZI } from '@/lib/navigazione'

import { BarraServizi } from './BarraServizi'

const indirizzi = {
  accademia: 'https://accademia.example',
  pinacoteca: 'https://pinacoteca.example',
}

const meta = {
  title: 'Navigazione/BarraServizi',
  component: BarraServizi,
  parameters: { layout: 'fullscreen' },
  args: MENU_SERVIZI,
} satisfies Meta<typeof BarraServizi>

export default meta
type Story = StoryObj<typeof meta>

export const SoloServizi: Story = {}

export const SulSitoAccademia: Story = {
  args: { siti: { attuale: 'accademia', ...indirizzi } },
}

export const SulSitoPinacoteca: Story = {
  args: {
    siti: { attuale: 'pinacoteca', ...indirizzi },
    sinistra: [],
    destra: [{ label: 'Biglietti', href: 'https://biglietti.example', esterno: true }],
  },
}
