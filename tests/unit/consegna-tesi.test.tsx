import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }), usePathname: () => '/' }))

import { ConsegnaTesi } from '@/components'
import { dataDiscussione } from '@/lib/consegna-tesi'

import { axeViolations } from './axe'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const props = { livello: 'Laurea', scuola: 'Grafica d’Arte', docenti: ['Mario Rossi'] }

describe('Consegna della tesi', () => {
  it('è accessibile', async () => {
    const { container } = render(<ConsegnaTesi {...props} />)
    expect(await axeViolations(container)).toEqual([])
  })

  it('blocca un titolo in maiuscolo e propone la correzione', async () => {
    render(<ConsegnaTesi {...props} />)
    fireEvent.change(screen.getByLabelText(/Titolo della tesi/), {
      target: { value: 'IL SEGNO E LA LUCE' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Controlla e consegna' }))
    expect(await screen.findByText(/Non scrivere il titolo in maiuscolo/)).toBeTruthy()
    expect(screen.getByText(/Scegli il PDF della tesi/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Correggi le maiuscole' }))
    expect((screen.getByLabelText(/Titolo della tesi/) as HTMLInputElement).value).toBe(
      'Il segno e la luce',
    )
  })

  it('se mancano scuola o PDF il focus va al pulsante che manca', async () => {
    const { rerender } = render(
      <ConsegnaTesi {...props} scuola={null} scuole={[{ id: 1, nome: 'Pittura' }]} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Controlla e consegna' }))
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('button', { name: /Scuola/ })),
    )
    rerender(<ConsegnaTesi {...props} />)
    fireEvent.change(screen.getByLabelText(/Titolo della tesi/), {
      target: { value: 'Il segno e la luce' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: /Relatore/ }), {
      target: { value: 'Mario Rossi' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Controlla e consegna' }))
    const pdf = screen.getByRole('button', { name: 'Scegli il PDF' })
    await waitFor(() => expect(document.activeElement).toBe(pdf))
    expect(pdf.getAttribute('aria-describedby')).toContain('consegna-file-errore')
  })

  it('il ricontrollo chiede la spunta prima di consegnare', async () => {
    const { container } = render(<ConsegnaTesi {...props} />)
    fireEvent.change(screen.getByLabelText(/Titolo della tesi/), {
      target: { value: 'Il segno e la luce' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: /Relatore/ }), {
      target: { value: 'Mario Rossi' },
    })
    const file = new File([new Uint8Array(30_000)], 'tesi.pdf', { type: 'application/pdf' })
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } })
    fireEvent.click(screen.getByRole('button', { name: 'Controlla e consegna' }))
    const dialogo = await screen.findByRole('dialog')
    expect(dialogo.textContent).toContain('non potrai più modificare')
    const invia = screen.getByRole('button', { name: 'Consegna la tesi' })
    expect(invia.hasAttribute('disabled') || invia.getAttribute('data-disabled') === 'true').toBe(
      true,
    )
    fireEvent.click(screen.getByRole('checkbox'))
    await waitFor(() => expect(invia.hasAttribute('disabled')).toBe(false))
    expect(await axeViolations(dialogo)).toEqual([])
  })

  it('anno e sessione si ricavano dal mese dopo la consegna', () => {
    expect(dataDiscussione(new Date('2026-04-10T10:00:00Z'))).toBe('2026-05')
    expect(dataDiscussione(new Date('2026-08-20T10:00:00Z'))).toBe('2026-09')
  })
})
