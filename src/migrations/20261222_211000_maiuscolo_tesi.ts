import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { nomeProprio, testoTesi } from '@/lib/tesi-import'
import { SENZA_REGISTRO } from '@/lib/registro/costanti'

/**
 * Solo dati: le tesi già importate dal WordPress con titoli o nomi tutti in maiuscolo
 * («IL SEGNO», «MARIO ROSSI») si riscrivono come nel resto del sito. Tocca solo i campi che
 * cambiano davvero: le correzioni fatte a mano nel pannello restano.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({
    collection: 'tesi',
    where: { wpId: { exists: true } },
    limit: 5000,
    depth: 0,
    overrideAccess: true,
    req,
  })
  for (const t of docs) {
    const nuovi = {
      titolo: testoTesi(t.titolo),
      sottotitolo: t.sottotitolo ? testoTesi(t.sottotitolo) : t.sottotitolo,
      autore: nomeProprio(t.autore),
      relatore: t.relatore ? nomeProprio(t.relatore) : t.relatore,
      correlatore: t.correlatore ? nomeProprio(t.correlatore) : t.correlatore,
    }
    const data = Object.fromEntries(
      Object.entries(nuovi).filter(([k, v]) => v !== t[k as keyof typeof nuovi]),
    )
    if (!Object.keys(data).length) continue
    await payload.update({
      collection: 'tesi',
      id: t.id,
      data,
      overrideAccess: true,
      context: { [SENZA_REGISTRO]: true },
      req,
    })
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare: si torna al maiuscolo solo reimportando
}
