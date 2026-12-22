import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { SegnalaPagina } from './SegnalaPagina'

const meta = {
  title: 'Componenti/SegnalaPagina',
  component: SegnalaPagina,
  args: { percorso: '/avvisi' },
} satisfies Meta<typeof SegnalaPagina>

export default meta
type Story = StoryObj<typeof meta>

export const InFondoAllaPagina: Story = {}
