// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { aggiornaAccessibilita } from '@/seed/accessibilita'
import { PERCORSO_DICHIARAZIONE, PERCORSO_SEGNALAZIONI } from '@/seed/accessibilita/testo'

let payload: Payload

const PERCORSI = [PERCORSO_DICHIARAZIONE, PERCORSO_SEGNALAZIONI]

describe('Dichiarazione e Segnalazioni di accessibilità', () => {
  const pulisci = () =>
    payload.delete({ collection: 'pagine', where: { percorso: { in: PERCORSI } } })

  const leggi = async (percorso: string) =>
    (
      await payload.find({
        collection: 'pagine',
        where: { percorso: { equals: percorso } },
        depth: 0,
        limit: 1,
      })
    ).docs[0]

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    // Come arriva da WordPress: rimanda a un “modulo sottostante” che sul sito nuovo non c'è
    await payload.create({
      collection: 'pagine',
      data: { titolo: 'Segnalazioni di accessibilità', slug: PERCORSO_SEGNALAZIONI },
      draft: false,
    })
  })

  afterAll(pulisci)

  it('crea la dichiarazione con le sezioni del modello AgID', async () => {
    await aggiornaAccessibilita(payload)
    const pagina = await leggi(PERCORSO_DICHIARAZIONE)
    expect(pagina?.titolo).toBe('Dichiarazione di accessibilità')
    expect(pagina?._status).toBe('published')
    const testo = JSON.stringify(pagina?.blocchi)
    for (const sezione of [
      'Stato di conformità',
      'Contenuti non accessibili',
      'Redazione della dichiarazione',
      'Feedback e recapiti',
      'Procedura di attuazione',
    ])
      expect(testo).toContain(sezione)
    // il meccanismo di feedback è il modulo già impostato su “Accessibilità”
    expect(testo).toContain('/contatti/segnala-un-problema?tipo=accessibilita')
  })

  it('collega la pagina Segnalazioni al modulo', async () => {
    const pagina = await leggi(PERCORSO_SEGNALAZIONI)
    expect(JSON.stringify(pagina?.blocchi)).toContain(
      '/contatti/segnala-un-problema?tipo=accessibilita',
    )
  })

  it('si applica una volta: le modifiche fatte poi nel pannello restano', async () => {
    const pagina = await leggi(PERCORSO_DICHIARAZIONE)
    await payload.update({
      collection: 'pagine',
      id: pagina!.id,
      data: { sommario: 'Modificato da Gerardo' },
    })
    await aggiornaAccessibilita(payload)
    const dopo = await payload.find({
      collection: 'pagine',
      where: { percorso: { equals: PERCORSO_DICHIARAZIONE } },
      depth: 0,
    })
    expect(dopo.totalDocs).toBe(1)
    expect(dopo.docs[0].sommario).toBe('Modificato da Gerardo')
  })
})
