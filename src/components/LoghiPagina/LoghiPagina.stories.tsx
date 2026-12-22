import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { loghiPagina } from '@/lib/loghi-pagine'

import { LoghiPagina } from './LoghiPagina'

const meta = {
  title: 'Componenti/LoghiPagina',
  component: LoghiPagina,
  args: loghiPagina('erasmus')!,
} satisfies Meta<typeof LoghiPagina>

export default meta
type Story = StoryObj<typeof meta>

/** Pagine Erasmus: emblema UE, agenzia nazionale e Commissione europea. */
export const Erasmus: Story = {}

/** Pagina della Consulta degli Studenti. */
export const Consulta: Story = { args: loghiPagina('studente/consulta')! }
