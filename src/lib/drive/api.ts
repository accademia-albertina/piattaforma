/**
 * Google Drive per i file caricati dal pannello: OAuth (account noreply@) e chiamate REST v3.
 * Nessuna libreria googleapis (pesa decine di MB): bastano fetch e jose.
 *
 * DRIVE_ID è l'ID della cartella padre: una cartella del Mio Drive di noreply@ oppure un
 * Drive condiviso (il suo ID vale anche come cartella radice). Tutte le chiamate usano
 * supportsAllDrives=true, così per passare al Drive condiviso basta cambiare l'ID.
 */
import { createHash, randomBytes } from 'node:crypto'
import fs from 'node:fs/promises'

import { createRemoteJWKSet, jwtVerify } from 'jose'

import { ALLOWED_DOMAIN } from '@/access/roles'

const AUTORIZZA = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN = 'https://oauth2.googleapis.com/token'
const REVOCA = 'https://oauth2.googleapis.com/revoke'
const API = 'https://www.googleapis.com/drive/v3'

/** Valore tra apici nelle query di Drive: si escapano backslash e apici. */
const perQuery = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
const CARICA = 'https://www.googleapis.com/upload/drive/v3/files'
const CHIAVI = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

export const SCOPE_DRIVE = 'https://www.googleapis.com/auth/drive'
export const PERCORSO_CALLBACK_DRIVE = '/api/drive/oauth/callback'
export const COOKIE_STATO_DRIVE = 'albertina-drive'
/** Multiplo di 256 KB, come chiede l'API per i caricamenti a blocchi. */
const BLOCCO = 8 * 1024 * 1024

export const TIPO_CARTELLA = 'application/vnd.google-apps.folder'

/** L'unico account che può collegare Drive: la casella di servizio dell'Accademia. */
export const accountDrive = () =>
  (process.env.DRIVE_ACCOUNT || `noreply@${ALLOWED_DOMAIN}`).trim().toLowerCase()

export const driveConfigurato = () =>
  Boolean(
    process.env.GOOGLE_DRIVE_CLIENT_ID &&
    process.env.GOOGLE_DRIVE_CLIENT_SECRET &&
    process.env.DRIVE_ID,
  )

export const idCartellaRadice = () => process.env.DRIVE_ID?.trim() ?? ''

export class ErroreDrive extends Error {
  constructor(
    messaggio: string,
    public status = 0,
    /** true se il collegamento non vale più (token revocato o scaduto): serve ricollegare. */
    public scollegato = false,
  ) {
    super(messaggio)
  }
}

const base64url = (b: Buffer) => b.toString('base64url')

export function nuovoStatoDrive() {
  return { stato: base64url(randomBytes(24)), verificatore: base64url(randomBytes(48)) }
}

export function urlAutorizzazioneDrive(o: {
  stato: string
  verificatore: string
  redirectUri: string
}) {
  const url = new URL(AUTORIZZA)
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_DRIVE_CLIENT_ID!,
    redirect_uri: o.redirectUri,
    response_type: 'code',
    scope: `openid email ${SCOPE_DRIVE}`,
    state: o.stato,
    code_challenge: base64url(createHash('sha256').update(o.verificatore).digest()),
    code_challenge_method: 'S256',
    // offline + consent: Google restituisce sempre il refresh token, anche ai collegamenti successivi
    access_type: 'offline',
    prompt: 'consent select_account',
    login_hint: accountDrive(),
    hd: ALLOWED_DOMAIN,
  }).toString()
  return url.toString()
}

type RispostaToken = {
  access_token?: string
  expires_in?: number
  refresh_token?: string
  id_token?: string
  scope?: string
  error?: string
}

/** Scambia il codice di Google: controlla account e permessi e restituisce il refresh token. */
export async function scambiaCodiceDrive(o: {
  codice: string
  verificatore: string
  redirectUri: string
}) {
  const r = await fetch(TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: o.codice,
      client_id: process.env.GOOGLE_DRIVE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET!,
      redirect_uri: o.redirectUri,
      grant_type: 'authorization_code',
      code_verifier: o.verificatore,
    }),
  })
  const t = (await r.json().catch(() => ({}))) as RispostaToken
  if (!r.ok || !t.id_token || !t.access_token) throw new ErroreDrive('token', r.status)
  let email: string
  try {
    const { payload } = await jwtVerify(t.id_token, CHIAVI, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: process.env.GOOGLE_DRIVE_CLIENT_ID,
    })
    email = typeof payload.email === 'string' ? payload.email.toLowerCase() : ''
  } catch {
    throw new ErroreDrive('token')
  }
  if (email !== accountDrive()) throw new ErroreDrive('account')
  // Se nella schermata di Google si toglie la spunta su Drive il permesso manca
  if (!new Set(t.scope?.split(' ')).has(SCOPE_DRIVE)) throw new ErroreDrive('permessi')
  if (!t.refresh_token) throw new ErroreDrive('token')
  return {
    email,
    refreshToken: t.refresh_token,
    accessToken: t.access_token,
    scade: Date.now() + (t.expires_in ?? 3600) * 1000,
  }
}

