import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { DatiStrutturati } from './DatiStrutturati'

/** Non si vede nella pagina: contiene i dati schema.org per i motori di ricerca. */
const meta = {
  title: 'Componenti/DatiStrutturati',
  component: DatiStrutturati,
  args: { dati: { '@type': 'Person', name: 'Nome Cognome' } },
} satisfies Meta<typeof DatiStrutturati>

export default meta
type Story = StoryObj<typeof meta>

export const Standard: Story = {}
