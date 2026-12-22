import { describe, expect, it } from 'vitest'

import { PERCORSI, percorsoAggiornato, percorsoCorso } from '@/lib/percorsi'
import { indirizzoDaWp, type CercaSlug } from '@/lib/redirect-wp'
import { mappaPercorsi } from '@/lib/wp-import/contenuti/pagine-html'
import { aggiornaLink } from '@/seed/permalink'

describe('indirizzi per sezione', () => {
  it('gli elenchi di Didattica stanno sotto /didattica', () => {
    expect(PERCORSI.scuole).toBe('/didattica/scuole')
    expect(PERCORSI.corsi).toBe('/didattica/corsi')
    expect(PERCORSI.docenti).toBe('/didattica/docenti')
    expect(PERCORSI.calendari).toBe('/didattica/calendari')
    expect(percorsoCorso('pittura-triennio')).toBe('/didattica/corsi/pittura-triennio')
  })

  it('aggiorna i vecchi indirizzi con query e ancora', () => {
    expect(percorsoAggiornato('/scuole')).toBe('/didattica/scuole')
    expect(percorsoAggiornato('/scuole/pittura/')).toBe('/didattica/scuole/pittura')
    expect(percorsoAggiornato('/corsi?scuola=pittura')).toBe('/didattica/corsi?scuola=pittura')
    expect(percorsoAggiornato('/corsi/x#esami')).toBe('/didattica/corsi/x#esami')
    expect(percorsoAggiornato('/prenotazioni-segreteria/disdici?p=1')).toBe(
      '/studente/segreteria-didattica/prenota/disdici?p=1',
    )
  })

  it('non tocca indirizzi che solo somigliano o sono già nuovi', () => {
    expect(percorsoAggiornato('/docenti-e-staff')).toBeNull()
    expect(percorsoAggiornato('/didattica/corsi')).toBeNull()
    expect(percorsoAggiornato('/avvisi/x')).toBeNull()
    expect(percorsoAggiornato('https://albertina-academy.it/corsi/')).toBeNull()
  })

  it('riscrive i link salvati senza toccare il testo visibile', () => {
    const lexical = {
      root: {
        children: [
          {
            type: 'link',
            fields: { url: '/docenti/mario-rossi', linkType: 'custom' },
            children: [{ type: 'text', text: '/docenti/mario-rossi' }],
          },
        ],
      },
    }
    const blocchi = [{ blockType: 'link', voci: [{ tipo: 'percorso', url: '/calendari' }] }]
    const html = '<p><a href="/scuole/pittura">Pittura</a> e <a href="/avvisi">avvisi</a></p>'
    const r = aggiornaLink({ lexical, blocchi, html })
    expect(r.cambiati).toBe(3)
    expect(JSON.stringify(r.valore)).toContain('"url":"/didattica/docenti/mario-rossi"')
    expect(JSON.stringify(r.valore)).toContain('"text":"/docenti/mario-rossi"')
    expect(JSON.stringify(r.valore)).toContain('"url":"/didattica/calendari"')
    expect((r.valore as { html: string }).html).toBe(
      '<p><a href="/didattica/scuole/pittura">Pittura</a> e <a href="/avvisi">avvisi</a></p>',
    )
  })
})

describe('redirect dagli indirizzi di WordPress', () => {
  const esistenti: Record<string, string[]> = {
    avvisi: ['inizio-lezioni'],
    trasparenza: ['bilancio-2026'],
    scuole: ['pittura'],
    pubblicazioni: ['titolo-molto-lungo'],
  }
  const cerca: CercaSlug = async (c, candidati) =>
    candidati.find((s) => esistenti[c].includes(s)) ?? null
  const pagine = mappaPercorsi([], new Map([['a-balzola', 'andrea-balzola']]))
  const da = (p: string) => indirizzoDaWp(p.split('/').filter(Boolean), cerca, pagine)

  it('avvisi, trasparenza, scuole e Albertina Press per slug', async () => {
    expect(await da('/avviso/inizio-lezioni/')).toBe('/avvisi/inizio-lezioni')
    expect(await da('/avviso/non-ce-piu/')).toBe('/avvisi')
    expect(await da('/amm-trasparente/bilancio-2026/')).toBe(
      '/amministrazione-trasparente/bilancio-2026',
    )
    expect(await da('/scuola/pittura/')).toBe('/didattica/scuole/pittura')
    expect(await da('/pubblicazione-ap/titolo-molto-lungo/')).toBe(
      '/accademia/albertina-press/titolo-molto-lungo',
    )
  })

  it('corsi: corso corrispondente, elenco filtrato o elenco', async () => {
    expect(await da('/corso/allestimento-degli-spazi-espositivi-b/')).toMatch(
      /^\/didattica\/corsi\/allestimento-degli-spazi-espositivi-biennio-/,
    )
    expect(await da('/corso/allestimento-degli-spazi-espositivi-t/')).toBe(
      '/didattica/corsi?q=Allestimento+degli+spazi+espositivi',
    )
    expect(await da('/corso/inventato/')).toBe('/didattica/corsi')
    expect(await da('/esame/inventato/')).toBe('/didattica/esami')
  })

  it('docenti, calendari, categorie, albo e redirect di Rank Math', async () => {
    expect(await da('/docente/a.balzola/')).toBe('/didattica/docenti/andrea-balzola')
    expect(await da('/calendario/calendario-esami-sessione-estiva/')).toBe('/didattica/esami')
    expect(await da('/calendario/orario-lezioni/')).toBe('/didattica/calendari')
    expect(await da('/categoria/lezioni/')).toBe('/avvisi?categoria=lezioni')
    expect(await da('/albo/bandi-di-gara-e-avvisi/')).toBe('/albo/bandi-di-gara')
    // Rank Math: albertina-press/ → accademia/albertina-press/
    expect(await da('/albertina-press/')).toBe('/accademia/albertina-press')
    expect(await da('/didattica/piani-di-studio/')).toBe('/didattica/scuole')
  })

  it('niente redirect su sé stesso o verso il nulla', async () => {
    expect(await da('/accademia/storia-e-sedi')).toBeNull()
    expect(await da('/pagina-che-non-esiste')).toBeNull()
  })
})
