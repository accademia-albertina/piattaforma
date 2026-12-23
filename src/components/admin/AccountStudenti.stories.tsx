import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import type { ElencoAccount } from '@/lib/account-studenti'

import AccountStudenti from './AccountStudenti'

const elenco = (cancellazioneAttiva: boolean): ElencoAccount => ({
  scadenzaAttiva: cancellazioneAttiva,
  cancellazioneAttiva,
  daCancellare: [
    {
      id: 1,
      email: '12345t@albertina.academy',
      nome: 'Studente di prova',
      tesi: 'Il segno e la luce',
      consegnataIl: '2026-07-10T09:00:00.000Z',
      iscrizioni: 4,
    },
  ],
  scaduti: [
    {
      id: 2,
      email: '12346b@albertina.academy',
      nome: 'Studente scaduto',
      scadenza: '2026-11-01T00:00:00.000Z',
    },
  ],
  senzaProfilo: 3,
})

/** Risponde al posto del server, solo per l'elenco. */
const conElenco = (dati: ElencoAccount) => () => {
  const vera = window.fetch
  window.fetch = async (input, init) =>
    String(input).includes('/api/account-studenti/') ? Response.json(dati) : vera(input, init)
  return () => {
    window.fetch = vera
  }
}

const meta = {
  title: 'Pannello/AccountStudenti',
  component: AccountStudenti,
} satisfies Meta<typeof AccountStudenti>

export default meta
type Story = StoryObj<typeof meta>

export const Spenta: Story = { beforeEach: conElenco(elenco(false)) }
export const Accesa: Story = { beforeEach: conElenco(elenco(true)) }
