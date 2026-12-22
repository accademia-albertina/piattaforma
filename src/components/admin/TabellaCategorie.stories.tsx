import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TabellaCategorie } from './TabellaCategorie'

const meta = {
  title: 'Pannello/TabellaCategorie',
  component: TabellaCategorie,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 880 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TabellaCategorie>

export default meta
type Story = StoryObj<typeof meta>

/** Come la vede l'amministratore: nessuna categoria segnata. */
export const Tutte: Story = {}

/** Come la vede la segreteria: le sue categorie sono segnate. */
export const Segreteria: Story = {
  args: { evidenzia: ['lezioni', 'esami', 'tasse', 'iscrizioni'] },
}
