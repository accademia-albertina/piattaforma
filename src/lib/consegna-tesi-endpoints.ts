/**
 * Endpoint della consegna della tesi (solo studenti, vedi consegna-tesi-server.ts):
 *   POST /api/consegna-tesi/avvia   → JSON { campi, file: { nome, dimensione } } → { codice, blocco }
 *   PUT  /api/consegna-tesi/blocco?codice=…&inizio=…  → un blocco del PDF (corpo binario)
 */
import type { Endpoint } from 'payload'

import type { CampiConsegna } from './consegna-tesi'
import { avviaConsegna, ErroreConsegna, riceviBlocco } from './consegna-tesi-server'

const risposta = (corpo: unknown, status = 200) =>
  Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } })

function errore(e: unknown, logger: { error: (m: string) => void }) {
  if (e instanceof ErroreConsegna) return risposta({ message: e.message }, e.status)
  logger.error(`Consegna tesi: ${(e as Error).message}`)
  return risposta({ message: 'Caricamento non riuscito: riprova tra qualche minuto.' }, 500)
}

export const endpointsConsegnaTesi: Endpoint[] = [
  {
    path: '/consegna-tesi/avvia',
    method: 'post',
    handler: async (req) => {
      if (!req.user) return risposta({ message: 'Accedi con il tuo account.' }, 401)
      try {
        const corpo = (await req.json?.()) as {
          campi?: CampiConsegna
          file?: { nome?: string; dimensione?: number }
        }
        const campi = corpo?.campi
        const file = corpo?.file
        if (!campi || !file?.nome || !Number.isFinite(file.dimensione))
          return risposta({ message: 'Dati mancanti.' }, 400)
        const esito = await avviaConsegna(req.payload, req.user as never, campi, {
          nome: String(file.nome),
          dimensione: Number(file.dimensione),
        })
        return risposta(esito)
      } catch (e) {
        return errore(e, req.payload.logger)
      }
    },
  },
  {
    path: '/consegna-tesi/blocco',
    method: 'put',
    handler: async (req) => {
      if (!req.user) return risposta({ message: 'Accedi con il tuo account.' }, 401)
      try {
        const url = new URL(req.url ?? 'http://localhost')
        const codice = url.searchParams.get('codice') ?? ''
        const inizio = Number(url.searchParams.get('inizio'))
        if (!codice || !Number.isInteger(inizio) || inizio < 0)
          return risposta({ message: 'Dati mancanti.' }, 400)
        const parte = new Uint8Array((await req.arrayBuffer?.()) ?? new ArrayBuffer(0))
        return risposta(await riceviBlocco(req.payload, req.user as never, codice, inizio, parte))
      } catch (e) {
        return errore(e, req.payload.logger)
      }
    },
  },
]
