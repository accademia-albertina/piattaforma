import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tesi" ADD COLUMN "sottotitolo" varchar;
  ALTER TABLE "tesi" ADD COLUMN "wp_id" numeric;
  ALTER TABLE "tesi" ADD COLUMN "drive_originale" boolean;
  CREATE UNIQUE INDEX "tesi_wp_id_idx" ON "tesi" USING btree ("wp_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "tesi_wp_id_idx";
  ALTER TABLE "tesi" DROP COLUMN "sottotitolo";
  ALTER TABLE "tesi" DROP COLUMN "wp_id";
  ALTER TABLE "tesi" DROP COLUMN "drive_originale";`)
}
