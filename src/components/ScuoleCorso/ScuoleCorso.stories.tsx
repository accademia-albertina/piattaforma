import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ScuoleCorso } from './ScuoleCorso'

const scuole = [
  { id: 1, nome: 'Pittura', slug: 'pittura' },
  { id: 2, nome: 'Scultura', slug: 'scultura' },
  { id: 3, nome: 'Decorazione', slug: 'decorazione' },
  { id: 4, nome: 'Grafica d’Arte', slug: 'grafica-darte' },
  { id: 5, nome: 'Scenografia', slug: 'scenografia' },
  { id: 6, nome: 'Nuove Tecnologie dell’Arte', slug: 'nuove-tecnologie-dellarte' },
]

const meta = {
  title: 'Componenti/ScuoleCorso',
  component: ScuoleCorso,
  args: { scuole: scuole.slice(0, 1), totale: 10 },
} satisfies Meta<typeof ScuoleCorso>

export default meta
type Story = StoryObj<typeof meta>

export const Una: Story = {}
export const Alcune: Story = { args: { scuole: scuole.slice(0, 3) } }
export const Molte: Story = { args: { scuole } }
export const Tutte: Story = { args: { scuole, totale: 6 } }
export const Nessuna: Story = { args: { scuole: [] } }
