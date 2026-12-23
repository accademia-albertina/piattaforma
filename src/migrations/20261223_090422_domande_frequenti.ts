import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_domande_argomento" AS ENUM('ammissioni', 'tasse', 'lezioni-esami', 'tesi', 'segreteria', 'servizi', 'sito');
  CREATE TYPE "public"."enum_domande_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__domande_v_version_argomento" AS ENUM('ammissioni', 'tasse', 'lezioni-esami', 'tesi', 'segreteria', 'servizi', 'sito');
  CREATE TYPE "public"."enum__domande_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "domande" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"domanda" varchar,
  	"risposta" jsonb,
  	"altre_parole" varchar,
  	"argomento" "enum_domande_argomento",
  	"ordine" numeric DEFAULT 100,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_domande_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_domande_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_domanda" varchar,
  	"version_risposta" jsonb,
  	"version_altre_parole" varchar,
  	"version_argomento" "enum__domande_v_version_argomento",
  	"version_ordine" numeric DEFAULT 100,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__domande_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "domande_id" integer;
  ALTER TABLE "_domande_v" ADD CONSTRAINT "_domande_v_parent_id_domande_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."domande"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "domande_argomento_idx" ON "domande" USING btree ("argomento");
  CREATE UNIQUE INDEX "domande_slug_idx" ON "domande" USING btree ("slug");
  CREATE INDEX "domande_updated_at_idx" ON "domande" USING btree ("updated_at");
  CREATE INDEX "domande_created_at_idx" ON "domande" USING btree ("created_at");
  CREATE INDEX "domande__status_idx" ON "domande" USING btree ("_status");
  CREATE INDEX "_domande_v_parent_idx" ON "_domande_v" USING btree ("parent_id");
  CREATE INDEX "_domande_v_version_version_argomento_idx" ON "_domande_v" USING btree ("version_argomento");
  CREATE INDEX "_domande_v_version_version_slug_idx" ON "_domande_v" USING btree ("version_slug");
  CREATE INDEX "_domande_v_version_version_updated_at_idx" ON "_domande_v" USING btree ("version_updated_at");
  CREATE INDEX "_domande_v_version_version_created_at_idx" ON "_domande_v" USING btree ("version_created_at");
  CREATE INDEX "_domande_v_version_version__status_idx" ON "_domande_v" USING btree ("version__status");
  CREATE INDEX "_domande_v_created_at_idx" ON "_domande_v" USING btree ("created_at");
  CREATE INDEX "_domande_v_updated_at_idx" ON "_domande_v" USING btree ("updated_at");
  CREATE INDEX "_domande_v_latest_idx" ON "_domande_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_domande_fk" FOREIGN KEY ("domande_id") REFERENCES "public"."domande"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_domande_id_idx" ON "payload_locked_documents_rels" USING btree ("domande_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "domande" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_domande_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "domande" CASCADE;
  DROP TABLE "_domande_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_domande_fk";
  
  DROP INDEX "payload_locked_documents_rels_domande_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "domande_id";
  DROP TYPE "public"."enum_domande_argomento";
  DROP TYPE "public"."enum_domande_status";
  DROP TYPE "public"."enum__domande_v_version_argomento";
  DROP TYPE "public"."enum__domande_v_version_status";`)
}
