import { describe, expect, it } from 'vitest'

import {
  annoDiCorso,
  corsiSenzaInsegnamento,
  esitoIscrizione,
  pianoDelloStudente,
  type CorsoPerPiano,
  type VoceDiPiano,
} from '@/lib/piano-studi'

const PITTURA = 1
const SCENOGRAFIA = 2
const AA = '2026/2027'

const voce = (
  v: Partial<VoceDiPiano> & Pick<VoceDiPiano, 'denominazione' | 'anno'>,
): VoceDiPiano => ({
  scuola: PITTURA,
  livello: 'triennio',
  indirizzo: null,
  ordinamento: null,
  codice: null,
  ...v,
})

const corso = (id: number, titolo: string, piani: VoceDiPiano[]): CorsoPerPiano => ({
  id,
  titolo,
  livelli: ['triennio'],
  piani,
})

// Pittura triennio: Pittura 1/2/3 (stesso corso), Anatomia 1 con due docenti alternativi,
// Stile 1 e 2 senza docente (si seguono con i corsi di storia dell'arte, codice ABST47),
// Inglese a scelta del piano. Scenografia ha indirizzi.
const corsi: CorsoPerPiano[] = [
  corso(10, 'Pittura', [
    voce({ denominazione: 'Pittura 1', anno: '1' }),
    voce({ denominazione: 'Pittura 2', anno: '2' }),
    voce({ denominazione: 'Pittura 3', anno: '3' }),
  ]),
  corso(11, 'Anatomia artistica', [voce({ denominazione: 'Anatomia artistica 1', anno: '1' })]),
  corso(12, 'Anatomia artistica', [voce({ denominazione: 'Anatomia artistica 1', anno: '1' })]),
  corso(20, 'Storia dell’arte moderna', [
    voce({
      scuola: SCENOGRAFIA,
      indirizzo: 'Teatro',
      denominazione: 'Storia dell’arte moderna',
      anno: '1',
      codice: 'ABST47',
    }),
  ]),
  corso(21, 'Storia dell’arte contemporanea', [
    voce({
      scuola: SCENOGRAFIA,
      indirizzo: 'Teatro',
      denominazione: 'Storia dell’arte contemporanea',
      anno: '2',
      codice: 'ABST47',
    }),
  ]),
  corso(30, 'Regia', [
    voce({ scuola: SCENOGRAFIA, indirizzo: 'Teatro', denominazione: 'Regia', anno: '3' }),
  ]),
  corso(40, 'Inglese', [voce({ denominazione: 'Inglese', anno: 'scelta' })]),
  corso(50, 'Fotografia', [
    voce({ scuola: SCENOGRAFIA, indirizzo: 'Teatro', denominazione: 'Fotografia', anno: '1' }),
  ]),
]
const senzaCorso = [
  voce({ denominazione: 'Stile, storia dell’arte e del costume 1', anno: '1', codice: 'ABST47' }),
  voce({ denominazione: 'Stile, storia dell’arte e del costume 2', anno: '2', codice: 'ABST47' }),
  voce({ denominazione: 'Decorazione 3', anno: '3', ordinamento: '2021/2022' }),
]

const profilo = (immatricolazione: string) => ({
  scuola: PITTURA,
  livello: 'triennio' as const,
  immatricolazione,
})

describe('anno di corso', () => {
  it('si calcola dall’immatricolazione; dopo la durata è fuori corso', () => {
    expect(annoDiCorso('2026/2027', AA, 'triennio')).toEqual({ anno: 1, fuoriCorso: false })
    expect(annoDiCorso('2024/2025', AA, 'triennio')).toEqual({ anno: 3, fuoriCorso: false })
    expect(annoDiCorso('2023/2024', AA, 'triennio')).toEqual({ anno: 4, fuoriCorso: true })
    expect(annoDiCorso('2024/2025', AA, 'biennio')).toEqual({ anno: 3, fuoriCorso: true })
  })
})

