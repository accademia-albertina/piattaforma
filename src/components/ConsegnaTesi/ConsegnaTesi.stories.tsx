import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ConsegnaTesi } from './ConsegnaTesi'

const docenti = ['Mario Rossi', 'Laura Bianchi', 'Paolo Verdi', 'Anna Neri']

const meta = {
  title: 'Componenti/ConsegnaTesi',
  component: ConsegnaTesi,
  args: { livello: 'Laurea', scuola: 'Grafica d’Arte', docenti },
} satisfies Meta<typeof ConsegnaTesi>

export default meta
type Story = StoryObj<typeof meta>

/** Studente con il profilo di studio: scuola e livello già noti. */
export const DaConsegnare: Story = {}

/** Senza profilo di studio: sceglie anche la scuola. */
export const SenzaProfilo: Story = {
  args: {
    scuola: null,
    scuole: [
      { id: 1, nome: 'Pittura' },
      { id: 2, nome: 'Scultura' },
    ],
  },
}

/** Un supervisore ha consentito un nuovo caricamento. */
export const NuovoCaricamento: Story = { args: { ricarica: true } }
