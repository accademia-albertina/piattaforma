/**
 * Pagina "Stato del sito": calcoli sui dati del monitoraggio esterno (UptimeRobot).
 * Funzioni pure, senza rete: ricevono monitor e incidenti già letti e restituiscono
 * ciò che la pagina mostra. I giorni seguono il fuso di Roma.
 */

export const GIORNI_STORICO = 90
const GIORNO_MS = 86_400_000

export type StatoMonitor = 'UP' | 'DOWN' | 'LOOKS_DOWN' | 'PAUSED' | 'STARTED'

/** Solo i campi che servono: il resto della risposta di UptimeRobot non esce mai dal server. */
export type MonitorGrezzo = {
  id: number
  nome: string
  stato: StatoMonitor | string
  creatoIl: string | null
}

export type IncidenteGrezzo = {
  id: string
  monitorId: number
  tipo: string
  causa: number | null
  inizio: string
  fine: string | null
}

export type Giorno = {
  /** Mezzanotte del giorno a Roma, in ISO. */
  data: string
  /** Percentuale 0-100, null se il monitor non esisteva ancora. */
  disponibilita: number | null
  disservizioMinuti: number
}

export type Esito = 'operativo' | 'problemi' | 'disservizio' | 'pausa' | 'verifica'

export type Servizio = {
  id: number
  nome: string
  esito: Esito
  disponibilita24h: number | null
  disponibilita30g: number | null
  disponibilita90g: number | null
  giorni: Giorno[]
}

export type Disservizio = {
  id: string
  servizio: string
  inizio: string
  fine: string | null
  durataMinuti: number
  descrizione: string
}

export type StatoSito = {
  riepilogo: Esito
  servizi: Servizio[]
  disservizi: Disservizio[]
  aggiornatoIl: string
}

const ESITI: Record<string, Esito> = {
  UP: 'operativo',
  LOOKS_DOWN: 'problemi',
  DOWN: 'disservizio',
  PAUSED: 'pausa',
  STARTED: 'verifica',
}

export const ETICHETTE_ESITO: Record<Esito, string> = {
  operativo: 'Operativo',
  problemi: 'Rallentamenti',
  disservizio: 'Non raggiungibile',
  pausa: 'Controllo sospeso',
  verifica: 'In verifica',
}

/** Scarto tra l'ora di Roma e UTC, in millisecondi, nell'istante dato. */
function scartoRoma(ms: number) {
  const parti = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Rome',
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
      .formatToParts(new Date(ms))
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, Number(p.value)]),
  )
  const comeUtc = Date.UTC(
    parti.year,
    parti.month - 1,
    parti.day,
    parti.hour,
    parti.minute,
    parti.second,
  )
  return comeUtc - Math.floor(ms / 1000) * 1000
}

/** Mezzanotte (ora di Roma) del giorno che contiene l'istante dato. */
export function mezzanotteRoma(ms: number) {
  const scarto = scartoRoma(ms)
  const locale = new Date(ms + scarto)
  const mezzanotteLocale = Date.UTC(
    locale.getUTCFullYear(),
    locale.getUTCMonth(),
    locale.getUTCDate(),
  )
  // Corregge con lo scarto valido a mezzanotte (diverso nei giorni del cambio d'ora).
  return mezzanotteLocale - scartoRoma(mezzanotteLocale - scarto)
}

/** Mezzanotte di Roma `n` giorni dopo quella data (n può essere negativo); regge il cambio d'ora. */
function spostaGiorni(mezzanotte: number, n: number) {
  return mezzanotteRoma(mezzanotte + n * GIORNO_MS + GIORNO_MS / 2)
}

type Intervallo = [number, number]

function sovrapposizione([a, b]: Intervallo, intervalli: Intervallo[]) {
  // Unisce gli intervalli sovrapposti per non contare due volte lo stesso disservizio.
  const tagliati = intervalli
    .map(([x, y]): Intervallo => [Math.max(a, x), Math.min(b, y)])
    .filter(([x, y]) => y > x)
    .sort((p, q) => p[0] - q[0])
  let totale = 0
  let fineCorrente = -Infinity
  for (const [x, y] of tagliati) {
    const inizio = Math.max(x, fineCorrente)
    if (y > inizio) totale += y - inizio
    fineCorrente = Math.max(fineCorrente, y)
  }
  return totale
}

function disponibilita(finestra: Intervallo, creato: number, fermi: Intervallo[]) {
  const inizio = Math.max(finestra[0], creato)
  const durata = finestra[1] - inizio
  if (durata <= 0) return null
  const fermo = sovrapposizione([inizio, finestra[1]], fermi)
  return Math.max(0, Math.min(100, 100 - (fermo / durata) * 100))
}

