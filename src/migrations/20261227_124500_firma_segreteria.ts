import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Solo dati: gli avvisi importati da WordPress su Erasmus li ha scritti la segreteria didattica.
 * La firma segue il ruolo di chi scrive, non l'argomento (Fede, 27/12/2026).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "_avvisi_v" SET "version_firma" = 'segreteria'
    WHERE "version_firma" = 'erasmus' AND "version_wp_id" IS NOT NULL;
    UPDATE "avvisi" SET "firma" = 'segreteria' WHERE "firma" = 'erasmus' AND "wp_id" IS NOT NULL;`)
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare
}
