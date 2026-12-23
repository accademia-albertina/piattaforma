import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_mostre_tipo" AS ENUM('mostra', 'evento', 'approfondimento');
  CREATE TYPE "public"."enum_mostre_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__mostre_v_version_tipo" AS ENUM('mostra', 'evento', 'approfondimento');
  CREATE TYPE "public"."enum__mostre_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_opere_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__opere_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_orari_pinacoteca_giorno_chiuso" AS ENUM('lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato', 'domenica');
  ALTER TYPE "public"."enum_users_roles" ADD VALUE 'pinacoteca' BEFORE 'docente';
  CREATE TABLE "mostre_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"indirizzo" varchar
  );
  
  CREATE TABLE "mostre" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar,
  	"sommario" varchar,
  	"immagine_id" integer,
  	"testo" jsonb,
  	"tipo" "enum_mostre_tipo" DEFAULT 'mostra',
  	"inizio" timestamp(3) with time zone,
  	"fine" timestamp(3) with time zone,
  	"luogo" varchar,
  	"sito" varchar,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_mostre_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_mostre_v_version_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"indirizzo" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_mostre_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titolo" varchar,
  	"version_sommario" varchar,
  	"version_immagine_id" integer,
  	"version_testo" jsonb,
  	"version_tipo" "enum__mostre_v_version_tipo" DEFAULT 'mostra',
  	"version_inizio" timestamp(3) with time zone,
  	"version_fine" timestamp(3) with time zone,
  	"version_luogo" varchar,
  	"version_sito" varchar,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__mostre_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "opere_dipinti" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titolo" varchar,
  	"tecnica" varchar,
  	"inventario" varchar,
  	"immagine_id" integer
  );
  
  CREATE TABLE "opere" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"autore" varchar,
  	"vita" varchar,
  	"testo" jsonb,
  	"provenienza" varchar,
  	"in_home" boolean DEFAULT false,
  	"ordine" numeric DEFAULT 1000,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_opere_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_opere_v_version_dipinti" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar,
  	"tecnica" varchar,
  	"inventario" varchar,
  	"immagine_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_opere_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_autore" varchar,
  	"version_vita" varchar,
  	"version_testo" jsonb,
  	"version_provenienza" varchar,
  	"version_in_home" boolean DEFAULT false,
  	"version_ordine" numeric DEFAULT 1000,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__opere_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "orari_pinacoteca_riduzioni" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"voce" varchar NOT NULL
  );
  
  CREATE TABLE "orari_pinacoteca_gratuita" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"voce" varchar NOT NULL
  );
  
  CREATE TABLE "orari_pinacoteca_proposte" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nome" varchar NOT NULL,
  	"durata" varchar NOT NULL,
  	"prezzo" numeric NOT NULL
  );
  
  CREATE TABLE "orari_pinacoteca" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"apertura" varchar DEFAULT '10:00',
  	"chiusura" varchar DEFAULT '18:00',
  	"ultimo_ingresso" varchar DEFAULT '17:30',
  	"giorno_chiuso" "enum_orari_pinacoteca_giorno_chiuso" DEFAULT 'mercoledi',
  	"intero" numeric DEFAULT 10,
  	"ridotto" numeric DEFAULT 8,
  	"scuole" numeric DEFAULT 3,
  	"sconto_gruppi" numeric DEFAULT 10,
  	"guida_adulti" numeric DEFAULT 15,
  	"guida_scuole" numeric DEFAULT 10,
  	"telefono" varchar DEFAULT '+39 011 0897370',
  	"email" varchar DEFAULT 'pinacoteca.albertina@coopculture.it',
  	"biglietti" varchar DEFAULT 'https://www.coopculture.it/it/prodotti/biglietto-pinacoteca-albertina-e-rotonda-del-talucchi/',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mostre_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "opere_id" integer;
  ALTER TABLE "mostre_video" ADD CONSTRAINT "mostre_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."mostre"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "mostre" ADD CONSTRAINT "mostre_immagine_id_media_id_fk" FOREIGN KEY ("immagine_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mostre_v_version_video" ADD CONSTRAINT "_mostre_v_version_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_mostre_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_mostre_v" ADD CONSTRAINT "_mostre_v_parent_id_mostre_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."mostre"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mostre_v" ADD CONSTRAINT "_mostre_v_version_immagine_id_media_id_fk" FOREIGN KEY ("version_immagine_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "opere_dipinti" ADD CONSTRAINT "opere_dipinti_immagine_id_media_id_fk" FOREIGN KEY ("immagine_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "opere_dipinti" ADD CONSTRAINT "opere_dipinti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."opere"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_opere_v_version_dipinti" ADD CONSTRAINT "_opere_v_version_dipinti_immagine_id_media_id_fk" FOREIGN KEY ("immagine_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_opere_v_version_dipinti" ADD CONSTRAINT "_opere_v_version_dipinti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_opere_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_opere_v" ADD CONSTRAINT "_opere_v_parent_id_opere_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."opere"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orari_pinacoteca_riduzioni" ADD CONSTRAINT "orari_pinacoteca_riduzioni_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orari_pinacoteca"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orari_pinacoteca_gratuita" ADD CONSTRAINT "orari_pinacoteca_gratuita_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orari_pinacoteca"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orari_pinacoteca_proposte" ADD CONSTRAINT "orari_pinacoteca_proposte_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orari_pinacoteca"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "mostre_video_order_idx" ON "mostre_video" USING btree ("_order");
  CREATE INDEX "mostre_video_parent_id_idx" ON "mostre_video" USING btree ("_parent_id");
  CREATE INDEX "mostre_immagine_idx" ON "mostre" USING btree ("immagine_id");
  CREATE INDEX "mostre_tipo_idx" ON "mostre" USING btree ("tipo");
  CREATE INDEX "mostre_fine_idx" ON "mostre" USING btree ("fine");
  CREATE UNIQUE INDEX "mostre_slug_idx" ON "mostre" USING btree ("slug");
  CREATE INDEX "mostre_updated_at_idx" ON "mostre" USING btree ("updated_at");
  CREATE INDEX "mostre_created_at_idx" ON "mostre" USING btree ("created_at");
  CREATE INDEX "mostre__status_idx" ON "mostre" USING btree ("_status");
  CREATE INDEX "_mostre_v_version_video_order_idx" ON "_mostre_v_version_video" USING btree ("_order");
  CREATE INDEX "_mostre_v_version_video_parent_id_idx" ON "_mostre_v_version_video" USING btree ("_parent_id");
  CREATE INDEX "_mostre_v_parent_idx" ON "_mostre_v" USING btree ("parent_id");
  CREATE INDEX "_mostre_v_version_version_immagine_idx" ON "_mostre_v" USING btree ("version_immagine_id");
  CREATE INDEX "_mostre_v_version_version_tipo_idx" ON "_mostre_v" USING btree ("version_tipo");
  CREATE INDEX "_mostre_v_version_version_fine_idx" ON "_mostre_v" USING btree ("version_fine");
  CREATE INDEX "_mostre_v_version_version_slug_idx" ON "_mostre_v" USING btree ("version_slug");
  CREATE INDEX "_mostre_v_version_version_updated_at_idx" ON "_mostre_v" USING btree ("version_updated_at");
  CREATE INDEX "_mostre_v_version_version_created_at_idx" ON "_mostre_v" USING btree ("version_created_at");
  CREATE INDEX "_mostre_v_version_version__status_idx" ON "_mostre_v" USING btree ("version__status");
  CREATE INDEX "_mostre_v_created_at_idx" ON "_mostre_v" USING btree ("created_at");
  CREATE INDEX "_mostre_v_updated_at_idx" ON "_mostre_v" USING btree ("updated_at");
  CREATE INDEX "_mostre_v_latest_idx" ON "_mostre_v" USING btree ("latest");
  CREATE INDEX "opere_dipinti_order_idx" ON "opere_dipinti" USING btree ("_order");
  CREATE INDEX "opere_dipinti_parent_id_idx" ON "opere_dipinti" USING btree ("_parent_id");
  CREATE INDEX "opere_dipinti_immagine_idx" ON "opere_dipinti" USING btree ("immagine_id");
  CREATE INDEX "opere_ordine_idx" ON "opere" USING btree ("ordine");
  CREATE UNIQUE INDEX "opere_slug_idx" ON "opere" USING btree ("slug");
  CREATE INDEX "opere_updated_at_idx" ON "opere" USING btree ("updated_at");
  CREATE INDEX "opere_created_at_idx" ON "opere" USING btree ("created_at");
  CREATE INDEX "opere__status_idx" ON "opere" USING btree ("_status");
  CREATE INDEX "_opere_v_version_dipinti_order_idx" ON "_opere_v_version_dipinti" USING btree ("_order");
  CREATE INDEX "_opere_v_version_dipinti_parent_id_idx" ON "_opere_v_version_dipinti" USING btree ("_parent_id");
  CREATE INDEX "_opere_v_version_dipinti_immagine_idx" ON "_opere_v_version_dipinti" USING btree ("immagine_id");
  CREATE INDEX "_opere_v_parent_idx" ON "_opere_v" USING btree ("parent_id");
  CREATE INDEX "_opere_v_version_version_ordine_idx" ON "_opere_v" USING btree ("version_ordine");
  CREATE INDEX "_opere_v_version_version_slug_idx" ON "_opere_v" USING btree ("version_slug");
  CREATE INDEX "_opere_v_version_version_updated_at_idx" ON "_opere_v" USING btree ("version_updated_at");
  CREATE INDEX "_opere_v_version_version_created_at_idx" ON "_opere_v" USING btree ("version_created_at");
  CREATE INDEX "_opere_v_version_version__status_idx" ON "_opere_v" USING btree ("version__status");
  CREATE INDEX "_opere_v_created_at_idx" ON "_opere_v" USING btree ("created_at");
  CREATE INDEX "_opere_v_updated_at_idx" ON "_opere_v" USING btree ("updated_at");
  CREATE INDEX "_opere_v_latest_idx" ON "_opere_v" USING btree ("latest");
  CREATE INDEX "orari_pinacoteca_riduzioni_order_idx" ON "orari_pinacoteca_riduzioni" USING btree ("_order");
  CREATE INDEX "orari_pinacoteca_riduzioni_parent_id_idx" ON "orari_pinacoteca_riduzioni" USING btree ("_parent_id");
  CREATE INDEX "orari_pinacoteca_gratuita_order_idx" ON "orari_pinacoteca_gratuita" USING btree ("_order");
  CREATE INDEX "orari_pinacoteca_gratuita_parent_id_idx" ON "orari_pinacoteca_gratuita" USING btree ("_parent_id");
  CREATE INDEX "orari_pinacoteca_proposte_order_idx" ON "orari_pinacoteca_proposte" USING btree ("_order");
  CREATE INDEX "orari_pinacoteca_proposte_parent_id_idx" ON "orari_pinacoteca_proposte" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mostre_fk" FOREIGN KEY ("mostre_id") REFERENCES "public"."mostre"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_opere_fk" FOREIGN KEY ("opere_id") REFERENCES "public"."opere"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_mostre_id_idx" ON "payload_locked_documents_rels" USING btree ("mostre_id");
  CREATE INDEX "payload_locked_documents_rels_opere_id_idx" ON "payload_locked_documents_rels" USING btree ("opere_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "mostre_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "mostre" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_mostre_v_version_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_mostre_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "opere_dipinti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "opere" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_opere_v_version_dipinti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_opere_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orari_pinacoteca_riduzioni" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orari_pinacoteca_gratuita" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orari_pinacoteca_proposte" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orari_pinacoteca" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "mostre_video" CASCADE;
  DROP TABLE "mostre" CASCADE;
  DROP TABLE "_mostre_v_version_video" CASCADE;
  DROP TABLE "_mostre_v" CASCADE;
  DROP TABLE "opere_dipinti" CASCADE;
  DROP TABLE "opere" CASCADE;
  DROP TABLE "_opere_v_version_dipinti" CASCADE;
  DROP TABLE "_opere_v" CASCADE;
  DROP TABLE "orari_pinacoteca_riduzioni" CASCADE;
  DROP TABLE "orari_pinacoteca_gratuita" CASCADE;
  DROP TABLE "orari_pinacoteca_proposte" CASCADE;
  DROP TABLE "orari_pinacoteca" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_mostre_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_opere_fk";
  
  ALTER TABLE "users_roles" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_users_roles";
  CREATE TYPE "public"."enum_users_roles" AS ENUM('admin', 'vicedirezione', 'redazione', 'segreteria', 'amministrativo', 'erasmus', 'biblioteca', 'docente', 'dottorando', 'studente');
  ALTER TABLE "users_roles" ALTER COLUMN "value" SET DATA TYPE "public"."enum_users_roles" USING "value"::"public"."enum_users_roles";
  DROP INDEX "payload_locked_documents_rels_mostre_id_idx";
  DROP INDEX "payload_locked_documents_rels_opere_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mostre_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "opere_id";
  DROP TYPE "public"."enum_mostre_tipo";
  DROP TYPE "public"."enum_mostre_status";
  DROP TYPE "public"."enum__mostre_v_version_tipo";
  DROP TYPE "public"."enum__mostre_v_version_status";
  DROP TYPE "public"."enum_opere_status";
  DROP TYPE "public"."enum__opere_v_version_status";
  DROP TYPE "public"."enum_orari_pinacoteca_giorno_chiuso";`)
}
