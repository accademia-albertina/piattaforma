/**
 * Memoria dell'indice della ricerca (vedi ricerca-indice.ts). Sta in un file a parte, senza
 * dipendenze, perché lo usano anche le collezioni: quando cambia una pagina o una domanda
 * l'indice si butta e la ricerca successiva lo rifà. Su globalThis perché Next può caricare
 * lo stesso modulo più volte (pannello e sito).
 */
type Voce = { scade: number; valore: Promise<unknown> }

const memoria = globalThis as unknown as { __indiceRicerca?: Map<string, Voce> }

const mappa = () => (memoria.__indiceRicerca ??= new Map())

/** Valore in memoria per `durataMs`; le richieste contemporanee aspettano lo stesso calcolo. */
export function inMemoria<T>(chiave: string, durataMs: number, calcola: () => Promise<T>) {
  const m = mappa()
  const v = m.get(chiave)
  if (v && v.scade > Date.now()) return v.valore as Promise<T>
  const nuova: Voce = { scade: Date.now() + durataMs, valore: calcola() }
  m.set(chiave, nuova)
  // Un errore non resta in memoria: la prossima ricerca riprova
  nuova.valore.catch(() => {
    if (m.get(chiave) === nuova) m.delete(chiave)
  })
  return nuova.valore as Promise<T>
}

/** Hook delle collezioni (afterChange, afterDelete). */
export function svuotaIndiceRicerca() {
  mappa().clear()
}
