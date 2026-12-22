import { CAMPO_TRAPPOLA, EMAIL_VALIDA } from '@/lib/moduli'

export { CAMPO_TRAPPOLA }

type ErroriPayload = { errors?: { message?: string }[]; message?: string }

/** Messaggio d'errore leggibile da una risposta dell'API (o uno generico). */
export async function messaggioErrore(r: Response) {
  const corpo = (await r.json().catch(() => ({}))) as ErroriPayload
  if (r.status === 413) return corpo.errors?.[0]?.message ?? 'Il file è troppo grande.'
  return corpo.errors?.[0]?.message ?? corpo.message ?? 'Invio non riuscito. Riprova tra poco.'
}

/** Invia un modulo: JSON, oppure FormData quando c'è un file. Lancia con un messaggio leggibile. */
export async function invia(url: string, corpo: Record<string, unknown> | FormData) {
  let r: Response
  try {
    r =
      corpo instanceof FormData
        ? await fetch(url, { method: 'POST', credentials: 'include', body: corpo })
        : await fetch(url, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(corpo),
          })
  } catch {
    throw new Error('Connessione non riuscita. Controlla la rete e riprova.')
  }
  if (!r.ok) throw new Error(await messaggioErrore(r))
  return (await r.json().catch(() => ({}))) as Record<string, unknown>
}

type Errori = Record<string, string>

const emailValida = (v: string) => EMAIL_VALIDA.test(v.trim())

/**
 * Controlli del modulo “Richiedi informazioni” prima dell'invio. Niente validazione nativa del
 * browser: il fumetto di Chrome è in inglese e, dopo un invio non valido, bloccava i clic successivi
 * sul pulsante. Gli errori compaiono sotto i campi (React Aria, validationErrors).
 */
export function erroriContatti(d: {
  ufficio: string
  nome: string
  email: string
  oggetto: string
  messaggio: string
}): Errori {
  const e: Errori = {}
  if (!d.ufficio) e.ufficio = 'Scegli l’ufficio a cui scrivere.'
  if (!d.nome.trim()) e.nome = 'Scrivi il tuo nome.'
  if (!d.email.trim()) e.email = 'Scrivi la tua email: qui arriva la risposta.'
  else if (!emailValida(d.email)) e.email = 'L’indirizzo email non è valido.'
  if (!d.oggetto.trim()) e.oggetto = 'Scrivi l’oggetto in poche parole.'
  if (!d.messaggio.trim()) e.messaggio = 'Scrivi il messaggio.'
  return e
}

/** Controlli di “Segnala un problema” prima dell'invio. */
export function erroriSegnalazione(d: {
  tipo: string
  descrizione: string
  email: string
}): Errori {
  const e: Errori = {}
  if (!d.tipo) e.tipo = 'Scegli che tipo di problema hai trovato.'
  if (d.descrizione.trim().length < 5) e.descrizione = 'Descrivi il problema in poche parole.'
  if (d.email.trim() && !emailValida(d.email)) e.email = 'L’indirizzo email non è valido.'
  return e
}

/** Porta il fuoco sul primo campo con un errore, dopo che React lo ha segnato. */
export function vaiAlPrimoErrore(form: HTMLFormElement) {
  requestAnimationFrame(() => {
    const campo = form.querySelector<HTMLElement>(
      '[data-invalid] input:not([type="hidden"]), [data-invalid] textarea, [data-invalid] button, [aria-invalid="true"]',
    )
    campo?.focus()
  })
}
