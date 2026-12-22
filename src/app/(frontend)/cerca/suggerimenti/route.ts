import { headers } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

import { payloadClient } from '@/lib/payload'
import { suggerimenti } from '@/lib/ricerca'

export const dynamic = 'force-dynamic'

/** Suggerimenti per il campo di ricerca dell'header (JSON, al massimo 8 risultati). */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? ''
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const risultati = await suggerimenti(q, user)
  return NextResponse.json(
    { risultati },
    // Chi è entrato vede anche gli avvisi riservati al suo ruolo: niente cache condivise.
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
