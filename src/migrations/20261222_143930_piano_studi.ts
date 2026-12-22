import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_profili_studio_livello" AS ENUM('triennio', 'biennio');
  CREATE TYPE "public"."enum_regole_iscrizioni_controllo_piano" AS ENUM('avviso', 'blocco', 'spento');
  CREATE TABLE "profili_studio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"studente_id" integer NOT NULL,
  	"email" varchar,
  	"matricola" varchar,
  	"livello" "enum_profili_studio_livello",
  	"scuola_id" integer NOT NULL,
  	"indirizzo" varchar,
  	"immatricolazione" varchar NOT NULL,
  	"esame_a_scelta_id" integer,
  	"compilato_dalla_segreteria" boolean DEFAULT false,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "profili_studio_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"corsi_id" integer
  );
  
  CREATE TABLE "regole_iscrizioni" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"controllo_piano" "enum_regole_iscrizioni_controllo_piano" DEFAULT 'avviso' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "profili_studio_id" integer;
  ALTER TABLE "profili_studio" ADD CONSTRAINT "profili_studio_studente_id_users_id_fk" FOREIGN KEY ("studente_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profili_studio" ADD CONSTRAINT "profili_studio_scuola_id_scuole_id_fk" FOREIGN KEY ("scuola_id") REFERENCES "public"."scuole"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profili_studio" ADD CONSTRAINT "profili_studio_esame_a_scelta_id_corsi_id_fk" FOREIGN KEY ("esame_a_scelta_id") REFERENCES "public"."corsi"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profili_studio_rels" ADD CONSTRAINT "profili_studio_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."profili_studio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profili_studio_rels" ADD CONSTRAINT "profili_studio_rels_corsi_fk" FOREIGN KEY ("corsi_id") REFERENCES "public"."corsi"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "profili_studio_studente_idx" ON "profili_studio" USING btree ("studente_id");
  CREATE INDEX "profili_studio_scuola_idx" ON "profili_studio" USING btree ("scuola_id");
  CREATE INDEX "profili_studio_esame_a_scelta_idx" ON "profili_studio" USING btree ("esame_a_scelta_id");
  CREATE INDEX "profili_studio_updated_at_idx" ON "profili_studio" USING btree ("updated_at");
  CREATE INDEX "profili_studio_created_at_idx" ON "profili_studio" USING btree ("created_at");
  CREATE INDEX "profili_studio_rels_order_idx" ON "profili_studio_rels" USING btree ("order");
  CREATE INDEX "profili_studio_rels_parent_idx" ON "profili_studio_rels" USING btree ("parent_id");
  CREATE INDEX "profili_studio_rels_path_idx" ON "profili_studio_rels" USING btree ("path");
  CREATE INDEX "profili_studio_rels_corsi_id_idx" ON "profili_studio_rels" USING btree ("corsi_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_profili_studio_fk" FOREIGN KEY ("profili_studio_id") REFERENCES "public"."profili_studio"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_profili_studio_id_idx" ON "payload_locked_documents_rels" USING btree ("profili_studio_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "profili_studio" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "profili_studio_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "regole_iscrizioni" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "profili_studio" CASCADE;
  DROP TABLE "profili_studio_rels" CASCADE;
  DROP TABLE "regole_iscrizioni" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_profili_studio_fk";
  
  DROP INDEX "payload_locked_documents_rels_profili_studio_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "profili_studio_id";
  DROP TYPE "public"."enum_profili_studio_livello";
  DROP TYPE "public"."enum_regole_iscrizioni_controllo_piano";`)
}
