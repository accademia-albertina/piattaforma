import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_archivio_tesi_consultazione" AS ENUM('supervisori', 'account');
  CREATE TABLE "archivio_tesi" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"consultazione" "enum_archivio_tesi_consultazione" DEFAULT 'supervisori' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users" ADD COLUMN "supervisore_tesi" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "archivio_tesi" CASCADE;
  ALTER TABLE "users" DROP COLUMN "supervisore_tesi";
  DROP TYPE "public"."enum_archivio_tesi_consultazione";`)
}
