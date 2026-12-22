import { payloadClient } from '@/lib/payload'
import { databaseRaggiungibile } from '@/lib/salute'

/**
 * Controllo di salute per il monitoraggio esterno (UptimeRobot): verifica anche il database.
 * Risponde 200 con "ok": true se tutto funziona, 503 se il database non risponde.
 * Non sostituisce /salute, che resta il controllo leggero usato da Render.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  let database = false
  try {
    database = await databaseRaggiungibile(await payloadClient())
  } catch {
    database = false
  }
  return Response.json(
    { ok: database, database: database ? 'ok' : 'non raggiungibile' },
    { status: database ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
