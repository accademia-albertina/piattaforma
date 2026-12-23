import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import cartone from '@/assets/pinacoteca/cartoni/323.webp'
import { componiVisita } from '@/lib/pinacoteca-dati'
import { EVENTI } from '@/seed/pinacoteca/articoli'
import { COLLEZIONE } from '@/seed/pinacoteca/collezione'
import '@/styles/pinacoteca.css'

import { ElencoMostre } from './ElencoMostre'
import { FooterPinacoteca } from './FooterPinacoteca'
import { ImmagineOpera } from './ImmagineOpera'
import { SchedaOpera } from './SchedaOpera'
import { TestataMuseo } from './TestataMuseo'
import { TestataPinacoteca } from './TestataPinacoteca'
import { TestoMuseo } from './TestoMuseo'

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
      visita={componiVisita({})}
      accademia="https://albertina.academy"
      legale={[{ label: 'Privacy', href: '/privacy-policy' }]}
    />
  ),
}

export const Opera: Story = {
  render: () => (
    <div style={{ maxWidth: '20rem', padding: 'var(--space-4)', background: 'var(--color-carta)' }}>
      <SchedaOpera
        autore={COLLEZIONE[0].autore}
        {...COLLEZIONE[0].opere[0]}
        immagine={cartone}
        href="#"
      />
    </div>
  ),
}

export const Mostre: Story = {
  render: () => (
    <div className="container">
      <ElencoMostre mostre={EVENTI} oggi="2026-12-10" />
    </div>
  ),
}

export const AperturaPagina: Story = {
  render: () => (
    <TestataMuseo
      occhiello="Collezione permanente"
      titolo="Filippo Lippi"
      sommario="Firenze, 1406 – Spoleto, 1469"
      briciole={[{ label: 'Home', href: '#' }, { label: 'Filippo Lippi' }]}
    />
  ),
}

export const TestoLungo: Story = {
  render: () => (
    <div className="container">
      <TestoMuseo blocchi={EVENTI[3].corpo} />
    </div>
  ),
}

export const OperaIngrandibile: Story = {
  render: () => (
    <div style={{ maxWidth: '30rem', padding: 'var(--space-4)' }}>
      <ImmagineOpera
        immagine={cartone}
        alt="I due santi vescovi in piedi"
        titolo="Filippo Lippi, Sant’Agostino e Sant’Ambrogio"
        sizes="30rem"
      />
    </div>
  ),
}
