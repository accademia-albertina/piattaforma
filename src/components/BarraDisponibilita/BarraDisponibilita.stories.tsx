import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import type { Giorno } from '@/lib/stato-sito'

import { BarraDisponibilita } from './BarraDisponibilita'

const oggi = Date.UTC(2026, 11, 22, 23)
const giorni = (fermi: Record<number, number>, vuoti = 0): Giorno[] =>
  Array.from({ length: 90 }, (_, i) => {
    const minuti = fermi[i] ?? 0
    return {
      data: new Date(oggi - (89 - i) * 86_400_000).toISOString(),
      disponibilita: i < vuoti ? null : 100 - (minuti / 1440) * 100,
      disservizioMinuti: i < vuoti ? 0 : minuti,
    }
  })

const meta = {
  title: 'Componenti/BarraDisponibilita',
  component: BarraDisponibilita,
  args: { nome: 'Sito dell’Accademia', giorni: giorni({}) },
} satisfies Meta<typeof BarraDisponibilita>

export default meta
type Story = StoryObj<typeof meta>

export const SenzaDisservizi: Story = {}
export const ConDisservizi: Story = { args: { giorni: giorni({ 40: 6, 71: 95, 88: 12 }) } }
export const MonitoraggioAppenaIniziato: Story = { args: { giorni: giorni({}, 85) } }
