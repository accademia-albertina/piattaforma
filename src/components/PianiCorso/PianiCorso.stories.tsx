import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { PianiCorso } from './PianiCorso'

const meta = {
  title: 'Componenti/PianiCorso',
  component: PianiCorso,
  args: {
    voci: [
      {
        scuola: { nome: 'Pittura', slug: 'pittura' },
        livello: 'triennio',
        denominazione: 'Pittura 1',
        anno: '1',
        ambito: 'caratterizzante',
      },
      {
        scuola: { nome: 'Decorazione', slug: 'decorazione' },
        livello: 'biennio',
        indirizzo: 'Arte pubblica',
        denominazione: 'Allestimento degli spazi espositivi',
        anno: '1',
        ambito: 'base-caratterizzante',
        cfa: 6,
      },
      {
        scuola: { nome: 'Grafica d’Arte', slug: 'grafica-darte' },
        livello: 'triennio',
        ordinamento: '2021/2022',
        denominazione: 'Inglese',
        anno: 'scelta',
        ambito: 'lingua',
        cfa: 4,
      },
    ],
  },
} satisfies Meta<typeof PianiCorso>

export default meta
type Story = StoryObj<typeof meta>

export const Voci: Story = {}
export const SenzaCrediti: Story = {
  args: {
    voci: [
      {
        scuola: { nome: 'Scultura', slug: 'scultura' },
        livello: 'biennio',
        denominazione: 'Scultura 2',
        anno: '2',
        ambito: 'caratterizzante',
      },
    ],
  },
}
