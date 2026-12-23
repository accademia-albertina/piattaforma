import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import TesiWordPress from '@/components/admin/TesiWordPress'
import {
  abbinaPdf,
  annoESessione,
  leggiCsv,
  livelloDa,
  nomeProprio,
  righeTesiWp,
  trovaScuola,
  ultimiInvii,
} from '@/lib/tesi-import'

import { axeViolations } from './axe'

// Nomi inventati: i dati veri non stanno nel repository
const CSV = `id,data,nome,titolo,sottotitolo,relatore,correlatore,scuola,livello,file
10,2026-09-20 10:00:00,Anna Prova,"Luce, ombra e ""vuoto""",,Prof. Uno,,Pittura,1° livello | Triennio,anna_prova.pdf
11,2026-10-02 09:00:00,BRUNO ESEMPIO,Il segno,"Su due
righe",Prof. Due,Prof. Tre,Grafica d'arte contemporaeo,2° livello | Biennio,tesi-finale.pdf
12,2026-10-05 09:00:00,Anna Prova,"Luce, ombra e vuoto (definitiva)",,Prof. Uno,,Pittura,1° livello | Triennio,anna_prova_v2.pdf
`

describe('Importazione delle tesi dal WordPress: lettura del CSV', () => {
  it('legge virgolette, virgole e a capo dentro i campi', () => {
    const righe = leggiCsv(CSV)
    expect(righe).toHaveLength(4)
    expect(righe[1][3]).toBe('Luce, ombra e "vuoto"')
    expect(righe[2][4]).toBe('Su due\nrighe')
  })

  it('segnala le colonne mancanti', () => {
    expect(() => righeTesiWp('id,nome\n1,x')).toThrow(/mancano le colonne: data/)
  })

  it('tiene solo l’ultimo invio di chi ha consegnato più volte', () => {
    const righe = ultimiInvii(righeTesiWp(CSV))
    expect(righe.map((r) => r.wpId).sort()).toEqual([11, 12])
  })
})

describe('Importazione delle tesi: scuola, livello, periodo', () => {
  const scuole = [
    { id: 1, nome: 'Pittura' },
    { id: 2, nome: 'Grafica d’arte' },
    { id: 3, nome: 'Nuove tecnologie per l’arte' },
  ]
  it('riconosce la scuola anche con refusi e apostrofi diversi', () => {
    expect(trovaScuola("Grafica d'arte contemporaeo", scuole)?.id).toBe(2)
    expect(trovaScuola('NUOVE TECNOLOGIE', scuole)?.id).toBe(3)
    expect(trovaScuola('Restauro', scuole)).toBeNull()
  })
  it('ricava il livello', () => {
    expect(livelloDa('1° livello | Triennio')).toBe('triennio')
    expect(livelloDa('2° livello | Biennio')).toBe('biennio')
    expect(livelloDa('')).toBeNull()
  })
  it('ricava anno accademico e sessione dalla data di consegna', () => {
    expect(annoESessione('2026-10-02 09:00:00')).toEqual({
      annoAccademico: '2025/2026',
      sessione: 'autunnale',
    })
    expect(annoESessione('2026-06-10')?.sessione).toBe('estiva')
    expect(annoESessione('2026-12-16')).toEqual({
      annoAccademico: '2025/2026',
      sessione: 'invernale',
    })
    // Invernale a cavallo dell'anno: febbraio 2027 chiude ancora il 2025/2026
    expect(annoESessione('2027-02-10')).toEqual({
      annoAccademico: '2025/2026',
      sessione: 'invernale',
    })
    expect(annoESessione('ieri')).toBeNull()
  })
  it('scrive i nomi tutti maiuscoli come nomi propri', () => {
    expect(nomeProprio('BRUNO  ESEMPIO')).toBe('Bruno Esempio')
    expect(nomeProprio("maria d'angelo")).toBe("Maria D'Angelo")
    expect(nomeProprio('Anna De Prova')).toBe('Anna De Prova')
  })
})

describe('Importazione delle tesi: abbinamento ai PDF di Drive', () => {
  const righe = ultimiInvii(righeTesiWp(CSV))
  it('abbina per nome del file, altrimenti per nome e cognome', () => {
    const file = [
      { id: 'a', name: 'anna_prova_v2.pdf' },
      { id: 'b', name: 'Tesi Esempio Bruno.PDF' },
      { id: 'c', name: 'altro.pdf' },
      { id: 'd', name: 'note.docx' },
    ]
    const { abbinate, senzaPdf, pdfAvanzati } = abbinaPdf(righe, file)
    expect(Object.fromEntries(abbinate.map((a) => [a.riga.wpId, a.file.id]))).toEqual({
      12: 'a',
      11: 'b',
    })
    expect(senzaPdf).toEqual([])
    expect(pdfAvanzati.map((f) => f.id)).toEqual(['c'])
  })
  it('non indovina quando più file hanno lo stesso nome dello studente', () => {
    const file = [
      { id: 'x', name: 'Bruno Esempio parte 1.pdf' },
      { id: 'y', name: 'Bruno Esempio parte 2.pdf' },
    ]
    const { senzaPdf } = abbinaPdf(righe, file)
    expect(senzaPdf.map((r) => r.wpId).sort()).toEqual([11, 12])
  })
})

describe('Sezione «Tesi dal sito WordPress» in Integrazioni', () => {
  afterEach(cleanup)

  it('mostra il modulo per il CSV ed è accessibile', async () => {
    const { container } = render(<TesiWordPress stato={null} importate={0} attivo />)
    expect(screen.getByLabelText('File CSV degli invii del modulo Tesi').getAttribute('type')).toBe(
      'file',
    )
    expect(container.querySelector('form')?.getAttribute('enctype')).toBe('multipart/form-data')
    expect(await axeViolations(container)).toEqual([])
  })

  it('riepiloga l’ultima importazione', async () => {
    const { container } = render(
      <TesiWordPress
        importate={2}
        attivo
        stato={{
          righe: 3,
          importate: 2,
          giaPresenti: 0,
          senzaPdf: ['Anna Prova – Luce'],
          scartate: [],
          pdfNonAbbinati: ['vecchia.pdf', 'altra.pdf'],
          finitoIl: '2026-12-22T15:00:00.000Z',
        }}
      />,
    )
    expect(screen.getByText(/2 tesi importate, 0 già presenti, su 3 nel file/)).toBeTruthy()
    expect(screen.getByText('1 tesi senza PDF nella cartella')).toBeTruthy()
    expect(screen.getByText('2 PDF della cartella senza tesi corrispondente')).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })

  it('senza Drive collegato non offre il modulo', () => {
    render(<TesiWordPress stato={null} importate={0} attivo={false} />)
    expect(screen.queryByRole('button', { name: 'Importa le tesi' })).toBeNull()
    expect(screen.getByText(/Prima collega Google Drive/)).toBeTruthy()
  })
})
