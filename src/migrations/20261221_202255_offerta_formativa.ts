import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_corsi_piani_livello" AS ENUM('triennio', 'biennio');
  CREATE TYPE "public"."enum_corsi_piani_anno" AS ENUM('1', '2', '3', 'scelta');
  CREATE TYPE "public"."enum_corsi_piani_ambito" AS ENUM('base', 'caratterizzante', 'base-caratterizzante', 'affine', 'lingua');
  CREATE TYPE "public"."enum__corsi_v_version_piani_livello" AS ENUM('triennio', 'biennio');
  CREATE TYPE "public"."enum__corsi_v_version_piani_anno" AS ENUM('1', '2', '3', 'scelta');
  CREATE TYPE "public"."enum__corsi_v_version_piani_ambito" AS ENUM('base', 'caratterizzante', 'base-caratterizzante', 'affine', 'lingua');
  CREATE TABLE "corsi_piani" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"scuola_id" integer,
  	"livello" "enum_corsi_piani_livello",
  	"indirizzo" varchar,
  	"ordinamento" varchar,
  	"denominazione" varchar,
  	"anno" "enum_corsi_piani_anno",
  	"ambito" "enum_corsi_piani_ambito",
  	"codice" varchar,
  	"cfa" numeric,
  	"ore" numeric
  );
  
  CREATE TABLE "_corsi_v_version_piani" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"scuola_id" integer,
  	"livello" "enum__corsi_v_version_piani_livello",
  	"indirizzo" varchar,
  	"ordinamento" varchar,
  	"denominazione" varchar,
  	"anno" "enum__corsi_v_version_piani_anno",
  	"ambito" "enum__corsi_v_version_piani_ambito",
  	"codice" varchar,
  	"cfa" numeric,
  	"ore" numeric,
  	"_uuid" varchar
  );
  
  ALTER TABLE "corsi_piani" ADD CONSTRAINT "corsi_piani_scuola_id_scuole_id_fk" FOREIGN KEY ("scuola_id") REFERENCES "public"."scuole"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "corsi_piani" ADD CONSTRAINT "corsi_piani_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."corsi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_corsi_v_version_piani" ADD CONSTRAINT "_corsi_v_version_piani_scuola_id_scuole_id_fk" FOREIGN KEY ("scuola_id") REFERENCES "public"."scuole"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_corsi_v_version_piani" ADD CONSTRAINT "_corsi_v_version_piani_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_corsi_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "corsi_piani_order_idx" ON "corsi_piani" USING btree ("_order");
  CREATE INDEX "corsi_piani_parent_id_idx" ON "corsi_piani" USING btree ("_parent_id");
  CREATE INDEX "corsi_piani_scuola_idx" ON "corsi_piani" USING btree ("scuola_id");
  CREATE INDEX "_corsi_v_version_piani_order_idx" ON "_corsi_v_version_piani" USING btree ("_order");
  CREATE INDEX "_corsi_v_version_piani_parent_id_idx" ON "_corsi_v_version_piani" USING btree ("_parent_id");
  CREATE INDEX "_corsi_v_version_piani_scuola_idx" ON "_corsi_v_version_piani" USING btree ("scuola_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "corsi_piani" CASCADE;
  DROP TABLE "_corsi_v_version_piani" CASCADE;
  DROP TYPE "public"."enum_corsi_piani_livello";
  DROP TYPE "public"."enum_corsi_piani_anno";
  DROP TYPE "public"."enum_corsi_piani_ambito";
  DROP TYPE "public"."enum__corsi_v_version_piani_livello";
  DROP TYPE "public"."enum__corsi_v_version_piani_anno";
  DROP TYPE "public"."enum__corsi_v_version_piani_ambito";`)
}
