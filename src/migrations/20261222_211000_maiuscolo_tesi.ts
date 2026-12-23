import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

import { nomeProprio, testoTesi } from '@/lib/tesi-import'

type Riga = {
  id: number
  titolo: string
  sottotitolo: string | null
  autore: string
  relatore: string | null
  correlatore: string | null
}

/**
 * Solo dati: le tesi già importate dal WordPress con titoli o nomi tutti in maiuscolo
 * («IL SEGNO», «MARIO ROSSI») si riscrivono come nel resto del sito. Tocca solo le tesi che
 * cambiano davvero: le correzioni fatte a mano nel pannello restano.
 * In SQL e non con payload.find: quello legge tutte le colonne della collezione di oggi,
 * comprese quelle aggiunte dalle migrazioni successive, e su un database nuovo fallirebbe.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  const { rows } = await db.execute(sql`
    SELECT "id", "titolo", "sottotitolo", "autore", "relatore", "correlatore"
    FROM "tesi" WHERE "wp_id" IS NOT NULL`)
  for (const t of rows as Riga[]) {
    const n = {
      titolo: testoTesi(t.titolo),
      sottotitolo: t.sottotitolo ? testoTesi(t.sottotitolo) : t.sottotitolo,
      autore: nomeProprio(t.autore),
      relatore: t.relatore ? nomeProprio(t.relatore) : t.relatore,
      correlatore: t.correlatore ? nomeProprio(t.correlatore) : t.correlatore,
    }
    if ((Object.keys(n) as (keyof typeof n)[]).every((k) => n[k] === t[k])) continue
    await db.execute(sql`
      UPDATE "tesi" SET "titolo" = ${n.titolo}, "sottotitolo" = ${n.sottotitolo},
        "autore" = ${n.autore}, "relatore" = ${n.relatore}, "correlatore" = ${n.correlatore},
        "updated_at" = now()
      WHERE "id" = ${t.id}`)
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare: si torna al maiuscolo solo reimportando
}
