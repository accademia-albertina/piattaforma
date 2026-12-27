import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Solo dati: affida alla Consulta la sua pagina (Fede, 27/12/2026), se nessuno l'ha già affidata.
 * Vale anche per l'ultima versione, che è quella aperta dal pannello.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "_pagine_v_version_uffici_editori" ("order", "parent_id", "value")
    SELECT 1, v."id", 'consulta' FROM "_pagine_v" v JOIN "pagine" p ON p."id" = v."parent_id"
    WHERE p."percorso" = 'studente/consulta' AND v."latest"
      AND NOT EXISTS (SELECT 1 FROM "_pagine_v_version_uffici_editori" u WHERE u."parent_id" = v."id");
    INSERT INTO "pagine_uffici_editori" ("order", "parent_id", "value")
    SELECT 1, p."id", 'consulta' FROM "pagine" p
    WHERE p."percorso" = 'studente/consulta'
      AND NOT EXISTS (SELECT 1 FROM "pagine_uffici_editori" u WHERE u."parent_id" = p."id");`)
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Niente da annullare
}
