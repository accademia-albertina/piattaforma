import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tesi_livello" AS ENUM('triennio', 'biennio');
  CREATE TYPE "public"."enum_tesi_sessione" AS ENUM('estiva', 'autunnale', 'invernale', 'straordinaria');
  CREATE TABLE "tesi" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar NOT NULL,
  	"autore" varchar NOT NULL,
  	"scuola_id" integer NOT NULL,
  	"livello" "enum_tesi_livello" NOT NULL,
  	"anno_accademico" varchar NOT NULL,
  	"sessione" "enum_tesi_sessione",
  	"relatore" varchar,
  	"correlatore" varchar,
  	"abstract" varchar,
  	"parole_chiave" varchar,
  	"visibile" boolean DEFAULT true,
  	"slug" varchar,
  	"drive_file_id" varchar,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tesi_id" integer;
  ALTER TABLE "tesi" ADD CONSTRAINT "tesi_scuola_id_scuole_id_fk" FOREIGN KEY ("scuola_id") REFERENCES "public"."scuole"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "tesi_scuola_idx" ON "tesi" USING btree ("scuola_id");
  CREATE INDEX "tesi_anno_accademico_idx" ON "tesi" USING btree ("anno_accademico");
  CREATE INDEX "tesi_visibile_idx" ON "tesi" USING btree ("visibile");
  CREATE UNIQUE INDEX "tesi_slug_idx" ON "tesi" USING btree ("slug");
  CREATE INDEX "tesi_updated_at_idx" ON "tesi" USING btree ("updated_at");
  CREATE INDEX "tesi_created_at_idx" ON "tesi" USING btree ("created_at");
  CREATE UNIQUE INDEX "tesi_filename_idx" ON "tesi" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tesi_fk" FOREIGN KEY ("tesi_id") REFERENCES "public"."tesi"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_tesi_id_idx" ON "payload_locked_documents_rels" USING btree ("tesi_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tesi" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "tesi" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tesi_fk";
  
  DROP INDEX "payload_locked_documents_rels_tesi_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tesi_id";
  DROP TYPE "public"."enum_tesi_livello";
  DROP TYPE "public"."enum_tesi_sessione";`)
}
