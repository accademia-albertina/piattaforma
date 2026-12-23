import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { nominaElementi } from '@/components/admin/AccessibilitaPannello'
import { ElencoDocumenti } from '@/components/ElencoDocumenti/ElencoDocumenti'
import { Testo } from '@/components/Testo/Testo'
import { DICHIARAZIONE, SEGNALAZIONI } from '@/seed/accessibilita/testo'

import { axeViolations } from './axe'

afterEach(cleanup)

const testo = (t: string) => ({ type: 'text', text: t, format: 0, version: 1 })

describe('Testi delle pagine', () => {
  it('un titolo 1 nel testo diventa titolo 2: uno solo per pagina', async () => {
    const dati = {
      root: {
        type: 'root',
        version: 1,
        children: [
          { type: 'heading', tag: 'h1', version: 1, children: [testo('Condizioni d’uso')] },
          { type: 'paragraph', version: 1, children: [testo('Testo.')] },
        ],
      },
    }
    const { container } = render(<Testo data={dati} />)
    expect(container.querySelector('h1')).toBeNull()
    expect(screen.getByRole('heading', { level: 2, name: 'Condizioni d’uso' })).toBeTruthy()
    expect(await axeViolations(container)).toEqual([])
  })

  it('i link con “nuova scheda” lo dicono a chi usa un lettore di schermo', () => {
    const dati = {
      root: {
        type: 'root',
        version: 1,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [
              {
                type: 'link',
                version: 3,
                fields: { linkType: 'custom', url: 'https://www.mur.gov.it', newTab: true },
                children: [testo('Ministero')],
              },
            ],
          },
        ],
      },
    }
    render(<Testo data={dati} />)
    // jsdom toglie lo spazio iniziale del testo nascosto; il browser lo legge
    const link = screen.getByRole('link', { name: /^Ministero ?\(si apre in una nuova scheda\)$/ })
    expect(link.getAttribute('target')).toBe('_blank')
  })
})

describe('Pannello: nomi accessibili che Payload non dà', () => {
  it('frecce, caselle, menu “⋯”, date, menu a tendina ed editor ricevono un nome', () => {
    document.body.innerHTML = `
      <button class="clickable-arrow clickable-arrow--left"><svg></svg></button>
      <button class="clickable-arrow clickable-arrow--right"><svg></svg></button>
      <button class="popup-button"><svg></svg></button>
      <table><tbody><tr>
        <td><input type="checkbox" id="riga1" aria-label=""></td><td><a href="#">Bando 2027</a></td>
      </tr></tbody></table>
      <input type="checkbox" id="select-all" aria-labelledby="select-all" aria-label="">
      <div class="field-type select">
        <label class="field-label" for="field-roles">Ruoli<span class="required">*</span></label>
        <div class="field-type__wrap"><input id="react-select-3-input">
          <div class="dropdown-indicator" aria-hidden="true" tabindex="0"></div></div>
      </div>
      <div class="field-type date">
        <label class="field-label">Data di pubblicazione</label>
        <div class="date-time-picker"><input type="text" value="22 dic 2026">
          <button class="date-time-picker__clear-button"></button></div>
      </div>
      <div class="field-type richText">
        <label class="field-label">Testo</label>
        <div class="ContentEditable__root" contenteditable="true"></div>
      </div>
      <button class="clickable-arrow clickable-arrow--right" aria-label="Avanti">›</button>
    `
    nominaElementi(document)
    const nome = (sel: string) => document.querySelector(sel)?.getAttribute('aria-label')
    expect(nome('.clickable-arrow--left')).toBe('Pagina precedente')
    expect(nome('.clickable-arrow--right')).toBe('Pagina successiva')
    expect(nome('.popup-button')).toBe('Altre opzioni')
    expect(nome('#riga1')).toBe('Seleziona “Bando 2027”')
    expect(nome('#select-all')).toBe('Seleziona tutte le righe della pagina')
    expect(document.querySelector('#select-all')?.hasAttribute('aria-labelledby')).toBe(false)
    expect(nome('#react-select-3-input')).toBe('Ruoli')
    expect(nome('.date-time-picker input')).toBe('Data di pubblicazione')
    expect(nome('.date-time-picker__clear-button')).toBe('Cancella la data')
    expect(nome('.ContentEditable__root')).toBe('Testo, editor di testo')
    expect(document.querySelector('.dropdown-indicator')?.getAttribute('tabindex')).toBe('-1')
    // se Payload il nome lo dà già, resta il suo
    expect(nome('[aria-label="Avanti"]')).toBe('Avanti')
  })
})

describe('Note dei documenti', () => {
  it('l’HTML importato da WordPress non si vede come testo', () => {
    const nota = '<strong>Relazioni</strong>\n&nbsp;\n\n<strong>Provvedimenti</strong>'
    const { container } = render(
      <ElencoDocumenti documenti={[{ nome: 'Piano', url: '/piano.pdf', nota }]} />,
    )
    expect(container.textContent).toContain('Relazioni\n\nProvvedimenti')
    expect(container.textContent).not.toContain('<strong>')
  })
})

describe('Dichiarazione di accessibilità', () => {
  it('ha le sezioni del modello AgID e rimanda al modulo di segnalazione', () => {
    for (const sezione of [
      'Stato di conformità',
      'Contenuti non accessibili',
      'Redazione della dichiarazione',
      'Feedback e recapiti',
      'Procedura di attuazione',
    ])
      expect(DICHIARAZIONE.html).toContain(`<h2>${sezione}</h2>`)
    expect(DICHIARAZIONE.html).toContain('parzialmente conforme')
    expect(DICHIARAZIONE.html).toContain('/contatti/segnala-un-problema?tipo=accessibilita')
    expect(SEGNALAZIONI.html).toContain('/contatti/segnala-un-problema?tipo=accessibilita')
    expect(SEGNALAZIONI.html).not.toContain('modulo sottostante')
  })
})
