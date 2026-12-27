import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_avvisi_firma" AS ENUM('docente', 'direzione', 'vicedirezione', 'segreteria', 'uffici', 'erasmus', 'biblioteca', 'redazione', 'consulta');
  CREATE TYPE "public"."enum__avvisi_v_version_firma" AS ENUM('docente', 'direzione', 'vicedirezione', 'segreteria', 'uffici', 'erasmus', 'biblioteca', 'redazione', 'consulta');
  CREATE TYPE "public"."enum_docenti_titolo" AS ENUM('prof', 'profssa');
  ALTER TABLE "avvisi" ADD COLUMN "firma" "enum_avvisi_firma";
  ALTER TABLE "avvisi" ADD COLUMN "firma_docente_id" integer;
  ALTER TABLE "_avvisi_v" ADD COLUMN "version_firma" "enum__avvisi_v_version_firma";
  ALTER TABLE "_avvisi_v" ADD COLUMN "version_firma_docente_id" integer;
  ALTER TABLE "docenti" ADD COLUMN "titolo" "enum_docenti_titolo";
  ALTER TABLE "avvisi" ADD CONSTRAINT "avvisi_firma_docente_id_docenti_id_fk" FOREIGN KEY ("firma_docente_id") REFERENCES "public"."docenti"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avvisi_v" ADD CONSTRAINT "_avvisi_v_version_firma_docente_id_docenti_id_fk" FOREIGN KEY ("version_firma_docente_id") REFERENCES "public"."docenti"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "avvisi_firma_docente_idx" ON "avvisi" USING btree ("firma_docente_id");
  CREATE INDEX "_avvisi_v_version_version_firma_docente_idx" ON "_avvisi_v" USING btree ("version_firma_docente_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "avvisi" DROP CONSTRAINT "avvisi_firma_docente_id_docenti_id_fk";
  
  ALTER TABLE "_avvisi_v" DROP CONSTRAINT "_avvisi_v_version_firma_docente_id_docenti_id_fk";
  
  DROP INDEX "avvisi_firma_docente_idx";
  DROP INDEX "_avvisi_v_version_version_firma_docente_idx";
  ALTER TABLE "avvisi" DROP COLUMN "firma";
  ALTER TABLE "avvisi" DROP COLUMN "firma_docente_id";
  ALTER TABLE "_avvisi_v" DROP COLUMN "version_firma";
  ALTER TABLE "_avvisi_v" DROP COLUMN "version_firma_docente_id";
  ALTER TABLE "docenti" DROP COLUMN "titolo";
  DROP TYPE "public"."enum_avvisi_firma";
  DROP TYPE "public"."enum__avvisi_v_version_firma";
  DROP TYPE "public"."enum_docenti_titolo";`)
}
