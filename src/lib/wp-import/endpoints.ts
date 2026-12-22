/**
 * Endpoint della sincronizzazione dei file da WordPress (solo amministratori):
 *   POST /api/wp-import/avvia  → avvia (campo "limite" facoltativo: prova con pochi file)
 *   POST /api/wp-import/ferma  → si ferma dopo il file in corso
 *   POST /api/wp-import/contenuti/avvia, /contenuti/ferma → lo stesso per Albo, Trasparenza, avvisi
 *   POST /api/wp-import/tesi   → importa nell'archivio le tesi del form WordPress (campo "csv")
 * Tornano a /admin/integrazioni con ?esito= (messaggi nella pagina).
 */
import type { Endpoint, PayloadRequest } from 'payload'

import { isAdmin } from '@/access/roles'

import {
  avviaSincronizzazioneContenuti,
  fermaSincronizzazioneContenuti,
} from './contenuti/sincronizza-contenuti'
import { avviaSincronizzazione, fermaSincronizzazione } from './sincronizza'
import { importaTesiWp, salvaStatoImportTesi } from '../tesi-import-server'

let importTesiInCorso = false

/** Il CSV pesa pochi KB: oltre 2 MB non è il file giusto. */
const MAX_CSV = 2 * 1024 * 1024

const PAGINA = '/admin/integrazioni'

function torna(req: PayloadRequest, esito: string, ancora = 'wordpress') {
  const origine =
    process.env.NEXT_PUBLIC_SERVER_URL || new URL(req.url ?? 'http://localhost').origin
  return new Response(null, {
    status: 303,
    headers: {
      Location: `${origine}${PAGINA}?esito=${esito}#${ancora}`,
      'Cache-Control': 'no-store',
    },
  })
}

function soloAdmin(req: PayloadRequest) {
  if (!req.user)
    return new Response(null, {
      status: 302,
      headers: { Location: `/admin/login?redirect=${PAGINA}` },
    })
  if (!isAdmin(req.user)) return new Response('Riservato agli amministratori', { status: 403 })
  return null
}

async function limite(req: PayloadRequest) {
  try {
    const form = await req.formData?.()
    const n = Number(form?.get('limite'))
    return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : undefined
  } catch {
    return undefined
  }
}

export const endpointsWp: Endpoint[] = [
  {
    path: '/wp-import/avvia',
    method: 'post',
    handler: async (req) => {
      const blocco = soloAdmin(req)
      if (blocco) return blocco
      const avviata = avviaSincronizzazione(req.payload, {
        limite: await limite(req),
        utente: req.user,
      })
      req.payload.logger.info(`Importazione da WordPress avviata da ${req.user!.email}`)
      return torna(req, avviata ? 'wp-avviata' : 'wp-gia-in-corso')
    },
  },
  {
    path: '/wp-import/ferma',
    method: 'post',
    handler: async (req) => {
      const blocco = soloAdmin(req)
      if (blocco) return blocco
      fermaSincronizzazione(req.user)
      return torna(req, 'wp-fermata')
    },
  },
  {
    path: '/wp-import/contenuti/avvia',
    method: 'post',
    handler: async (req) => {
      const blocco = soloAdmin(req)
      if (blocco) return blocco
      const avviata = avviaSincronizzazioneContenuti(req.payload, {
        limite: await limite(req),
        utente: req.user,
      })
      req.payload.logger.info(
        `Sincronizzazione contenuti da WordPress avviata da ${req.user!.email}`,
      )
      return torna(req, avviata ? 'wpc-avviata' : 'wpc-gia-in-corso', 'contenuti-wordpress')
    },
  },
  {
    path: '/wp-import/contenuti/ferma',
    method: 'post',
    handler: async (req) => {
      const blocco = soloAdmin(req)
      if (blocco) return blocco
      fermaSincronizzazioneContenuti(req.user)
      return torna(req, 'wpc-fermata', 'contenuti-wordpress')
    },
  },
  {
    path: '/wp-import/tesi',
    method: 'post',
    handler: async (req) => {
      const blocco = soloAdmin(req)
      if (blocco) return blocco
      if (importTesiInCorso) return torna(req, 'tesi-gia-in-corso', 'tesi')
      let csv = ''
      try {
        const form = await req.formData?.()
        const f = form?.get('csv')
        if (f && typeof f === 'object' && 'text' in f && f.size <= MAX_CSV) csv = await f.text()
      } catch {
        // modulo non valido: si segnala sotto
      }
      if (!csv.trim()) return torna(req, 'tesi-senza-file', 'tesi')
      importTesiInCorso = true
      try {
        const esito = await importaTesiWp(req.payload, csv, req.user)
        salvaStatoImportTesi(esito)
        req.payload.logger.info(
          `Tesi dal WordPress importate da ${req.user!.email}: ${esito.importate} nuove`,
        )
      } catch (e) {
        salvaStatoImportTesi(null, (e as Error).message)
      } finally {
        importTesiInCorso = false
      }
      return torna(req, 'tesi-importate', 'tesi')
    },
  },
]
