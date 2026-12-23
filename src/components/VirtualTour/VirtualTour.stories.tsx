import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import scalone from '@/assets/repertorio/scalone.webp'
import { URL_TOUR } from '@/lib/percorsi'

import { VirtualTour } from './VirtualTour'

/** Il tour si vede solo dai siti dell'Accademia: in Storybook dopo il clic il riquadro resta vuoto. */
const meta = {
  title: 'Componenti/VirtualTour',
  component: VirtualTour,
  args: { src: URL_TOUR, immagine: scalone },
} satisfies Meta<typeof VirtualTour>

export default meta
type Story = StoryObj<typeof meta>

export const Predefinito: Story = {}
