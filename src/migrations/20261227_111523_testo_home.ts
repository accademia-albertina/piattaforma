import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Nuovo testo di presentazione della home. La riga già salvata si aggiorna solo se contiene
 * ancora il vecchio testo predefinito: un testo scritto dal pannello non si tocca.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ALTER COLUMN "manifesto" SET DEFAULT 'Fondata nel 1678 nel cuore di Torino, l’Accademia Albertina è un’istituzione di rilievo internazionale nella formazione artistica, dalle arti visive alle nuove tecnologie. Un patrimonio di inestimabile valore e la collaborazione con importanti istituzioni culturali uniscono tradizione e innovazione, per coltivare il talento e l’espressione di ogni studente.';
  UPDATE "home" SET "manifesto" = 'Fondata nel 1678 nel cuore di Torino, l’Accademia Albertina è un’istituzione di rilievo internazionale nella formazione artistica, dalle arti visive alle nuove tecnologie. Un patrimonio di inestimabile valore e la collaborazione con importanti istituzioni culturali uniscono tradizione e innovazione, per coltivare il talento e l’espressione di ogni studente.'
    WHERE "manifesto" = 'Dal 1678 Torino ha la sua scuola d’arte. Dieci scuole, dalla pittura al cinema, dalla scultura alle nuove tecnologie. Un palazzo nel centro della città, una pinacoteca, i laboratori. Qui si impara un mestiere antico e si cerca la propria stella.';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ALTER COLUMN "manifesto" SET DEFAULT 'Dal 1678 Torino ha la sua scuola d’arte. Dieci scuole, dalla pittura al cinema, dalla scultura alle nuove tecnologie. Un palazzo nel centro della città, una pinacoteca, i laboratori. Qui si impara un mestiere antico e si cerca la propria stella.';
  UPDATE "home" SET "manifesto" = 'Dal 1678 Torino ha la sua scuola d’arte. Dieci scuole, dalla pittura al cinema, dalla scultura alle nuove tecnologie. Un palazzo nel centro della città, una pinacoteca, i laboratori. Qui si impara un mestiere antico e si cerca la propria stella.'
    WHERE "manifesto" = 'Fondata nel 1678 nel cuore di Torino, l’Accademia Albertina è un’istituzione di rilievo internazionale nella formazione artistica, dalle arti visive alle nuove tecnologie. Un patrimonio di inestimabile valore e la collaborazione con importanti istituzioni culturali uniscono tradizione e innovazione, per coltivare il talento e l’espressione di ogni studente.';`)
}
