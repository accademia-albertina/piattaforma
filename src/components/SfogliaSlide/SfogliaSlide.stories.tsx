import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { SfogliaSlide } from './SfogliaSlide'

const meta = {
  title: 'Componenti/SfogliaSlide',
  component: SfogliaSlide,
  args: {
    titolo: 'Il nuovo sito dell’Accademia Albertina',
    slides: [1, 2, 3].map((n) => ({
      src: `/crediti/presentazione/${String(n).padStart(3, '0')}.webp`,
      titolo: `Slide di prova ${n}`,
      testo: `Testo della slide di prova ${n}.\nSeconda riga.`,
    })),
  },
} satisfies Meta<typeof SfogliaSlide>

export default meta
type Story = StoryObj<typeof meta>

export const Predefinita: Story = {}
