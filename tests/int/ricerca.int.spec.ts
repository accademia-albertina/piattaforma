import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { annoAccademicoCorrente } from '@/access/corsi'
import { cercaPerTipo, cercaTutto, suggerimenti } from '@/lib/ricerca'
import type { Docente, User } from '@/payload-types'

let payload: Payload

const ORA = new Date().toISOString()

/** Anno accademico precedente a quello in corso, es. 2025/2026. */
const annoPrecedente = () => {
  const [a] = annoAccademicoCorrente().split('/').map(Number)
  return `${a - 1}/${a}`
}

describe('Ricerca interna', () => {
  let admin: User
  let attivo: Docente

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const collection of ['avvisi', 'corsi', 'docenti', 'users'] as const)
      await payload.delete({ collection, where: {} })
    admin = await payload.create({
      collection: 'users',
      data: {
        email: 'admin.ricerca@albertina.academy',
        password: 'Password-di-prova-1!',
        roles: ['admin'],
      },
    })
    attivo = await payload.create({
      collection: 'docenti',
      data: { nome: 'Lucia', cognome: 'Zafferani', attivo: true } as Docente,
    })
    await payload.create({
      collection: 'docenti',
      data: { nome: 'Piero', cognome: 'Zafferani', attivo: false } as Docente,
    })
    const corso = (titolo: string, annoAccademico: string, docenti: number[]) =>
      payload.create({
        collection: 'corsi',
        draft: false,
        data: { titolo, livelli: ['triennio'], annoAccademico, docenti, _status: 'published' },
      })
    await corso('Pittura zafferana', annoAccademicoCorrente(), [attivo.id])
    await corso('Pittura zafferana antica', annoPrecedente(), [attivo.id])
    await payload.create({
      collection: 'avvisi',
      draft: false,
      data: {
        titolo: 'Mostra dell’incisione zafferana',
        pubblicatoIl: ORA,
        categorie: ['eventi'],
        _status: 'published',
      },
    })
    await payload.create({
      collection: 'avvisi',
      draft: true,
      data: { titolo: 'Bozza zafferana segreta', pubblicatoIl: ORA, categorie: ['eventi'] },
    })
  })

  afterAll(async () => {
    for (const collection of ['avvisi', 'corsi', 'docenti', 'users'] as const)
      await payload.delete({ collection, where: {} })
  })

  it('cerca in più tipi e lascia fuori docenti non in servizio, corsi di altri anni e bozze', async () => {
    const gruppi = await cercaTutto('zafferan', { user: admin })
    const titoli = Object.fromEntries(gruppi.map((g) => [g.tipo, g.risultati.map((r) => r.titolo)]))
    expect(titoli.docenti).toEqual(['Lucia Zafferani'])
    expect(titoli.corsi).toEqual(['Pittura zafferana'])
    expect(titoli.avvisi).toEqual(['Mostra dell’incisione zafferana'])
  })

  it('trova parole in campi diversi e con l’apostrofo dritto', async () => {
    const corsi = await cercaPerTipo('pittura lucia', 'corsi')
    expect(corsi.risultati.map((r) => r.titolo)).toEqual(['Pittura zafferana'])
    expect(corsi.risultati[0].dettaglio).toBe('Lucia Zafferani')
    const avvisi = await cercaPerTipo("dell'incisione", 'avvisi')
    expect(avvisi.totale).toBe(1)
  })

  it('i suggerimenti mettono prima il risultato più pertinente', async () => {
    const s = await suggerimenti('lucia zafferani')
    expect(s[0]).toMatchObject({ tipo: 'docenti', etichettaTipo: 'Docente' })
    expect(s.map((r) => r.titolo)).not.toContain('Bozza zafferana segreta')
  })

  it('con meno di 2 lettere non cerca', async () => {
    expect(await cercaTutto('z')).toEqual([])
    expect(await suggerimenti(' ')).toEqual([])
  })
})
