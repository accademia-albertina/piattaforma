import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { RispostaPronta, type RispostaProntaProps } from './RispostaPronta'

const testo = (text: string) => ({
  type: 'paragraph',
  version: 1,
  children: [{ type: 'text', text, version: 1 }],
})

const risposta = {
  root: {
    type: 'root',
    direction: null,
    format: '',
    indent: 0,
    version: 1,
    children: [
      testo(
        'Il contributo accademico si paga in tre rate: entro il 20 novembre, il 18 dicembre e il 31 marzo.',
      ),
    ],
  },
} as RispostaProntaProps['risposta']

const meta = {
  title: 'Componenti/RispostaPronta',
  component: RispostaPronta,
  args: {
    domanda: 'Quando scadono le tasse?',
    href: '/domande-frequenti#quando-scadono-le-tasse',
    risposta,
  },
} satisfies Meta<typeof RispostaPronta>

export default meta
type Story = StoryObj<typeof meta>

export const Base: Story = {}
