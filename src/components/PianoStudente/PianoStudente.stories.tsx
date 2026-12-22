import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { PianoStudente } from './PianoStudente'

const meta = {
  title: 'Componenti/PianoStudente',
  component: PianoStudente,
  args: {
    gruppi: [
      {
        titolo: 'Primo anno',
        voci: [
          {
            id: 'pittura-1',
            denominazione: 'Pittura 1',
            cfa: 12,
            corsi: [
              { id: 1, titolo: 'Pittura', href: '#', docenti: 'Paola Verdi', iscritto: true },
            ],
          },
          {
            id: 'anatomia-1',
            denominazione: 'Anatomia artistica 1',
            corsi: [
              { id: 2, titolo: 'Anatomia artistica', href: '#', docenti: 'Luca Neri' },
              { id: 3, titolo: 'Anatomia artistica', href: '#', docenti: 'Anna Rossi' },
            ],
          },
          {
            id: 'stile-1',
            denominazione: 'Stile, storia dell’arte e del costume 1',
            ripiego: true,
            corsi: [
              { id: 4, titolo: 'Storia dell’arte moderna', href: '#', docenti: 'Alberto Cottino' },
              { id: 5, titolo: 'Storia dell’arte antica', href: '#', docenti: 'Antonio Musiari' },
            ],
          },
        ],
      },
      {
        titolo: 'Secondo anno',
        voci: [{ id: 'restauro', denominazione: 'Restauro della carta', corsi: [] }],
      },
    ],
    esameAScelta: null,
  },
} satisfies Meta<typeof PianoStudente>

export default meta
type Story = StoryObj<typeof meta>

export const Predefinito: Story = {}

export const ConEsameAScelta: Story = {
  args: { esameAScelta: { titolo: 'Regia', href: '#' } },
}
