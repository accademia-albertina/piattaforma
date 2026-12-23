import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { describe, expect, it, beforeAll } from 'vitest'

import { databaseRaggiungibile } from '@/lib/salute'
import { config as configProxy } from '@/proxy'

describe('Controllo di salute per il monitoraggio esterno', () => {
  let payload: Payload

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('il database risponde', async () => {
    expect(await databaseRaggiungibile(payload)).toBe(true)
  })

  it('una query che fallisce dà esito negativo senza lanciare errori', async () => {
    const guasto = { db: { drizzle: { execute: () => Promise.reject(new Error('connessione rifiutata')) } } }
    expect(await databaseRaggiungibile(guasto)).toBe(false)
  })

  it('un database che non risponde in tempo dà esito negativo', async () => {
    const bloccato = { db: { drizzle: { execute: () => new Promise(() => {}) } } }
    expect(await databaseRaggiungibile(bloccato, 50)).toBe(false)
  })

  it('i controlli di salute non chiedono la password dell’anteprima, il resto sì', () => {
    const regola = new RegExp(`^${configProxy.matcher[0]}$`)
    expect(regola.test('/salute')).toBe(false)
    expect(regola.test('/salute/completa')).toBe(false)
    expect(regola.test('/salute/altro')).toBe(true)
    expect(regola.test('/pannello-finto')).toBe(true)
    expect(regola.test('/')).toBe(true)
  })
})

describe('Link a Stato del sito e Crediti', () => {
  it('compare in fondo al footer, una sola volta anche se l’avvio si ripete', async () => {
    const payload = await getPayload({ config: await config })
    const { aggiornaLinkPagine } = await import('@/seed/link-pagine')
    await aggiornaLinkPagine(payload)
    await aggiornaLinkPagine(payload)
    const nav = (await payload.findGlobal({ slug: 'navigazione', overrideAccess: true })) as {
      footerLegale?: { url?: string | null }[] | null
    }
    const stato = (nav.footerLegale ?? []).filter((v) => v.url === '/stato')
    expect(stato).toHaveLength(1)
    const crediti = (nav.footerLegale ?? []).filter((v) => v.url === '/crediti')
    expect(crediti).toHaveLength(1)
  })
})

describe('Assistenza rimanda alla pagina Stato del sito', () => {
  it('aggiunge il collegamento una sola volta', async () => {
    const payload = await getPayload({ config: await config })
    const { creaPagineNuove } = await import('@/seed/pagine-nuove')
    const { correzioniRevisione } = await import('@/seed/correzioni-revisione')
    await creaPagineNuove(payload)
    await correzioniRevisione(payload)
    await correzioniRevisione(payload)
    const { docs } = await payload.find({
      collection: 'pagine',
      where: { percorso: { equals: 'assistenza' } },
      depth: 0,
      overrideAccess: true,
    })
    const blocchi = JSON.stringify(docs[0]?.blocchi ?? [])
    expect(blocchi.split('"/stato"').length - 1).toBe(1)
  })
})
