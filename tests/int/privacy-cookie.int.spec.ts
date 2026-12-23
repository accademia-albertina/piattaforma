// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { CANCELLA_PRENOTAZIONI, puliziaSportello } from '@/lib/pulizia-sportello'
import { aggiornaInformative } from '@/seed/informative'
import {
  ARCHIVIO_TESI,
  ARCHIVIO_TESI_VECCHIO,
  DATA_INFORMATIVE,
  DATA_PRIVACY,
  DURATA_ACCOUNT,
  DURATA_ACCOUNT_VECCHIA,
  EMAIL_PRIVACY,
} from '@/seed/informative/testo'
import { blocchiPagina } from '@/lib/wp-import/contenuti/pagine'

let payload: Payload

const PERCORSI = ['privacy-policy', 'cookie-policy', 'termini-e-condizioni']

describe('Informativa privacy e Cookie policy', () => {
  const pulisci = () =>
    payload.delete({ collection: 'pagine', where: { percorso: { in: PERCORSI } } })

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await pulisci()
    for (const slug of PERCORSI)
      await payload.create({
        collection: 'pagine',
        data: { titolo: 'Vecchio testo WP', slug, _status: 'published' },
        draft: false,
      })
  })

  afterAll(pulisci)

  const leggi = async (percorso: string) =>
    (
      await payload.find({
        collection: 'pagine',
        where: { percorso: { equals: percorso } },
        depth: 0,
        limit: 1,
      })
    ).docs[0]

  it('sostituisce i testi importati da WordPress con quelli della nuova piattaforma', async () => {
    await aggiornaInformative(payload)
    const privacy = await leggi('privacy-policy')
    expect(privacy.titolo).toBe('Informativa privacy')
    const testo = JSON.stringify(privacy.blocchi)
    expect(testo).toContain(EMAIL_PRIVACY)
    expect(testo).toContain('dpo@albertina.academy')
    expect(testo).toContain('12 mesi dopo la data dell’appuntamento')
    // i link interni restano relativi (non diventano link al sito WordPress)
    expect(testo).toContain('"url":"/cookie-policy"')
    expect(testo).not.toContain('albertina-academy.it/cookie-policy')

    const cookie = await leggi('cookie-policy')
    expect(cookie.titolo).toBe('Cookie policy')
    expect(cookie.blocchi?.map((b) => b.blockType)).toEqual(['testo', 'tabellaCookie', 'testo'])

    const note = await leggi('termini-e-condizioni')
    expect(note.titolo).toBe('Note legali')
    const testoNote = JSON.stringify(note.blocchi)
    expect(testoNote).toContain('EUPL 1.2')
    // niente più il vecchio testo WordPress (ticket, divieto di scraping)
    expect(testoNote).not.toContain('ticket')
    expect(testoNote).toContain('"url":"/contatti/segnala-un-problema"')
  })

  it('si applica una volta: le modifiche fatte poi nel pannello restano', async () => {
    const privacy = await leggi('privacy-policy')
    await payload.update({
      collection: 'pagine',
      id: privacy.id,
      data: { titolo: 'Privacy (rivista dal RPD)' },
    })
    await aggiornaInformative(payload)
    expect((await leggi('privacy-policy')).titolo).toBe('Privacy (rivista dal RPD)')
    expect((await leggi('cookie-policy')).blocchi).toHaveLength(3)
  })

  it('corregge una volta archivio delle tesi e durata degli account nelle pagine già salvate', async () => {
    const privacy = await leggi('privacy-policy')
    expect(JSON.stringify(privacy.blocchi)).toContain(ARCHIVIO_TESI)
    const html = `<p>Scrivi a ${EMAIL_PRIVACY}.</p><p>L’archivio raccoglie le tesi. ${ARCHIVIO_TESI_VECCHIO}</p><p>Ultimo aggiornamento: ${DATA_INFORMATIVE}.</p><p>Account. ${DURATA_ACCOUNT_VECCHIA}</p>`
    await payload.update({
      collection: 'pagine',
      id: privacy.id,
      data: { blocchi: await blocchiPagina([{ tipo: 'testo', html }], payload.config) },
    })
    await aggiornaInformative(payload)
    const dopo = await leggi('privacy-policy')
    const testo = JSON.stringify(dopo.blocchi)
    expect(testo).not.toContain(ARCHIVIO_TESI_VECCHIO)
    expect(testo).toContain(ARCHIVIO_TESI)
    expect(testo).not.toContain(DURATA_ACCOUNT_VECCHIA)
    expect(testo).toContain(DURATA_ACCOUNT)
    expect(testo).toContain(`aggiornamento: ${DATA_PRIVACY}`)
    expect(dopo.titolo).toBe('Privacy (rivista dal RPD)')
  })
})

describe('Conservazione dei dati dello sportello', () => {
  beforeAll(async () => {
    payload ??= await getPayload({ config: await config })
    await payload.delete({ collection: 'prenotazioni-segreteria', where: {}, overrideAccess: true })
    await payload.delete({ collection: 'codici-email', where: {}, overrideAccess: true })
  })

  it('cancella le prenotazioni di oltre 12 mesi fa e i codici scaduti, non le altre', async () => {
    const adesso = new Date('2027-06-15T10:00:00Z')
    // Direttamente nel database: le regole della collezione non accettano date passate
    const prenota = (inizio: string, email: string) =>
      payload.db.create({
        collection: 'prenotazioni-segreteria',
        data: { inizio, documento: 'Certificato', email, stato: 'prenotata', tipo: 'segreteria' },
      })
    await prenota('2026-06-01T09:00:00Z', 'vecchia@example.org')
    await prenota('2026-07-01T09:00:00Z', 'recente@example.org')
    const codice = (scadenza: string, email: string) =>
      payload.db.create({
        collection: 'codici-email',
        data: { email, impronta: 'x', scadenza, tentativi: 0, usato: false },
      })
    await codice('2027-06-13T10:00:00Z', 'scaduto@example.org')
    await codice('2027-06-15T10:10:00Z', 'valido@example.org')

    // Accesa (Fede 2026-12-22): senza prenotazioni si tolgono solo i codici scaduti
    expect(CANCELLA_PRENOTAZIONI).toBe(true)
    expect(await puliziaSportello(payload, adesso, { prenotazioni: false })).toEqual({
      prenotazioni: 0,
      codici: 1,
    })
    const esito = await puliziaSportello(payload, adesso)
    expect(esito).toEqual({ prenotazioni: 1, codici: 0 })

    const restano = await payload.find({
      collection: 'prenotazioni-segreteria',
      overrideAccess: true,
      depth: 0,
    })
    expect(restano.docs.map((d) => d.email)).toEqual(['recente@example.org'])
    const codici = await payload.find({ collection: 'codici-email', overrideAccess: true })
    expect(codici.docs.map((d) => d.email)).toEqual(['valido@example.org'])
  })
})
