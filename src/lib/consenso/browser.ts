'use client'

/**
 * Consenso nel browser: legge e scrive il cookie, avvisa i componenti quando cambia e apre il
 * pannello delle preferenze da qualunque punto della pagina (footer, Cookie policy, segnaposto).
 */
import { useSyncExternalStore } from 'react'

import {
  COOKIE_CONSENSO,
  COOKIE_STATISTICHE,
  leggiValore,
  nuovoConsenso,
  scriviValore,
  type CategoriaFacoltativa,
  type Consenso,
  type Scelte,
} from './regole'

const EVENTO_CAMBIO = 'albertina:consenso'
const EVENTO_PREFERENZE = 'albertina:preferenze-cookie'

function valoreCookie(nome: string) {
  const riga = document.cookie.split('; ').find((r) => r.startsWith(`${nome}=`))
  return riga ? riga.slice(nome.length + 1) : null
}

// Cache: useSyncExternalStore vuole lo stesso oggetto finché il cookie non cambia
let ultimoValore: string | null | undefined
let ultimoConsenso: Consenso | null = null

export function leggiConsenso(): Consenso | null {
  if (typeof document === 'undefined') return null
  const valore = valoreCookie(COOKIE_CONSENSO)
  if (valore !== ultimoValore) {
    ultimoValore = valore
    ultimoConsenso = leggiValore(valore)
  }
  return ultimoConsenso
}

/** Cancella i cookie di statistica di prima parte rimasti (sul dominio e sul dominio padre). */
export function cancellaCookieStatistiche() {
  const nomi = document.cookie
    .split('; ')
    .map((r) => r.split('=')[0])
    .filter((n) => COOKIE_STATISTICHE.test(n))
  const host = location.hostname
  const domini = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]
  for (const n of nomi)
    for (const d of domini)
      document.cookie = `${n}=; Path=/; Max-Age=0${d ? `; Domain=${d}` : ''}`
}

export function salvaConsenso(scelte: Scelte) {
  const prima = leggiConsenso()
  const c = nuovoConsenso(scelte)
  document.cookie = scriviValore(c, location.protocol === 'https:')
  if (prima?.scelte.statistiche && !c.scelte.statistiche) cancellaCookieStatistiche()
  window.dispatchEvent(new CustomEvent(EVENTO_CAMBIO, { detail: c }))
  return c
}

/** Aggiunge una categoria alle scelte già fatte (es. “Mostra sempre mappe e video”). */
export function consentiCategoria(categoria: CategoriaFacoltativa) {
  const attuali = leggiConsenso()?.scelte ?? { esterni: false, statistiche: false }
  return salvaConsenso({ ...attuali, [categoria]: true })
}

export function apriPreferenzeCookie() {
  window.dispatchEvent(new Event(EVENTO_PREFERENZE))
}

export function quandoApriPreferenze(fn: () => void) {
  window.addEventListener(EVENTO_PREFERENZE, fn)
  return () => window.removeEventListener(EVENTO_PREFERENZE, fn)
}

function iscriviti(fn: () => void) {
  window.addEventListener(EVENTO_CAMBIO, fn)
  // Un'altra scheda può cambiare le scelte: il cookie è lo stesso
  window.addEventListener('focus', fn)
  return () => {
    window.removeEventListener(EVENTO_CAMBIO, fn)
    window.removeEventListener('focus', fn)
  }
}

/**
 * Scelte attuali. `pronto` è false durante il rendering sul server e nella prima idratazione:
 * finché non è true non si mostra né il banner né il contenuto esterno.
 */
export function useConsenso(): { consenso: Consenso | null; pronto: boolean } {
  const consenso = useSyncExternalStore(iscriviti, leggiConsenso, () => null)
  const pronto = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
  return { consenso, pronto }
}

const noop = () => () => {}

/** true se la persona ha acconsentito a questa categoria. */
export function useConsensoCategoria(categoria: CategoriaFacoltativa) {
  const { consenso, pronto } = useConsenso()
  return { consentito: pronto && consenso?.scelte[categoria] === true, pronto }
}