/** Nuovo access token (dura un'ora) dal refresh token. */
export async function rinnovaToken(refreshToken: string) {
  const r = await fetch(TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_DRIVE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  const t = (await r.json().catch(() => ({}))) as RispostaToken
  if (!r.ok || !t.access_token) {
    // invalid_grant: token revocato, password cambiata o account sospeso
    throw new ErroreDrive(
      `rinnovo token: ${t.error ?? r.status}`,
      r.status,
      t.error === 'invalid_grant',
    )
  }
  return { accessToken: t.access_token, scade: Date.now() + (t.expires_in ?? 3600) * 1000 }
}

/** Revoca il permesso dato da noreply@ (pulsante "Scollega"). Errori ignorati. */
export async function revocaToken(token: string) {
  await fetch(REVOCA, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
  }).catch(() => undefined)
}

export type FileDrive = { id: string; name: string; mimeType: string; driveId?: string }

/** File di un elenco, con il peso (Drive lo dà come stringa) e la cartella in cui sta. */
export type VoceDrive = {
  id: string
  name: string
  mimeType: string
  size?: string
  cartella: string
}

const TIPO_SCORCIATOIA = 'application/vnd.google-apps.shortcut'

/** Dimensione dei blocchi di caricamento: multiplo di 256 KB, come chiede Drive. */
export const BLOCCO_CARICAMENTO = BLOCCO

/**
 * Manda un blocco a una sessione aperta con `avviaCaricamento` (l'indirizzo vale da solo, senza
 * token). Restituisce l'ID del file quando era l'ultimo blocco, null se Drive ne aspetta altri.
 */
export async function inviaBlocco(
  sessione: string,
  parte: Uint8Array,
  inizio: number,
  totale: number,
): Promise<string | null> {
  const fine = inizio + parte.byteLength
  const r = await fetch(sessione, {
    method: 'PUT',
    headers: {
      'content-length': String(parte.byteLength),
      ...(totale > 0 ? { 'content-range': `bytes ${inizio}-${fine - 1}/${totale}` } : {}),
    },
    body: parte as BodyInit,
  })
  if (r.ok) return ((await r.json()) as { id: string }).id
  if (r.status === 308) {
    await r.body?.cancel()
    return null
  }
  throw new ErroreDrive(`Drive caricamento ${r.status}`, r.status)
}

