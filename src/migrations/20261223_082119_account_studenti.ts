import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "account_studenti" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"scadenza_attiva" boolean DEFAULT false,
  	"cancellazione_attiva" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users" ADD COLUMN "accesso_fino_al" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "account_studenti" CASCADE;
  ALTER TABLE "users" DROP COLUMN "accesso_fino_al";`)
}
