import { GIORNI_STORICO, type IncidenteGrezzo, type MonitorGrezzo } from './stato-sito'

/**
 * Lettura dei dati di UptimeRobot (API v3) per la pagina "Stato del sito".
 * Serve la chiave di sola lettura in UPTIMEROBOT_API_KEY; resta sul server.
 * Ogni lettura costa 2-3 richieste e viene tenuta in cache 5 minuti (il piano Free
 * ne consente 10 al minuto).
 */
// UPTIMEROBOT_API_URL serve solo per provare la pagina in locale con dati finti.
const BASE = process.env.UPTIMEROBOT_API_URL || 'https://api.uptimerobot.com/v3'
export const AGGIORNAMENTO_SECONDI = 300
const PAGINE_MASSIME = 5

export type DatiMonitoraggio =
  | { stato: 'non-configurato' }
  | { stato: 'errore' }
  | { stato: 'ok'; monitor: MonitorGrezzo[]; incidenti: IncidenteGrezzo[] }

type Pagina<T> = { data?: T[]; nextLink?: string | null }

type MonitorApi = {
  id: number
  friendlyName?: string | null
  status?: string
  createDateTime?: string | null
}

type IncidenteApi = {
  id: string | number
  type?: string
  cause?: number | null
  startedAt?: string | null
  resolvedAt?: string | null
  monitor?: { id: number } | null
}

async function leggiTutto<T>(primo: string, chiave: string): Promise<T[]> {
  const risultati: T[] = []
  let url: string | null = primo
  for (let i = 0; url && i < PAGINE_MASSIME; i++) {
    // Segue solo link verso l'API: nextLink arriva dalla risposta e non va preso alla cieca.
    if (!url.startsWith(`${BASE}/`)) break
    const risposta: Response = await fetch(url, {
      headers: { Authorization: `Bearer ${chiave}`, Accept: 'application/json' },
      next: { revalidate: AGGIORNAMENTO_SECONDI },
      signal: AbortSignal.timeout(8000),
    })
    if (!risposta.ok) throw new Error(`UptimeRobot ${risposta.status}`)
    const corpo = (await risposta.json()) as Pagina<T>
    risultati.push(...(corpo.data ?? []))
    url = corpo.nextLink || null
  }
  return risultati
}

export async function leggiMonitoraggio(adesso: number = Date.now()): Promise<DatiMonitoraggio> {
  const chiave = process.env.UPTIMEROBOT_API_KEY
  if (!chiave) return { stato: 'non-configurato' }
  try {
    // Arrotondato all'ora: la stessa richiesta resta in cache invece di cambiare a ogni visita.
    const dal = new Date(
      Math.floor((adesso - (GIORNI_STORICO + 1) * 86_400_000) / 3_600_000) * 3_600_000,
    )
    const [monitor, incidenti] = await Promise.all([
      leggiTutto<MonitorApi>(`${BASE}/monitors?limit=200`, chiave),
      leggiTutto<IncidenteApi>(
        `${BASE}/incidents?limit=200&started_after=${encodeURIComponent(dal.toISOString())}`,
        chiave,
      ),
    ])
    return {
      stato: 'ok',
      monitor: monitor
        .filter((m) => typeof m.id === 'number')
        .map((m) => ({
          id: m.id,
          nome: m.friendlyName?.trim() || `Servizio ${m.id}`,
          stato: m.status ?? 'STARTED',
          creatoIl: m.createDateTime ?? null,
        })),
      incidenti: incidenti
        .filter((i) => i.monitor && i.startedAt)
        .map((i) => ({
          id: String(i.id),
          monitorId: i.monitor!.id,
          tipo: i.type ?? '',
          causa: i.cause ?? null,
          inizio: i.startedAt!,
          fine: i.resolvedAt ?? null,
        })),
    }
  } catch (errore) {
    console.error('Stato del sito: lettura UptimeRobot non riuscita', errore)
    return { stato: 'errore' }
  }
}
