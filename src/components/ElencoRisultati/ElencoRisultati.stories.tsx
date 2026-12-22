import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ElencoRisultati } from './ElencoRisultati'

const meta = {
  title: 'Componenti/ElencoRisultati',
  component: ElencoRisultati,
  args: {
    q: 'pittura',
    risultati: [
      { tipo: 'corsi', titolo: 'Pittura', href: '/didattica/corsi/pittura', dettaglio: 'Massimo Barzagli' },
      {
        tipo: 'scuole',
        titolo: 'Scuola di Pittura',
        href: '/didattica/scuole/pittura',
        dettaglio: 'Dipartimento di Arti Visive',
      },
      {
        tipo: 'avvisi',
        titolo: 'Iscrizione corso Pittura [T/B] prof. Barovero',
        href: '/avvisi/iscrizione-corso-pittura',
        data: '2026-10-21T13:12:26Z',
      },
      {
        tipo: 'albo',
        titolo: 'ABAV5 – Progettazione per la pittura – Esito',
        href: '/albo/bandi-di-concorso?q=ABAV5',
        dettaglio: 'Bandi di concorso',
        data: '2024-12-01T09:00:00Z',
      },
    ],
  },
} satisfies Meta<typeof ElencoRisultati>

export default meta
type Story = StoryObj<typeof meta>

export const Gruppo: Story = {}

/** Tipi mescolati: l'etichetta del tipo sopra il titolo. */
export const ConTipo: Story = {
  args: { etichette: { corsi: 'Corso', scuole: 'Scuola', avvisi: 'Avviso', albo: 'Albo online' } },
}
