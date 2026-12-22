import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_segnalazioni_stato" AS ENUM('nuova', 'in-lavorazione', 'risolta', 'scartata');
  CREATE TYPE "public"."enum_segnalazioni_tipo" AS ENUM('contenuto', 'link', 'accessibilita', 'tecnico', 'altro');
  CREATE TABLE "pagine_blocks_modulo_contatti" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titolo" varchar DEFAULT 'Richiedi informazioni',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pagine_v_blocks_modulo_contatti" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar DEFAULT 'Richiedi informazioni',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "segnalazioni" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"riassunto" varchar,
  	"stato" "enum_segnalazioni_stato" DEFAULT 'nuova' NOT NULL,
  	"tipo" "enum_segnalazioni_tipo" NOT NULL,
  	"descrizione" varchar NOT NULL,
  	"pagina" varchar,
  	"schermata_id" integer,
  	"note" varchar,
  	"nome" varchar,
  	"email" varchar,
  	"utente_id" integer,
  	"browser" varchar,
  	"chiusa_il" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "allegati_segnalazioni" (
  	"id" serial PRIMARY KEY NOT NULL,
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
  
  CREATE TABLE "moduli_contatto_uffici" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "moduli_contatto" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email_segnalazioni" varchar DEFAULT 'new@albertina.academy',
  	"email_accessibilita" varchar DEFAULT 'rtd@albertina.academy',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "segnalazioni_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "allegati_segnalazioni_id" integer;
  ALTER TABLE "pagine_blocks_modulo_contatti" ADD CONSTRAINT "pagine_blocks_modulo_contatti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagine"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" ADD CONSTRAINT "_pagine_v_blocks_modulo_contatti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagine_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "segnalazioni" ADD CONSTRAINT "segnalazioni_schermata_id_allegati_segnalazioni_id_fk" FOREIGN KEY ("schermata_id") REFERENCES "public"."allegati_segnalazioni"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "segnalazioni" ADD CONSTRAINT "segnalazioni_utente_id_users_id_fk" FOREIGN KEY ("utente_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "moduli_contatto_uffici" ADD CONSTRAINT "moduli_contatto_uffici_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."moduli_contatto"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pagine_blocks_modulo_contatti_order_idx" ON "pagine_blocks_modulo_contatti" USING btree ("_order");
  CREATE INDEX "pagine_blocks_modulo_contatti_parent_id_idx" ON "pagine_blocks_modulo_contatti" USING btree ("_parent_id");
  CREATE INDEX "pagine_blocks_modulo_contatti_path_idx" ON "pagine_blocks_modulo_contatti" USING btree ("_path");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_order_idx" ON "_pagine_v_blocks_modulo_contatti" USING btree ("_order");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_parent_id_idx" ON "_pagine_v_blocks_modulo_contatti" USING btree ("_parent_id");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_path_idx" ON "_pagine_v_blocks_modulo_contatti" USING btree ("_path");
  CREATE INDEX "segnalazioni_schermata_idx" ON "segnalazioni" USING btree ("schermata_id");
  CREATE INDEX "segnalazioni_utente_idx" ON "segnalazioni" USING btree ("utente_id");
  CREATE INDEX "segnalazioni_updated_at_idx" ON "segnalazioni" USING btree ("updated_at");
  CREATE INDEX "segnalazioni_created_at_idx" ON "segnalazioni" USING btree ("created_at");
  CREATE INDEX "allegati_segnalazioni_updated_at_idx" ON "allegati_segnalazioni" USING btree ("updated_at");
  CREATE INDEX "allegati_segnalazioni_created_at_idx" ON "allegati_segnalazioni" USING btree ("created_at");
  CREATE UNIQUE INDEX "allegati_segnalazioni_filename_idx" ON "allegati_segnalazioni" USING btree ("filename");
  CREATE INDEX "moduli_contatto_uffici_order_idx" ON "moduli_contatto_uffici" USING btree ("_order");
  CREATE INDEX "moduli_contatto_uffici_parent_id_idx" ON "moduli_contatto_uffici" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_segnalazioni_fk" FOREIGN KEY ("segnalazioni_id") REFERENCES "public"."segnalazioni"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_allegati_segnalazioni_fk" FOREIGN KEY ("allegati_segnalazioni_id") REFERENCES "public"."allegati_segnalazioni"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_segnalazioni_id_idx" ON "payload_locked_documents_rels" USING btree ("segnalazioni_id");
  CREATE INDEX "payload_locked_documents_rels_allegati_segnalazioni_id_idx" ON "payload_locked_documents_rels" USING btree ("allegati_segnalazioni_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pagine_blocks_modulo_contatti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "segnalazioni" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "allegati_segnalazioni" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "moduli_contatto_uffici" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "moduli_contatto" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pagine_blocks_modulo_contatti" CASCADE;
  DROP TABLE "_pagine_v_blocks_modulo_contatti" CASCADE;
  DROP TABLE "segnalazioni" CASCADE;
  DROP TABLE "allegati_segnalazioni" CASCADE;
  DROP TABLE "moduli_contatto_uffici" CASCADE;
  DROP TABLE "moduli_contatto" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_segnalazioni_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_allegati_segnalazioni_fk";
  
  DROP INDEX "payload_locked_documents_rels_segnalazioni_id_idx";
  DROP INDEX "payload_locked_documents_rels_allegati_segnalazioni_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "segnalazioni_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "allegati_segnalazioni_id";
  DROP TYPE "public"."enum_segnalazioni_stato";
  DROP TYPE "public"."enum_segnalazioni_tipo";`)
}
