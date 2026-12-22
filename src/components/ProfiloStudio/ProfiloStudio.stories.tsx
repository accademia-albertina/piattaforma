import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { PercorsoStudente } from './PercorsoStudente'
import { ProfiloStudio } from './ProfiloStudio'

const scuole = [
  { id: 1, nome: 'Pittura', indirizzi: [] },
  { id: 2, nome: 'Scenografia', indirizzi: ['Cinema e televisione', 'Teatro'] },
  { id: 3, nome: 'Grafica d’Arte', indirizzi: [] },
]
const anni = ['2026/2027', '2025/2026', '2024/2025', '2023/2024']

const meta = {
  title: 'Componenti/ProfiloStudio',
  component: ProfiloStudio,
  args: { livello: 'Laurea', scuole, anni },
} satisfies Meta<typeof ProfiloStudio>

export default meta
type Story = StoryObj<typeof meta>

/** Primo accesso: lo studente indica il suo percorso. */
export const PrimoAccesso: Story = {}

/** Modifica di un profilo già salvato, con l'indirizzo della scuola. */
export const Modifica: Story = {
  args: {
    profilo: { id: 1, scuola: 2, indirizzo: 'Teatro', immatricolazione: '2025/2026' },
    onAnnulla: () => {},
  },
}

/** Riepilogo in “La mia area”. */
export const Riepilogo: Story = {
  render: (args) => (
    <PercorsoStudente
      {...args}
      profilo={{ id: 1, scuola: 2, indirizzo: 'Teatro', immatricolazione: '2025/2026' }}
      scuolaNome="Scenografia"
      annoDiCorso="2° anno"
      modificabile
    />
  ),
}
