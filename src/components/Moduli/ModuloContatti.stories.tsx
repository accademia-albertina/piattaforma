import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { UFFICI_PREDEFINITI } from '@/lib/moduli'

import { ModuloContatti } from './ModuloContatti'

const meta = {
  title: 'Componenti/ModuloContatti',
  component: ModuloContatti,
  args: {
    uffici: UFFICI_PREDEFINITI.map((u, i) => ({ id: String(i), nome: u.nome })),
    // In Storybook nessun invio vero
    api: '/storybook-non-esiste',
  },
} satisfies Meta<typeof ModuloContatti>

export default meta
type Story = StoryObj<typeof meta>

export const SenzaAccesso: Story = {}

export const ConAccesso: Story = {
  args: { utente: { nome: 'Giulia Bianchi', email: '12345t@albertina.academy' } },
}
