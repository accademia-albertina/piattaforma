import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

import { nomiRelatori, type DocenteNoto } from '@/lib/nomi-relatori'

type Riga = { id: number; relatore: string | null; correlatore: string | null }

/**
 * Solo dati: relatori e correlatori delle tesi già in archivio senza «Prof» e, se il docente è
 * nell'elenco, con nome e cognome. Le tesi nuove passano dalla stessa regola al salvataggio
 * (src/collections/Tesi.ts). In SQL, come maiuscolo_tesi: non dipende dalle colonne future.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  const { rows: docenti } = await db.execute(sql`
    SELECT "nome", "cognome", "nome_completo" AS "nomeCompleto" FROM "docenti"`)
  const { rows } = await db.execute(sql`SELECT "id", "relatore", "correlatore" FROM "tesi"`)
  for (const t of rows as Riga[]) {
    const pulisci = (v: string | null) => (v ? nomiRelatori(v, docenti as DocenteNoto[]) : v)
    const relatore = pulisci(t.relatore)
    const correlatore = pulisci(t.correlatore)
    if (relatore === t.relatore && correlatore === t.correlatore) continue
    await db.execute(sql`
      UPDATE "tesi" SET "relatore" = ${relatore}, "correlatore" = ${correlatore},
        "updated_at" = now()
      WHERE "id" = ${t.id}`)
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare: i titoli tolti non servono
}
