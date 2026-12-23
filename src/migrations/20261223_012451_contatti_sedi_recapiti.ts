import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pagine_blocks_modulo_contatti_recapiti" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etichetta" varchar,
  	"testo" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "pagine_blocks_sedi_voci" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nome" varchar,
  	"indirizzo" varchar,
  	"nota" varchar
  );
  
  CREATE TABLE "pagine_blocks_sedi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titolo" varchar DEFAULT 'Le sedi',
  	"foto_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pagine_v_blocks_modulo_contatti_recapiti" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"etichetta" varchar,
  	"testo" varchar,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pagine_v_blocks_sedi_voci" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nome" varchar,
  	"indirizzo" varchar,
  	"nota" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pagine_v_blocks_sedi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar DEFAULT 'Le sedi',
  	"foto_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pagine_blocks_modulo_contatti" ADD COLUMN "foto_id" integer;
  ALTER TABLE "pagine_blocks_modulo_contatti" ADD COLUMN "didascalia" varchar;
  ALTER TABLE "pagine_blocks_modulo_contatti" ADD COLUMN "testo" jsonb;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" ADD COLUMN "foto_id" integer;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" ADD COLUMN "didascalia" varchar;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" ADD COLUMN "testo" jsonb;
  ALTER TABLE "pagine_blocks_modulo_contatti_recapiti" ADD CONSTRAINT "pagine_blocks_modulo_contatti_recapiti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagine_blocks_modulo_contatti"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagine_blocks_sedi_voci" ADD CONSTRAINT "pagine_blocks_sedi_voci_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagine_blocks_sedi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagine_blocks_sedi" ADD CONSTRAINT "pagine_blocks_sedi_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pagine_blocks_sedi" ADD CONSTRAINT "pagine_blocks_sedi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagine"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti_recapiti" ADD CONSTRAINT "_pagine_v_blocks_modulo_contatti_recapiti_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagine_v_blocks_modulo_contatti"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_sedi_voci" ADD CONSTRAINT "_pagine_v_blocks_sedi_voci_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagine_v_blocks_sedi"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_sedi" ADD CONSTRAINT "_pagine_v_blocks_sedi_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_sedi" ADD CONSTRAINT "_pagine_v_blocks_sedi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagine_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pagine_blocks_modulo_contatti_recapiti_order_idx" ON "pagine_blocks_modulo_contatti_recapiti" USING btree ("_order");
  CREATE INDEX "pagine_blocks_modulo_contatti_recapiti_parent_id_idx" ON "pagine_blocks_modulo_contatti_recapiti" USING btree ("_parent_id");
  CREATE INDEX "pagine_blocks_sedi_voci_order_idx" ON "pagine_blocks_sedi_voci" USING btree ("_order");
  CREATE INDEX "pagine_blocks_sedi_voci_parent_id_idx" ON "pagine_blocks_sedi_voci" USING btree ("_parent_id");
  CREATE INDEX "pagine_blocks_sedi_order_idx" ON "pagine_blocks_sedi" USING btree ("_order");
  CREATE INDEX "pagine_blocks_sedi_parent_id_idx" ON "pagine_blocks_sedi" USING btree ("_parent_id");
  CREATE INDEX "pagine_blocks_sedi_path_idx" ON "pagine_blocks_sedi" USING btree ("_path");
  CREATE INDEX "pagine_blocks_sedi_foto_idx" ON "pagine_blocks_sedi" USING btree ("foto_id");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_recapiti_order_idx" ON "_pagine_v_blocks_modulo_contatti_recapiti" USING btree ("_order");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_recapiti_parent_id_idx" ON "_pagine_v_blocks_modulo_contatti_recapiti" USING btree ("_parent_id");
  CREATE INDEX "_pagine_v_blocks_sedi_voci_order_idx" ON "_pagine_v_blocks_sedi_voci" USING btree ("_order");
  CREATE INDEX "_pagine_v_blocks_sedi_voci_parent_id_idx" ON "_pagine_v_blocks_sedi_voci" USING btree ("_parent_id");
  CREATE INDEX "_pagine_v_blocks_sedi_order_idx" ON "_pagine_v_blocks_sedi" USING btree ("_order");
  CREATE INDEX "_pagine_v_blocks_sedi_parent_id_idx" ON "_pagine_v_blocks_sedi" USING btree ("_parent_id");
  CREATE INDEX "_pagine_v_blocks_sedi_path_idx" ON "_pagine_v_blocks_sedi" USING btree ("_path");
  CREATE INDEX "_pagine_v_blocks_sedi_foto_idx" ON "_pagine_v_blocks_sedi" USING btree ("foto_id");
  ALTER TABLE "pagine_blocks_modulo_contatti" ADD CONSTRAINT "pagine_blocks_modulo_contatti_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" ADD CONSTRAINT "_pagine_v_blocks_modulo_contatti_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pagine_blocks_modulo_contatti_foto_idx" ON "pagine_blocks_modulo_contatti" USING btree ("foto_id");
  CREATE INDEX "_pagine_v_blocks_modulo_contatti_foto_idx" ON "_pagine_v_blocks_modulo_contatti" USING btree ("foto_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pagine_blocks_modulo_contatti_recapiti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagine_blocks_sedi_voci" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagine_blocks_sedi" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pagine_v_blocks_modulo_contatti_recapiti" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pagine_v_blocks_sedi_voci" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pagine_v_blocks_sedi" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pagine_blocks_modulo_contatti_recapiti" CASCADE;
  DROP TABLE "pagine_blocks_sedi_voci" CASCADE;
  DROP TABLE "pagine_blocks_sedi" CASCADE;
  DROP TABLE "_pagine_v_blocks_modulo_contatti_recapiti" CASCADE;
  DROP TABLE "_pagine_v_blocks_sedi_voci" CASCADE;
  DROP TABLE "_pagine_v_blocks_sedi" CASCADE;
  ALTER TABLE "pagine_blocks_modulo_contatti" DROP CONSTRAINT "pagine_blocks_modulo_contatti_foto_id_media_id_fk";
  
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" DROP CONSTRAINT "_pagine_v_blocks_modulo_contatti_foto_id_media_id_fk";
  
  DROP INDEX "pagine_blocks_modulo_contatti_foto_idx";
  DROP INDEX "_pagine_v_blocks_modulo_contatti_foto_idx";
  ALTER TABLE "pagine_blocks_modulo_contatti" DROP COLUMN "foto_id";
  ALTER TABLE "pagine_blocks_modulo_contatti" DROP COLUMN "didascalia";
  ALTER TABLE "pagine_blocks_modulo_contatti" DROP COLUMN "testo";
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" DROP COLUMN "foto_id";
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" DROP COLUMN "didascalia";
  ALTER TABLE "_pagine_v_blocks_modulo_contatti" DROP COLUMN "testo";`)
}
