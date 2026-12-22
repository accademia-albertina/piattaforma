import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'

import { categorie } from '@/lib/consenso/elenco'

import { BannerCookie } from './BannerCookie'
import { ContenutoEsterno } from './ContenutoEsterno'
import { PreferenzeCookie } from './PreferenzeCookie'
import { TabellaCookie } from './TabellaCookie'

/**
 * Consenso ai cookie senza fornitori esterni. Il banner compare solo se sono configurati
 * strumenti di statistica (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_CLARITY_ID); mappe e video hanno il
 * loro segnaposto. Il pannello delle preferenze si apre anche da “Preferenze cookie” nel footer.
 */
const meta = {
  title: 'Componenti/Consenso cookie',
  component: BannerCookie,
  parameters: { layout: 'fullscreen' },
  args: {
    strumenti: ['Google Analytics', 'Microsoft Clarity'],
    onAccetta: () => {},
    onRifiuta: () => {},
    onPersonalizza: () => {},
  },
} satisfies Meta<typeof BannerCookie>

export default meta
type Story = StoryObj<typeof meta>

export const Banner: Story = {}

export const Preferenze: Story = {
  render: function Render() {
    const [aperto, setAperto] = useState(true)
    return (
      <PreferenzeCookie
        isOpen={aperto}
        onOpenChange={setAperto}
        categorie={categorie({ ga: 'G-ESEMPIO1', clarity: 'esempio123' })}
        scelte={null}
        onSalva={() => {}}
      />
    )
  },
}

export const SegnapostoMappa: Story = {
  render: () => (
    <ContenutoEsterno servizio="Google Maps" cosa="la mappa" azione="Mostra la mappa">
      <iframe
        title="Mappa di Google: Accademia Albertina"
        src="https://maps.google.com/maps?q=Via%20Accademia%20Albertina%206%20Torino&output=embed"
        style={{ width: '100%', height: 400, border: 0 }}
      />
    </ContenutoEsterno>
  ),
}

export const Tabella: Story = {
  parameters: { layout: 'padded' },
  render: () => <TabellaCookie servizi={{ ga: 'G-ESEMPIO1', clarity: 'esempio123' }} />,
}
