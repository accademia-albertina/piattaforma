/**
 * Voce «Archivio tesi» nel mega menu, sotto Studente, subito dopo «Tesi» (2026-12-22).
 * Si aggiunge solo se nel menu salvato non c’è già un link all’archivio; il menu predefinito
 * (src/lib/navigazione.ts) ce l’ha già. L’archivio resta riservato: chi non ha fatto
 * l’accesso arriva alla pagina di login.
 */
import type { Payload } from 'payload'

import { PERCORSI } from '@/lib/percorsi'
import type { Navigazione } from '@/payload-types'

type Gruppo = NonNullable<NonNullable<Navigazione['colonne']>[number]['gruppi']>[number]
type Voce = NonNullable<Gruppo['voci']>[number]

const VOCE: Voce = { etichetta: 'Archivio tesi', tipo: 'percorso', url: PERCORSI.archivioTesi }

/** Gruppi con la voce aggiunta, o null se non c’è niente da fare. Funzione pura. */
export function conArchivioTesi(colonne: Navigazione['colonne']): Navigazione['colonne'] | null {
  const tutte = (colonne ?? []).flatMap((c) => c.gruppi ?? []).flatMap((g) => g.voci ?? [])
  if (tutte.length === 0 || tutte.some((v) => v.url === PERCORSI.archivioTesi)) return null
  let aggiunta = false
  const nuove = (colonne ?? []).map((c) => ({
    ...c,
    gruppi: (c.gruppi ?? []).map((g) => {
      if (aggiunta || g.titolo !== 'Studente') return g
      const voci = [...(g.voci ?? [])]
      const tesi = voci.findIndex((v) => v.url === '/studente/tesi' || v.etichetta === 'Tesi')
      voci.splice(tesi >= 0 ? tesi + 1 : voci.length, 0, VOCE)
      aggiunta = true
      return { ...g, voci }
    }),
  }))
  return aggiunta ? nuove : null
}

export async function aggiungiArchivioTesiAlMenu(payload: Payload) {
  const n = await payload.findGlobal({ slug: 'navigazione', depth: 0, overrideAccess: true })
  const colonne = conArchivioTesi(n.colonne)
  if (!colonne) return
  await payload.updateGlobal({ slug: 'navigazione', data: { colonne }, overrideAccess: true })
  payload.logger.info('Menu: aggiunta la voce Archivio tesi sotto Studente.')
}
