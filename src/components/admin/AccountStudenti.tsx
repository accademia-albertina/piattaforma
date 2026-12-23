'use client'

import { Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import type { ElencoAccount } from '@/lib/account-studenti'

const data = (iso: string) =>
  new Date(iso).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Rome',
  })

const quanti = (n: number) => (n === 1 ? '1 account' : `${n} account`)

type Fase = 'riposo' | 'conferma' | 'invio'

/**
 * Account che si possono cancellare (tesi consegnata da 3 mesi) e account scaduti. L'admin
 * sceglie quali cancellare e conferma; con l'interruttore spento l'elenco si legge soltanto.
 */
export default function AccountStudenti() {
  const [elenco, setElenco] = useState<ElencoAccount | null>(null)
  const [scelti, setScelti] = useState<number[]>([])
  const [fase, setFase] = useState<Fase>('riposo')
  const [esito, setEsito] = useState('')

  const carica = useCallback(async () => {
    try {
      const res = await fetch('/api/account-studenti/elenco', { credentials: 'include' })
      const dati = await res.json()
      if (!res.ok) throw new Error(dati.message)
      setElenco(dati)
      setScelti([])
      setFase('riposo')
    } catch (e) {
      setEsito((e as Error).message || 'Elenco non disponibile: riprova.')
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- primo caricamento dal server
    void carica()
  }, [carica])

  const cancella = async () => {
    setFase('invio')
    try {
      const res = await fetch('/api/account-studenti/cancella', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: scelti }),
      })
      const dati = await res.json()
      if (!res.ok) throw new Error(dati.message)
      setEsito(
        `Cancellati: ${quanti(dati.cancellati)}.${dati.saltati ? ` Non cancellati: ${dati.saltati}.` : ''}`,
      )
      await carica()
    } catch (e) {
      setEsito((e as Error).message || 'Cancellazione non riuscita.')
      setFase('riposo')
    }
  }

  const scegli = (id: number, si: boolean) =>
    setScelti((prima) => (si ? [...prima, id] : prima.filter((x) => x !== id)))

  const attiva = elenco?.cancellazioneAttiva ?? false

  return (
    <div className="account-studenti">
      <p className="account-studenti__esito" role="status">
        {esito}
      </p>
      {!elenco ? (
        esito ? null : (
          <p>Carico l’elenco…</p>
        )
      ) : (
        <>
          <section aria-labelledby="account-da-cancellare">
            <h3 id="account-da-cancellare">Da cancellare: {quanti(elenco.daCancellare.length)}</h3>
            {elenco.daCancellare.length === 0 ? (
              <p>
                Per ora nessun account da cancellare: servono una tesi verificata e 3 mesi dalla
                consegna.
              </p>
            ) : (
              <>
                {attiva ? null : (
                  <p>
                    La cancellazione è spenta. Per scegliere gli account accendila, salva e aggiorna
                    l’elenco.
                  </p>
                )}
                <ul>
                  {elenco.daCancellare.map((a) => (
                    <li key={a.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={scelti.includes(a.id)}
                          disabled={!attiva || fase !== 'riposo'}
                          onChange={(e) => scegli(a.id, e.target.checked)}
                        />
                        <span>
                          <strong>{a.nome || a.email}</strong>
                          {a.nome ? ` (${a.email})` : ''}
                          <br />
                          Tesi “{a.tesi}”, consegnata il {data(a.consegnataIl)}. Iscrizioni a corsi
                          ed esami: {a.iscrizioni}.
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                {attiva && fase === 'riposo' ? (
                  <div className="account-studenti__azioni">
                    <button
                      type="button"
                      onClick={() => setScelti(elenco.daCancellare.map((a) => a.id))}
                    >
                      Seleziona tutti
                    </button>
                    <button
                      type="button"
                      disabled={!scelti.length}
                      onClick={() => {
                        setEsito('')
                        setFase('conferma')
                      }}
                    >
                      <Trash2 size={16} strokeWidth={1.5} aria-hidden />
                      Cancella i selezionati ({scelti.length})
                    </button>
                  </div>
                ) : null}
                {fase !== 'riposo' ? (
                  <div role="group" aria-labelledby="account-domanda">
                    <p id="account-domanda">
                      Cancelli {quanti(scelti.length)}? Con ogni account si cancellano il profilo di
                      studio e le iscrizioni a corsi ed esami, e non si recuperano. La tesi resta
                      nell’archivio. Agli studenti non arriva nessuna email.
                    </p>
                    <div className="account-studenti__azioni">
                      <button type="button" onClick={cancella} disabled={fase === 'invio'}>
                        {fase === 'invio' ? 'Cancello…' : 'Sì, cancella'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFase('riposo')}
                        disabled={fase === 'invio'}
                      >
                        No, tienili
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </section>
          <section aria-labelledby="account-scaduti">
            <h3 id="account-scaduti">Accesso scaduto: {quanti(elenco.scaduti.length)}</h3>
            <p>
              {elenco.scadenzaAttiva
                ? 'Questi studenti non possono più entrare.'
                : 'La scadenza è spenta: per ora entrano tutti.'}
              {elenco.senzaProfilo
                ? ` Senza profilo di studio, quindi senza scadenza: ${quanti(elenco.senzaProfilo)}.`
                : ''}
            </p>
            {elenco.scaduti.length ? (
              <ul>
                {elenco.scaduti.map((a) => (
                  <li key={a.id}>
                    <a href={`/admin/collections/users/${a.id}`}>{a.nome || a.email}</a>, scaduto il{' '}
                    {data(a.scadenza)}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
          <div className="account-studenti__azioni">
            <button
              type="button"
              disabled={fase === 'invio'}
              onClick={() => {
                setEsito('')
                void carica()
              }}
            >
              Aggiorna l’elenco
            </button>
          </div>
        </>
      )}
    </div>
  )
}