/** Testo comprensibile per la causa indicata da UptimeRobot (codice HTTP o codici propri). */
export function descriviCausa(causa: number | null) {
  if (causa === 333333) return 'Nessuna risposta entro il tempo limite'
  if (causa === 444444) return 'Il server non ha risposto'
  if (causa && causa >= 500 && causa < 600) return `Errore del server (codice ${causa})`
  if (causa && causa >= 400 && causa < 500) return `Pagina non disponibile (codice ${causa})`
  return 'Il servizio non rispondeva correttamente'
}

function peggiore(esiti: Esito[]): Esito {
  const ordine: Esito[] = ['disservizio', 'problemi', 'verifica', 'operativo', 'pausa']
  if (esiti.length === 0) return 'verifica'
  // Un servizio in pausa non rende "operativo" il riepilogo se gli altri funzionano.
  const attivi = esiti.filter((e) => e !== 'pausa')
  const base = attivi.length ? attivi : esiti
  return ordine.find((e) => base.includes(e)) ?? 'operativo'
}

export function calcolaStatoSito(
  monitor: MonitorGrezzo[],
  incidenti: IncidenteGrezzo[],
  adesso: number = Date.now(),
): StatoSito {
  const oggi = mezzanotteRoma(adesso)
  const primoGiorno = spostaGiorni(oggi, -(GIORNI_STORICO - 1))
  const nomi = new Map(monitor.map((m) => [m.id, m.nome]))

  // Contano solo i disservizi veri: i rallentamenti non entrano nelle percentuali.
  const fermi = incidenti.filter((i) => i.tipo === 'Downtime')
  const fermiPer = (id: number): Intervallo[] =>
    fermi
      .filter((i) => i.monitorId === id)
      .map((i): Intervallo => [Date.parse(i.inizio), i.fine ? Date.parse(i.fine) : adesso])

  const servizi = monitor.map((m): Servizio => {
    const dataCreazione = m.creatoIl ? Date.parse(m.creatoIl) : NaN
    const creato = Number.isNaN(dataCreazione) ? primoGiorno : dataCreazione
    const suoi = fermiPer(m.id)
    const giorni: Giorno[] = Array.from({ length: GIORNI_STORICO }, (_, i) => {
      const inizio = spostaGiorni(primoGiorno, i)
      const fine = Math.min(spostaGiorni(primoGiorno, i + 1), adesso)
      const minuti = Math.round(sovrapposizione([Math.max(inizio, creato), fine], suoi) / 60_000)
      return {
        data: new Date(inizio).toISOString(),
        disponibilita: disponibilita([inizio, fine], creato, suoi),
        disservizioMinuti: minuti,
      }
    })
    return {
      id: m.id,
      nome: m.nome,
      esito: ESITI[m.stato] ?? 'verifica',
      disponibilita24h: disponibilita([adesso - GIORNO_MS, adesso], creato, suoi),
      disponibilita30g: disponibilita([adesso - 30 * GIORNO_MS, adesso], creato, suoi),
      disponibilita90g: disponibilita([primoGiorno, adesso], creato, suoi),
      giorni,
    }
  })

  const disservizi = fermi
    .filter((i) => nomi.has(i.monitorId) && Date.parse(i.inizio) >= primoGiorno)
    .sort((a, b) => Date.parse(b.inizio) - Date.parse(a.inizio))
    .map((i): Disservizio => {
      const fine = i.fine ? Date.parse(i.fine) : adesso
      return {
        id: i.id,
        servizio: nomi.get(i.monitorId)!,
        inizio: i.inizio,
        fine: i.fine,
        durataMinuti: Math.max(1, Math.round((fine - Date.parse(i.inizio)) / 60_000)),
        descrizione: descriviCausa(i.causa),
      }
    })

  return {
    riepilogo: peggiore(servizi.map((s) => s.esito)),
    servizi,
    disservizi,
    aggiornatoIl: new Date(adesso).toISOString(),
  }
}

/** "2 ore e 5 minuti", "45 minuti", "1 giorno e 3 ore". */
export function durataLeggibile(minuti: number) {
  const g = Math.floor(minuti / 1440)
  const o = Math.floor((minuti % 1440) / 60)
  const m = minuti % 60
  const pezzo = (n: number, uno: string, tanti: string) => `${n} ${n === 1 ? uno : tanti}`
  if (g)
    return o
      ? `${pezzo(g, 'giorno', 'giorni')} e ${pezzo(o, 'ora', 'ore')}`
      : pezzo(g, 'giorno', 'giorni')
  if (o)
    return m
      ? `${pezzo(o, 'ora', 'ore')} e ${pezzo(m, 'minuto', 'minuti')}`
      : pezzo(o, 'ora', 'ore')
  return pezzo(Math.max(1, m), 'minuto', 'minuti')
}

/** 99,95 % → "99,95%"; 100 → "100%". */
export function percentuale(valore: number | null) {
  if (valore === null) return '—'
  const arrotondato = Math.floor(valore * 100) / 100
  return `${arrotondato.toLocaleString('it-IT', { maximumFractionDigits: 2 })}%`
}
