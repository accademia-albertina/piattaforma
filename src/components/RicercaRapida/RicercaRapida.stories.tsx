import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { RicercaRapida, type Suggerimento } from './RicercaRapida'

const ESEMPI: Suggerimento[] = [
  {
    tipo: 'corsi',
    etichettaTipo: 'Corso',
    titolo: 'Pittura',
    href: '/didattica/corsi/pittura',
    dettaglio: 'Massimo Barzagli',
  },
  {
    tipo: 'scuole',
    etichettaTipo: 'Scuola',
    titolo: 'Scuola di Pittura',
    href: '/didattica/scuole/pittura',
    dettaglio: 'Dipartimento di Arti Visive',
  },
  {
    tipo: 'avvisi',
    etichettaTipo: 'Avviso',
    titolo: 'Iscrizione corso Pittura [T/B] prof. Barovero',
    href: '/avvisi/iscrizione-corso-pittura',
  },
  {
    tipo: 'pubblicazioni',
    etichettaTipo: 'Albertina Press',
    titolo: 'Giacomo Grosso: una stagione tra pittura e Accademia',
    href: '/accademia/albertina-press/giacomo-grosso',
    dettaglio: 'a cura di Angelo Mistrangelo',
  },
]

/** Finta sorgente: filtra gli esempi sul testo scritto. */
const carica = async (q: string) =>
  ESEMPI.filter((s) => `${s.titolo} ${s.dettaglio ?? ''}`.toLowerCase().includes(q.toLowerCase()))

const meta = {
  title: 'Layout/RicercaRapida',
  component: RicercaRapida,
  parameters: { layout: 'fullscreen' },
  args: { carica },
  decorators: [
    (Story) => (
      <div style={{ background: 'var(--color-brand-strong)', color: '#fff', padding: '1rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RicercaRapida>

export default meta
type Story = StoryObj<typeof meta>

/** Il pulsante dell'header, chiuso. */
export const Pulsante: Story = {}

/** Pannello aperto: prima di scrivere mostra le pagine più cercate. Scrivi “pittura”. */
export const Aperto: Story = { args: { apertoAllInizio: true } }

export const Mobile: Story = {
  args: { apertoAllInizio: true },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
