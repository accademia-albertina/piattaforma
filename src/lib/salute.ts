import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

/** Oltre questo tempo il database è considerato non raggiungibile. */
export const ATTESA_MASSIMA_DB_MS = 5000

type ConDrizzle = { db: { drizzle?: { execute: (query: unknown) => Promise<unknown> } } }

/**
 * Esegue una query minima (SELECT 1) per capire se il database risponde.
 * Non lancia mai errori: restituisce solo vero o falso, così l'esito non espone dettagli interni.
 */
export async function databaseRaggiungibile(
  payload: Payload | ConDrizzle,
  attesaMassimaMs = ATTESA_MASSIMA_DB_MS,
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const scaduto = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), attesaMassimaMs)
  })
  try {
    const drizzle = (payload as ConDrizzle).db.drizzle
    if (!drizzle) return false
    const query = drizzle.execute(sql`select 1`).then(() => true as const)
    return await Promise.race([query, scaduto])
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