/** Chiamate all'API Drive con un access token valido. */
export function clientDrive(token: () => Promise<string>) {
  async function chiama(url: string, init: RequestInit = {}) {
    const r = await fetch(url, {
      ...init,
      headers: { ...init.headers, authorization: `Bearer ${await token()}` },
    })
    if (!r.ok) {
      const testo = await r.text().catch(() => '')
      throw new ErroreDrive(`Drive ${r.status}: ${testo.slice(0, 300)}`, r.status)
    }
    return r
  }
  const tutti = 'supportsAllDrives=true'

  return {
    /** Nome della cartella (o del Drive condiviso) DRIVE_ID: serve anche a verificare l'accesso. */
    async info(id: string): Promise<FileDrive> {
      const r = await chiama(
        `${API}/files/${encodeURIComponent(id)}?${tutti}&fields=id,name,mimeType,driveId`,
      )
      return r.json()
    },

    /** ID della sottocartella con quel nome dentro `padre` (anche una scorciatoia), o null. */
    async trovaCartella(nome: string, padre: string): Promise<string | null> {
      const q = `'${perQuery(padre)}' in parents and name = '${perQuery(nome)}' and (mimeType = '${TIPO_CARTELLA}' or mimeType = '${TIPO_SCORCIATOIA}') and trashed = false`
      const r = await chiama(
        `${API}/files?${tutti}&includeItemsFromAllDrives=true&corpora=allDrives&pageSize=5&fields=files(id,mimeType,shortcutDetails)&q=${encodeURIComponent(q)}`,
      )
      const { files } = (await r.json()) as {
        files: { id: string; mimeType: string; shortcutDetails?: { targetId?: string } }[]
      }
      const f = files[0]
      if (!f) return null
      return f.mimeType === TIPO_SCORCIATOIA ? (f.shortcutDetails?.targetId ?? null) : f.id
    },

    /**
     * Tutti i file dentro `cartella` e nelle sue sottocartelle (anche raggiunte da scorciatoie),
     * senza le cartelle stesse. Al massimo `limite` file, per non girare all'infinito.
     */
    async elenca(cartella: string, limite = 5000): Promise<VoceDrive[]> {
      const risultato: VoceDrive[] = []
      const daVisitare = [cartella]
      const visitate = new Set<string>()
      while (daVisitare.length && risultato.length < limite) {
        const corrente = daVisitare.shift()!
        if (visitate.has(corrente)) continue
        visitate.add(corrente)
        let pagina: string | undefined
        do {
          const q = `'${perQuery(corrente)}' in parents and trashed = false`
          const r = await chiama(
            `${API}/files?${tutti}&includeItemsFromAllDrives=true&corpora=allDrives&pageSize=1000&fields=nextPageToken,files(id,name,mimeType,size,shortcutDetails)&q=${encodeURIComponent(q)}${pagina ? `&pageToken=${encodeURIComponent(pagina)}` : ''}`,
          )
          const d = (await r.json()) as {
            nextPageToken?: string
            files: {
              id: string
              name: string
              mimeType: string
              size?: string
              shortcutDetails?: { targetId?: string; targetMimeType?: string }
            }[]
          }
          for (const { shortcutDetails: s, ...f } of d.files) {
            if (f.mimeType === TIPO_CARTELLA) daVisitare.push(f.id)
            else if (f.mimeType !== TIPO_SCORCIATOIA) risultato.push({ ...f, cartella: corrente })
            else if (s?.targetId && s.targetMimeType === TIPO_CARTELLA) daVisitare.push(s.targetId)
            // Scorciatoia a un file: vale il file a cui punta
            else if (s?.targetId)
              risultato.push({
                id: s.targetId,
                name: f.name,
                mimeType: s.targetMimeType ?? '',
                cartella: corrente,
              })
          }
          pagina = d.nextPageToken
        } while (pagina && risultato.length < limite)
      }
      return risultato
    },

    /** Sottocartella con quel nome dentro `padre`, creata se manca. */
    async cartella(nome: string, padre: string): Promise<string> {
      const q = `'${perQuery(padre)}' in parents and name = '${perQuery(nome)}' and mimeType = '${TIPO_CARTELLA}' and trashed = false`
      const elenco = await chiama(
        `${API}/files?${tutti}&includeItemsFromAllDrives=true&corpora=allDrives&pageSize=1&fields=files(id)&q=${encodeURIComponent(q)}`,
      )
      const { files } = (await elenco.json()) as { files: { id: string }[] }
      if (files[0]) return files[0].id
      const nuova = await chiama(`${API}/files?${tutti}&fields=id`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: nome, mimeType: TIPO_CARTELLA, parents: [padre] }),
      })
      return ((await nuova.json()) as { id: string }).id
    },

    /**
     * Apre un caricamento "resumable" e restituisce l'indirizzo della sessione, dove poi si
     * mandano i blocchi con `inviaBlocco` (anche da richieste diverse, es. dal browser via server).
     */
    async avviaCaricamento(o: {
      nome: string
      mimeType: string
      totale: number
      padre: string
    }): Promise<string> {
      const avvio = await chiama(`${CARICA}?uploadType=resumable&${tutti}&fields=id`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json; charset=UTF-8',
          'x-upload-content-type': o.mimeType,
          'x-upload-content-length': String(o.totale),
        },
        body: JSON.stringify({ name: o.nome, mimeType: o.mimeType, parents: [o.padre] }),
      })
      const sessione = avvio.headers.get('location')
      if (!sessione) throw new ErroreDrive('Drive: manca l’indirizzo di caricamento')
      return sessione
    },

    /**
     * Caricamento "resumable" a blocchi da 8 MB: in memoria c'è al massimo un blocco alla volta,
     * anche per PDF molto grandi (il server dell'anteprima ha 512 MB). `dati` è il contenuto già
     * in memoria oppure il percorso del file sul disco. Restituisce l'ID del file.
     */
    async carica(o: {
      nome: string
      mimeType: string
      dati: Buffer | string
      padre: string
    }): Promise<string> {
      const file = typeof o.dati === 'string' ? await fs.open(o.dati, 'r') : null
      try {
        const totale = file ? (await file.stat()).size : (o.dati as Buffer).length
        const sessione = await this.avviaCaricamento({ ...o, totale })
        const blocco = file ? Buffer.allocUnsafe(Math.min(BLOCCO, Math.max(totale, 1))) : null
        let inizio = 0
        do {
          const fine = Math.min(inizio + BLOCCO, totale)
          let parte: Uint8Array
          if (file && blocco) {
            const { bytesRead } = await file.read(blocco, 0, fine - inizio, inizio)
            parte = blocco.subarray(0, bytesRead)
          } else {
            parte = (o.dati as Buffer).subarray(inizio, fine)
          }
          const id = await inviaBlocco(sessione, parte, inizio, totale)
          if (id) return id
          inizio = fine
        } while (inizio < totale)
        throw new ErroreDrive('Drive: caricamento incompleto')
      } finally {
        await file?.close()
      }
    },

    /** Contenuto del file (risposta da leggere in streaming). */
    scarica(id: string) {
      return chiama(`${API}/files/${encodeURIComponent(id)}?alt=media&${tutti}`)
    },

    /** Nel cestino, non eliminato: si recupera da Drive per 30 giorni. */
    async cestina(id: string) {
      try {
        await chiama(`${API}/files/${encodeURIComponent(id)}?${tutti}&fields=id`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ trashed: true }),
        })
      } catch (e) {
        if (e instanceof ErroreDrive && e.status === 404) return
        throw e
      }
    },
  }
}

export type ClientDrive = ReturnType<typeof clientDrive>
