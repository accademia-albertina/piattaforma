/**
 * Voce «Archivio tesi» nel mega menu, sotto Studente, subito dopo «Tesi». C’è solo quando
 * l’archivio è aperto a tutti gli account (globale archivio-tesi); finché lo consultano solo
 * i supervisori (Fede, 2026-12-22) la voce si toglie. Si riallinea all’avvio e quando cambia
 * l’impostazione. Qui anche i supervisori iniziali, assegnati una volta sola.
 */
import type { Payload, PayloadRequest } from 'payload'

import { archivioTesiAperto } from '@/access/tesi'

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

/** Gruppi senza la voce dell’archivio, o null se non c’è. Funzione pura. */
export function senzaArchivioTesi(colonne: Navigazione['colonne']): Navigazione['colonne'] | null {
  const tutte = (colonne ?? []).flatMap((c) => c.gruppi ?? []).flatMap((g) => g.voci ?? [])
  if (!tutte.some((v) => v.url === PERCORSI.archivioTesi)) return null
  return (colonne ?? []).map((c) => ({
    ...c,
    gruppi: (c.gruppi ?? []).map((g) => ({
      ...g,
      voci: (g.voci ?? []).filter((v) => v.url !== PERCORSI.archivioTesi),
    })),
  }))
}

export async function allineaVoceArchivioTesi(payload: Payload, req?: PayloadRequest) {
  const aperto = await archivioTesiAperto(payload)
  const n = await payload.findGlobal({ slug: 'navigazione', depth: 0, overrideAccess: true, req })
  const colonne = aperto ? conArchivioTesi(n.colonne) : senzaArchivioTesi(n.colonne)
  if (!colonne) return
  await payload.updateGlobal({
    slug: 'navigazione',
    data: { colonne },
    overrideAccess: true,
    req,
  })
  payload.logger.info(
    `Menu: ${aperto ? 'aggiunta' : 'tolta'} la voce Archivio tesi sotto Studente.`,
  )
}

/** Supervisori di partenza (Fede, 2026-12-22): solo se non ce n’è ancora nessuno. */
export const SUPERVISORI_INIZIALI = [
  'new@albertina.academy',
  'gestione.dominio@albertina.academy',
  'gerardo.depasquale@albertina.academy',
]

export async function supervisoriTesiIniziali(payload: Payload) {
  const { totalDocs } = await payload.count({
    collection: 'users',
    where: { supervisoreTesi: { equals: true } },
    overrideAccess: true,
  })
  if (totalDocs > 0) return
  const { docs } = await payload.update({
    collection: 'users',
    where: { email: { in: SUPERVISORI_INIZIALI } },
    data: { supervisoreTesi: true },
    overrideAccess: true,
    context: { senzaRegistro: true },
  })
  if (docs.length)
    payload.logger.info(
      `Archivio tesi: supervisori iniziali ${docs.map((d) => d.email).join(', ')}`,
    )
}
