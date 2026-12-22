'use client'

import { type ReactNode, useEffect } from 'react'

/**
 * Nomi accessibili che i componenti di Payload non danno (verifica axe del 22/12/2026):
 * frecce della paginazione, caselle di selezione delle righe, menu "⋯", pulsante che
 * cancella una data, menu a tendina e editor di testo senza etichetta collegata.
 * Senza nome un lettore di schermo legge solo "pulsante" o "casella di controllo".
 * Si aggiunge il nome solo dove manca: se Payload un giorno lo mette, vince il suo.
 */

function senzaNome(el: Element): boolean {
  const label = el.getAttribute('aria-label')
  if (label && label.trim()) return false
  const by = el.getAttribute('aria-labelledby')
  // Payload a volte collega l'elemento a sé stesso (es. "select-all"): non conta
  if (by && by.split(/\s+/).some((id) => id !== el.id && document.getElementById(id))) return false
  if (
    el.id &&
    [...el.ownerDocument.querySelectorAll('label[for]')].some(
      (l) => l.getAttribute('for') === el.id,
    )
  )
    return false
  if (el.closest('label')) return false
  return !(el.textContent || '').trim() && !el.getAttribute('title')
}

function nomina(el: Element, nome: string) {
  if (!senzaNome(el)) return
  el.setAttribute('aria-label', nome)
  if (el.getAttribute('aria-labelledby') === el.id) el.removeAttribute('aria-labelledby')
}

/** Testo dell'etichetta del campo che contiene l'elemento (es. "Categorie"). */
function etichettaCampo(el: Element): string {
  // .field-type e non [class*="field-type"]: .field-type__wrap è più vicino ma non ha l'etichetta
  const campo = el.closest('.field-type') ?? el.closest('.rich-text-lexical')
  const label = campo?.querySelector('label, .field-label')
  return (label?.textContent || '').replace(/\*/g, '').trim()
}

export function nominaElementi(root: ParentNode) {
  root.querySelectorAll('.clickable-arrow--left').forEach((b) => nomina(b, 'Pagina precedente'))
  root.querySelectorAll('.clickable-arrow--right').forEach((b) => nomina(b, 'Pagina successiva'))
  root
    .querySelectorAll('.date-time-picker__clear-button')
    .forEach((b) => nomina(b, 'Cancella la data'))
  root.querySelectorAll('button.popup-button').forEach((b) => nomina(b, 'Altre opzioni'))

  // Caselle di selezione negli elenchi
  root
    .querySelectorAll('input#select-all')
    .forEach((c) => nomina(c, 'Seleziona tutte le righe della pagina'))
  root.querySelectorAll('tr input[type="checkbox"]').forEach((c) => {
    const riga = c.closest('tr')
    const cella = [...(riga?.querySelectorAll('td') || [])].find(
      (td) => !td.contains(c) && (td.textContent || '').trim(),
    )
    const testo = (cella?.textContent || '').trim().slice(0, 80)
    nomina(c, testo ? `Seleziona “${testo}”` : 'Seleziona la riga')
  })

  // Menu a tendina (react-select), date ed editor di testo: nome dall'etichetta del campo
  root.querySelectorAll('input[id^="react-select-"], .date-time-picker input').forEach((i) => {
    const nome = etichettaCampo(i)
    if (nome) nomina(i, nome)
  })
  root.querySelectorAll('.ContentEditable__root[contenteditable="true"]').forEach((e) => {
    const nome = etichettaCampo(e)
    nomina(e, nome ? `${nome}, editor di testo` : 'Editor di testo')
  })

  // Freccia del menu a tendina: nascosta ai lettori di schermo ma raggiungibile col Tab.
  // Si apre già dal campo con le frecce, quindi la si toglie dal giro del Tab.
  root
    .querySelectorAll(
      '[aria-hidden="true"].dropdown-indicator, [aria-hidden="true"].clear-indicator',
    )
    .forEach((d) => {
      if (d.getAttribute('tabindex') !== '-1') d.setAttribute('tabindex', '-1')
    })
}

export default function AccessibilitaPannello({ children }: { children?: ReactNode }) {
  useEffect(() => {
    nominaElementi(document)
    let attesa = 0
    // Le viste del pannello si ridisegnano spesso: un controllo per fotogramma basta
    const osservatore = new MutationObserver(() => {
      if (attesa) return
      attesa = requestAnimationFrame(() => {
        attesa = 0
        nominaElementi(document)
      })
    })
    osservatore.observe(document.body, { subtree: true, childList: true })
    return () => {
      osservatore.disconnect()
      cancelAnimationFrame(attesa)
    }
  }, [])
  return <>{children}</>
}
