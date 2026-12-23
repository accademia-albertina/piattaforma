import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Recapiti } from './Recapiti'

const meta = {
  title: 'Componenti/Recapiti',
  component: Recapiti,
  args: {
    voci: [
      { etichetta: 'Telefono', testo: '+39 011 88 90 20', link: 'tel:+39011889020' },
      {
        etichetta: 'PEO',
        testo: 'protocollo@albertina.academy',
        link: 'mailto:protocollo@albertina.academy',
      },
      {
        etichetta: 'PEC',
        testo: 'accademia.torino@pec.it',
        link: 'mailto:accademia.torino@pec.it',
      },
      { etichetta: 'Docenti', testo: 'Elenco docenti', link: '/didattica/docenti' },
    ],
  },
} satisfies Meta<typeof Recapiti>

export default meta
type Story = StoryObj<typeof meta>

export const Principali: Story = {}

export const ConTesto: Story = {
  args: {
    children: (
      <>
        <h3>Come arrivare</h3>
        <p>Nel cuore della vecchia Torino, a due passi dal Museo Egizio.</p>
      </>
    ),
  },
}
