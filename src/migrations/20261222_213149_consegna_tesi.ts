import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tesi_stato" AS ENUM('approvata', 'da-verificare');
  ALTER TABLE "tesi" ADD COLUMN "stato" "enum_tesi_stato" DEFAULT 'approvata';
  ALTER TABLE "tesi" ADD COLUMN "consegna_studente_id" integer;
  ALTER TABLE "tesi" ADD COLUMN "consegna_consegnata_il" timestamp(3) with time zone;
  ALTER TABLE "tesi" ADD COLUMN "consegna_ricarica_consentita" boolean;
  ALTER TABLE "tesi" ADD CONSTRAINT "tesi_consegna_studente_id_users_id_fk" FOREIGN KEY ("consegna_studente_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "tesi_stato_idx" ON "tesi" USING btree ("stato");
  CREATE UNIQUE INDEX "tesi_consegna_consegna_studente_idx" ON "tesi" USING btree ("consegna_studente_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tesi" DROP CONSTRAINT "tesi_consegna_studente_id_users_id_fk";
  
  DROP INDEX "tesi_stato_idx";
  DROP INDEX "tesi_consegna_consegna_studente_idx";
  ALTER TABLE "tesi" DROP COLUMN "stato";
  ALTER TABLE "tesi" DROP COLUMN "consegna_studente_id";
  ALTER TABLE "tesi" DROP COLUMN "consegna_consegnata_il";
  ALTER TABLE "tesi" DROP COLUMN "consegna_ricarica_consentita";
  DROP TYPE "public"."enum_tesi_stato";`)
}
