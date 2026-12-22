import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pagine_blocks_tabella_cookie" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titolo" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pagine_v_blocks_tabella_cookie" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titolo" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pagine_blocks_tabella_cookie" ADD CONSTRAINT "pagine_blocks_tabella_cookie_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagine"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pagine_v_blocks_tabella_cookie" ADD CONSTRAINT "_pagine_v_blocks_tabella_cookie_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pagine_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pagine_blocks_tabella_cookie_order_idx" ON "pagine_blocks_tabella_cookie" USING btree ("_order");
  CREATE INDEX "pagine_blocks_tabella_cookie_parent_id_idx" ON "pagine_blocks_tabella_cookie" USING btree ("_parent_id");
  CREATE INDEX "pagine_blocks_tabella_cookie_path_idx" ON "pagine_blocks_tabella_cookie" USING btree ("_path");
  CREATE INDEX "_pagine_v_blocks_tabella_cookie_order_idx" ON "_pagine_v_blocks_tabella_cookie" USING btree ("_order");
  CREATE INDEX "_pagine_v_blocks_tabella_cookie_parent_id_idx" ON "_pagine_v_blocks_tabella_cookie" USING btree ("_parent_id");
  CREATE INDEX "_pagine_v_blocks_tabella_cookie_path_idx" ON "_pagine_v_blocks_tabella_cookie" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pagine_blocks_tabella_cookie" CASCADE;
  DROP TABLE "_pagine_v_blocks_tabella_cookie" CASCADE;`)
}
