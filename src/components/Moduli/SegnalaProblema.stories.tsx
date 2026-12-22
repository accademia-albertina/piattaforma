import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { SegnalaProblema } from './SegnalaProblema'

const meta = {
  title: 'Componenti/SegnalaProblema',
  component: SegnalaProblema,
  args: { api: '/storybook-non-esiste' },
} satisfies Meta<typeof SegnalaProblema>

export default meta
type Story = StoryObj<typeof meta>

export const Vuoto: Story = {}

export const DaUnaPagina: Story = {
  args: { pagina: '/didattica/corsi', email: '12345t@albertina.academy' },
}

export const Accessibilita: Story = {
  args: { tipo: 'accessibilita' },
}
