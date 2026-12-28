/** Mostre ed eventi della Pinacoteca: lo stato si ricava dalle date, nessuno deve aggiornarlo. */

export type Mostra = {
  titolo: string
  testo: string
  luogo?: string
  /** AAAA-MM-GG, giorni compresi. Senza inizio la mostra è già aperta. */
  inizio?: string
  fine: string
  /** Sito esterno della mostra. */
  href?: string
  /** Pagina della mostra: /mostre/<slug>. */
  slug?: string
}

export type StatoMostra = 'in-corso' | 'in-arrivo' | 'conclusa'

export const ETICHETTE_STATO: Record<StatoMostra, string> = {
  'in-corso': 'In corso',
  'in-arrivo': 'In arrivo',
  conclusa: 'Conclusa',
}

/** Il giorno a Torino, qualunque sia il fuso orario del server. */
export const oggiATorino = (adesso = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(adesso)

export function statoMostra(m: Pick<Mostra, 'inizio' | 'fine'>, oggi: string): StatoMostra {
  if (m.fine < oggi) return 'conclusa'
  return m.inizio && m.inizio > oggi ? 'in-arrivo' : 'in-corso'
}

const ORDINE: Record<StatoMostra, number> = { 'in-corso': 0, 'in-arrivo': 1, conclusa: 2 }

/** Prima quelle da vedere (chi chiude prima in testa), poi le prossime, infine le più recenti. */
export function ordinaMostre<T extends Mostra>(mostre: T[], oggi: string) {
  return mostre
    .map((m) => ({ ...m, stato: statoMostra(m, oggi) }))
    .sort((a, b) => {
      if (a.stato !== b.stato) return ORDINE[a.stato] - ORDINE[b.stato]
      if (a.stato === 'conclusa') return b.fine.localeCompare(a.fine)
      if (a.stato === 'in-arrivo') return (a.inizio ?? '').localeCompare(b.inizio ?? '')
      return a.fine.localeCompare(b.fine)
    })
}

const giorno = (data: string, anno: boolean) =>
  new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    ...(anno ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${data}T00:00:00Z`))

/** “29 ottobre – 8 dicembre 2026”, “8 – 23 novembre 2026”, oppure “Fino al 13 dicembre 2026”. */
export function periodoMostra({ inizio, fine }: Pick<Mostra, 'inizio' | 'fine'>) {
  if (inizio === fine) return giorno(fine, true)
  if (inizio && inizio.slice(0, 7) === fine.slice(0, 7))
    return `${Number(inizio.slice(8))} – ${giorno(fine, true)}`
  if (inizio)
    return `${giorno(inizio, inizio.slice(0, 4) !== fine.slice(0, 4))} – ${giorno(fine, true)}`
  return `Fino ${/-(?:08|11)$/.test(fine) ? 'all’' : 'al '}${giorno(fine, true)}`
}

/** Codice di un video da un indirizzo di YouTube (watch, youtu.be, embed, shorts). */
export function idYoutube(indirizzo?: string | null): string | null {
  const m =
    /^https:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:\S*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#]\S*)?$/.exec(
      indirizzo?.trim() ?? '',
    )
  return m?.[1] ?? null
}
