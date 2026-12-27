import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

import { AVVISI_PER_FIRMA, leggiFirmaWp, TITOLI_DOCENTI } from '@/seed/firme-wp'

/**
 * Solo dati: titolo dei docenti (Prof. / Prof.ssa) e firma degli avvisi importati da WordPress.
 * In SQL perché sono più di mille: niente versioni nuove e la data di modifica resta quella vera.
 * Si aggiorna anche l'ultima versione, che è quella che il pannello apre.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [titolo, email] of Object.entries(TITOLI_DOCENTI)) {
    await db.execute(sql`
      UPDATE "docenti" SET "titolo" = ${titolo}::"enum_docenti_titolo"
      WHERE "titolo" IS NULL AND lower("email") IN (${sql.join(
        email.map((e) => sql`${e}`),
        sql`, `,
      )})`)
  }
  for (const [chiave, id] of Object.entries(AVVISI_PER_FIRMA)) {
    const { firma, email } = leggiFirmaWp(chiave)
    let docente: number | null = null
    if (email) {
      const { rows } = await db.execute(
        sql`SELECT "id" FROM "docenti" WHERE lower("email") = ${email} LIMIT 1`,
      )
      docente = (rows[0]?.id as number | undefined) ?? null
      if (!docente) continue
    }
    await db.execute(sql`
      UPDATE "avvisi" SET "firma" = ${firma}::"enum_avvisi_firma", "firma_docente_id" = ${docente}
      WHERE "firma" IS NULL AND "wp_id" IN (${sql.join(
        id.map((i) => sql`${String(i)}`),
        sql`, `,
      )})`)
  }
  await db.execute(sql`
    UPDATE "_avvisi_v" v
    SET "version_firma" = a."firma"::text::"enum__avvisi_v_version_firma",
      "version_firma_docente_id" = a."firma_docente_id"
    FROM "avvisi" a
    WHERE v."parent_id" = a."id" AND v."latest" = true AND a."firma" IS NOT NULL`)
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare: le colonne le toglie la migrazione precedente
}