describe('piano dello studente', () => {
  it('primo anno: solo gli insegnamenti del primo anno e quelli a scelta del piano', () => {
    const p = pianoDelloStudente(profilo('2026/2027'), AA, corsi, senzaCorso)
    expect(p.voci.map((v) => v.voce.denominazione)).toEqual([
      'Anatomia artistica 1',
      'Pittura 1',
      'Stile, storia dell’arte e del costume 1',
      'Inglese',
    ])
    expect(p.corsiDelPiano.sort()).toEqual([10, 11, 12, 20, 21, 40])
  })

  it('secondo anno: anche il primo, per recuperare', () => {
    const p = pianoDelloStudente(profilo('2025/2026'), AA, corsi, senzaCorso)
    expect(p.voci.filter((v) => v.voce.anno === '1')).toHaveLength(3)
    expect(p.voci.some((v) => v.voce.denominazione === 'Pittura 2')).toBe(true)
    expect(p.voci.some((v) => v.voce.denominazione === 'Pittura 3')).toBe(false)
  })

  it('insegnamento senza docente: corsi dello stesso codice in altre scuole', () => {
    const p = pianoDelloStudente(profilo('2026/2027'), AA, corsi, senzaCorso)
    const stile = p.voci.find((v) => v.voce.denominazione.startsWith('Stile'))!
    expect(stile.ripiego).toBe(true)
    expect(stile.corsi.sort()).toEqual([20, 21])
  })

  it('i vecchi ordinamenti valgono solo per chi si è immatricolato entro quell’anno', () => {
    const vecchio = pianoDelloStudente(profilo('2021/2022'), AA, corsi, senzaCorso)
    const nuovo = pianoDelloStudente(profilo('2024/2025'), AA, corsi, senzaCorso)
    expect(vecchio.voci.some((v) => v.voce.denominazione === 'Decorazione 3')).toBe(true)
    expect(nuovo.voci.some((v) => v.voce.denominazione === 'Decorazione 3')).toBe(false)
  })

  it('l’indirizzo conta, anche scritto in modo diverso', () => {
    const p = pianoDelloStudente(
      {
        scuola: SCENOGRAFIA,
        livello: 'triennio',
        indirizzo: 'teatro',
        immatricolazione: '2024/2025',
      },
      AA,
      corsi,
    )
    expect(p.corsiDelPiano.sort()).toEqual([20, 21, 30, 50])
    const altro = pianoDelloStudente(
      {
        scuola: SCENOGRAFIA,
        livello: 'triennio',
        indirizzo: 'Cinema e televisione',
        immatricolazione: '2024/2025',
      },
      AA,
      corsi,
    )
    expect(altro.corsiDelPiano).toEqual([])
  })
})

describe('iscrizioni secondo il piano', () => {
  const piano = pianoDelloStudente(profilo('2025/2026'), AA, corsi, senzaCorso)

  it('docenti alternativi: uno solo per insegnamento', () => {
    expect(esitoIscrizione({ piano, corso: 11, iscritto: [] }).esito).toBe('nel-piano')
    expect(esitoIscrizione({ piano, corso: 12, iscritto: [11] })).toEqual({
      esito: 'doppione',
      corsi: [11],
    })
  })

  it('due corsi di storia dell’arte coprono Stile 1 e Stile 2, il terzo no', () => {
    expect(corsiSenzaInsegnamento(piano, [20, 21])).toEqual([])
    const primo = pianoDelloStudente(profilo('2026/2027'), AA, corsi, senzaCorso)
    expect(corsiSenzaInsegnamento(primo, [20, 21])).toEqual([21])
  })

  it('fuori piano: il primo vale come esame a scelta, il secondo no', () => {
    expect(esitoIscrizione({ piano, corso: 30, iscritto: [] }).esito).toBe('a-scelta')
    expect(esitoIscrizione({ piano, corso: 30, iscritto: [], esameAScelta: 30 }).esito).toBe(
      'a-scelta',
    )
    expect(esitoIscrizione({ piano, corso: 50, iscritto: [30], esameAScelta: 30 })).toEqual({
      esito: 'fuori-piano',
      aScelta: 30,
    })
  })

  it('i corsi autorizzati dalla segreteria passano sempre', () => {
    expect(
      esitoIscrizione({ piano, corso: 50, iscritto: [30], esameAScelta: 30, deroghe: [50] }).esito,
    ).toBe('deroga')
  })
})
