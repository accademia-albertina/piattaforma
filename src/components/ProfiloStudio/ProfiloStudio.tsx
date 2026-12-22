'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Form,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Text,
  Button as AriaButton,
  type Key,
} from 'react-aria-components'

import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

import styles from './ProfiloStudio.module.css'

export type OpzioneScuola = {
  id: number
  nome: string
  /** Indirizzi della scuola per il livello dello studente (vuoto = nessuna scelta). */
  indirizzi: string[]
}

export type ProfiloStudioProps = {
  /** “Laurea” o “Laurea magistrale”, dall'email. */
  livello: string
  scuole: OpzioneScuola[]
  /** Anni accademici di immatricolazione proponibili, dal più recente. */
  anni: string[]
  /** Profilo già salvato: il modulo lo modifica. */
  profilo?: { id: number; scuola: number; indirizzo?: string | null; immatricolazione: string }
  /** Torna al riepilogo senza salvare (solo in modifica). */
  onAnnulla?: () => void
}

type ErroriPayload = { errors?: { message?: string }[]; message?: string }

function Scelta({
  label,
  descrizione,
  valore,
  onChange,
  voci,
  errore,
}: {
  label: string
  descrizione?: string
  valore: Key | null
  onChange: (k: Key | null) => void
  voci: { id: string; nome: string }[]
  errore?: string | null
}) {
  return (
    <Select
      className={styles.campo}
      selectedKey={valore}
      onSelectionChange={onChange}
      isRequired
      isInvalid={!!errore}
      placeholder="Scegli…"
    >
      <Label className={styles.etichetta}>{label}</Label>
      {descrizione ? (
        <Text slot="description" className={styles.descrizione}>
          {descrizione}
        </Text>
      ) : null}
      <AriaButton className={styles.tendina}>
        <SelectValue className={styles.valore} />
        <span aria-hidden="true" className={styles.freccia} />
      </AriaButton>
      {errore ? (
        <Text slot="errorMessage" className={styles.errore}>
          {errore}
        </Text>
      ) : null}
      <Popover className={styles.popover}>
        <ListBox className={styles.lista} items={voci}>
          {(v) => (
            <ListBoxItem id={v.id} className={styles.voce} textValue={v.nome}>
              {v.nome}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </Select>
  )
}

/**
 * Profilo di studio dello studente (“La mia area”): scuola, indirizzo e anno di
 * immatricolazione. Da qui il sito calcola il piano di studi e i corsi a cui iscriversi.
 */
export function ProfiloStudio({ livello, scuole, anni, profilo, onAnnulla }: ProfiloStudioProps) {
  const router = useRouter()
  const [scuola, setScuola] = useState<Key | null>(profilo ? String(profilo.scuola) : null)
  const [indirizzo, setIndirizzo] = useState<Key | null>(profilo?.indirizzo ?? null)
  const [anno, setAnno] = useState<Key | null>(profilo?.immatricolazione ?? null)
  const [inviato, setInviato] = useState(false)
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  const indirizzi = scuole.find((s) => String(s.id) === scuola)?.indirizzi ?? []
  const manca = (v: Key | null) => (inviato && !v ? 'Scegli una voce.' : null)

  async function salva() {
    setInviato(true)
    setErrore(null)
    if (!scuola || !anno || (indirizzi.length && !indirizzo)) return
    setInCorso(true)
    try {
      const r = await fetch(`/api/profili-studio${profilo ? `/${profilo.id}` : ''}`, {
        method: profilo ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scuola: Number(scuola),
          indirizzo: indirizzi.length ? indirizzo : null,
          immatricolazione: anno,
        }),
      })
      if (!r.ok) {
        const corpo = (await r.json().catch(() => ({}))) as ErroriPayload
        throw new Error(corpo.errors?.[0]?.message ?? corpo.message ?? 'Salvataggio non riuscito.')
      }
      router.refresh()
      onAnnulla?.()
    } catch (e) {
      setErrore((e as Error).message)
    } finally {
      setInCorso(false)
    }
  }

  return (
    <Form
      className={styles.modulo}
      validationBehavior="aria"
      aria-label="Il tuo percorso di studi"
      onSubmit={(e) => {
        e.preventDefault()
        void salva()
      }}
    >
      <p className={styles.livello}>
        Livello: <strong>{livello}</strong> (dal tuo account)
      </p>
      <div className={styles.campi}>
        <Scelta
          label="Scuola"
          valore={scuola}
          onChange={(k) => {
            setScuola(k)
            setIndirizzo(null)
          }}
          voci={scuole.map((s) => ({ id: String(s.id), nome: s.nome }))}
          errore={manca(scuola)}
        />
        {indirizzi.length ? (
          <Scelta
            label="Indirizzo"
            valore={indirizzo}
            onChange={setIndirizzo}
            voci={indirizzi.map((i) => ({ id: i, nome: i }))}
            errore={manca(indirizzo)}
          />
        ) : null}
        <Scelta
          label="Anno di immatricolazione"
          descrizione="L’anno accademico in cui ti sei iscritto al primo anno."
          valore={anno}
          onChange={setAnno}
          voci={anni.map((a) => ({ id: a, nome: a }))}
          errore={manca(anno)}
        />
      </div>
      <div className={styles.azioni}>
        <Button type="submit" isPending={inCorso}>
          {inCorso ? 'Salvataggio…' : 'Salva il percorso'}
        </Button>
        {onAnnulla ? (
          <Button variant="secondary" onPress={onAnnulla}>
            Annulla
          </Button>
        ) : null}
      </div>
      {errore ? (
        <Alert tone="error" title="Non è stato possibile salvare" live>
          <p>{errore}</p>
        </Alert>
      ) : null}
    </Form>
  )
}
