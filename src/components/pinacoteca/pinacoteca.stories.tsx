import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { CAPOLAVORI, MOSTRE } from '@/content/pinacoteca'
import '@/styles/pinacoteca.css'

import { ElencoMostre } from './ElencoMostre'
import { FooterPinacoteca } from './FooterPinacoteca'
import { SchedaOpera } from './SchedaOpera'
import { TestataPinacoteca } from './TestataPinacoteca'

const meta = {
  title: 'Pinacoteca/Componenti',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Storia) => (
      <div data-sito="pinacoteca">
        <Storia />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Testata: Story = {
  render: () => (
    <div style={{ background: 'var(--color-sala)', minHeight: '12rem' }}>
      <TestataPinacoteca
        home="/"
        accademia="https://albertina.academy"
        servizi={[{ label: 'Biglietti', href: '#biglietti' }]}
        voci={[
          { label: 'Visita', href: '#visita' },
          { label: 'Mostre ed eventi', href: '#mostre' },
          { label: 'Collezione', href: '#collezione' },
        ]}
      />
    </div>
  ),
}

export const Footer: Story = {
  render: () => (
    <FooterPinacoteca
      accademia="https://albertina.academy"
      legale={[{ label: 'Privacy', href: '/privacy-policy' }]}
    />
  ),
}

export const Opera: Story = {
  render: () => (
    <div style={{ maxWidth: '20rem', padding: 'var(--space-4)', background: 'var(--color-carta)' }}>
      <SchedaOpera {...CAPOLAVORI[0]} />
    </div>
  ),
}

export const Mostre: Story = {
  render: () => (
    <div className="container">
      <ElencoMostre mostre={MOSTRE} oggi="2026-12-10" />
    </div>
  ),
}
