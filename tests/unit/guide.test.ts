import { describe, expect, it } from 'vitest'

import { SEZIONI_PANNELLO, type SezionePannello } from '@/access/pannello'
import { BACKEND_ROLES } from '@/access/roles'
import { GUIDE, guideDi } from '@/content/guide'

const ids = (roles: string[]) => guideDi({ roles }).map((g) => g.id)

describe('Guide del pannello per ruolo', () => {
  it('il docente vede solo le guide di ciò che può modificare', () => {
    expect(ids(['docente'])).toEqual([
      'primi-passi',
      'bozze',
      'avvisi',
      'file',
      'profilo',
      'corsi-docente',
      'iscritti',
      'esami-docente',
    ])
  })

  it('il dottorando ha solo la guida al proprio profilo', () => {
    expect(ids(['dottorando'])).toEqual(['primi-passi', 'profilo-dottorando'])
    expect(ids(['vicedirezione'])).toContain('dottorandi')
  })

  it('la segreteria vede pagine e calendari, non Albo né utenti', () => {
    const s = ids(['segreteria'])
    expect(s).toContain('pagine')
    expect(s).toContain('calendari')
    expect(s).toContain('finestre')
    expect(s).toContain('appelli')
    expect(s).not.toContain('albo')
    expect(s).not.toContain('utenti')
    expect(s).not.toContain('corsi-docente')
  })

  it('la vicedirezione gestisce corsi e docenti ma non utenti e menu', () => {
    const v = ids(['vicedirezione'])
    expect(v).toContain('corsi-docenti')
    expect(v).not.toContain('utenti')
    expect(v).not.toContain('menu')
  })

  it("l'admin vede tutte le guide; chi non entra nel pannello solo i primi passi", () => {
    expect(ids(['admin'])).toEqual(GUIDE.map((g) => g.id))
    expect(ids(['studente'])).toEqual(['primi-passi'])
  })

  it('ogni sezione del pannello ha la sua guida', () => {
    // Sezioni spiegate dentro una guida con un altro nome
    const altrove: Partial<Record<SezionePannello, string>> = {
      corsi: 'corsi-docenti',
      docenti: 'corsi-docenti',
      dottorandi: 'dottorandi',
      'archivio-tesi': 'tesi',
      'iscrizioni-corsi': 'finestre',
      appelli: 'appelli',
      'iscrizioni-esami': 'appelli',
    }
    const id = new Set(GUIDE.map((g) => g.id))
    const scoperte = SEZIONI_PANNELLO.filter(
      (s) =>
        // Il changelog si legge soltanto
        s !== 'changelog' && !GUIDE.some((g) => g.sezione === s) && !id.has(altrove[s] ?? ''),
    )
    expect(scoperte).toEqual([])
  })

  it('ogni ruolo del pannello ha una guida oltre ai primi passi', () => {
    for (const r of BACKEND_ROLES) expect(ids([r]).length, r).toBeGreaterThan(1)
  })

  it('ogni guida ha almeno una schermata', () => {
    expect(GUIDE.filter((g) => !g.schermate?.length).map((g) => g.id)).toEqual([])
  })

  it('ogni guida ha passi e un id unico', () => {
    expect(new Set(GUIDE.map((g) => g.id)).size).toBe(GUIDE.length)
    for (const g of GUIDE) expect(g.passi.length).toBeGreaterThan(0)
  })
})
