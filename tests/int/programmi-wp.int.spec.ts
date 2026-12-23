import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { annoAccademicoCorrente } from '@/access/corsi'
import { allineaProgrammiWp, programmiWp } from '@/seed/programmi-wp'
import type { Corso, Docente } from '@/payload-types'
import { lexicalToText } from '@/utilities/lexicalText'

let payload: Payload

const lex = (text: string) =>
  ({
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: null,
          textFormat: 0,
          textStyle: '',
          children: [
            { type: 'text', text, format: 0, mode: 'normal', style: '', detail: 0, version: 1 },
          ],
        },
      ],
    },
  }) as Corso['descrizione']

describe('Programmi dei corsi dal WordPress', () => {
  let docente: Docente
  let altro: Docente
  let troncato: Corso
  let riscritto: Corso
  let altroDocente: Corso
  // Un programma vero del WP, già convertito (con elenchi, titoli e tabelle quando ci sono)
  const vero = programmiWp().find((p) => p.descrizione && p.bibliografia && p.altreInformazioni)!

  const corso = (titolo: string, descrizione: string, docenti: number[]) =>
    payload.create({
      collection: 'corsi',
      draft: false,
      overrideAccess: true,
      data: {
        _status: 'published',
        titolo,
        annoAccademico: annoAccademicoCorrente(),
        livelli: ['triennio'],
        docenti,
        descrizione: lex(descrizione),
      },
    })

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    docente = await payload.create({
      collection: 'docenti',
      data: { nome: 'Prova', cognome: 'Programmi', email: 'prova.programmi@albertina.academy' },
    })
    altro = await payload.create({
      collection: 'docenti',
      data: { nome: 'Altra', cognome: 'Programmi', email: 'altra.programmi@albertina.academy' },
    })
    troncato = await corso('Corso troncato pwp', 'Solo il primo paragrafo', [docente.id])
    riscritto = await corso('Corso riscritto pwp', 'Scritto dal docente', [docente.id])
    altroDocente = await corso('Corso altro docente pwp', 'Solo il primo paragrafo', [altro.id])
  })

  afterAll(async () => {
    await payload.delete({ collection: 'corsi', where: { titolo: { like: 'pwp' } } })
    await payload.delete({ collection: 'docenti', where: { id: { in: [docente.id, altro.id] } } })
  })

  it('completa i programmi troncati e lascia quelli cambiati nel pannello', async () => {
    const wp = (corso: number) => ({ ...vero, corso, docente: 'prova.programmi@albertina.academy' })
    const originale = () => ({
      descrizione: lex('Solo il primo paragrafo'),
      bibliografia: null,
      altre: null,
      esoneri: true,
      revisioni: true,
    })
    const programmi = [wp(troncato.id), wp(riscritto.id), wp(altroDocente.id)]
    await allineaProgrammiWp(payload, { programmi, originale: originale as never })

    const leggi = (id: number) => payload.findByID({ collection: 'corsi', id, depth: 0 })
    const [a, b, c] = await Promise.all([
      leggi(troncato.id),
      leggi(riscritto.id),
      leggi(altroDocente.id),
    ])
    const testo = (v: unknown) => lexicalToText(v, 100000)

    expect(testo(a.descrizione)).toBe(testo(vero.descrizione))
    expect(testo(a.bibliografia)).toBe(testo(vero.bibliografia))
    expect(testo(a.altreInformazioni)).toBe(testo(vero.altreInformazioni))
    expect(a._status).toBe('published')

    // Il docente aveva riscritto la descrizione: resta; il resto (vuoto) si completa
    expect(testo(b.descrizione)).toBe('Scritto dal docente')
    expect(testo(b.bibliografia)).toBe(testo(vero.bibliografia))

    // Docente diverso dal WP: il corso non si tocca
    expect(testo(c.descrizione)).toBe('Solo il primo paragrafo')

    // Seconda volta: niente da cambiare
    const prima = a.updatedAt
    await allineaProgrammiWp(payload, { programmi, originale: originale as never })
    expect((await leggi(troncato.id)).updatedAt).toBe(prima)
  })

  it('tutti i programmi convertiti passano la validazione del campo', async () => {
    const c = await corso('Validazione pwp', 'x', [docente.id])
    for (const p of programmiWp()) {
      await payload.update({
        collection: 'corsi',
        id: c.id,
        overrideAccess: true,
        data: {
          descrizione: p.descrizione,
          bibliografia: p.bibliografia,
          altreInformazioni: p.altreInformazioni,
        },
      })
    }
  }, 300_000)
})
