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
      <AriaButton className={styles.tendina}>
        <SelectValue className={styles.valore} />
        <span aria-hidden="true" className={styles.freccia} />
      </AriaButton>
      {/* Sotto la tendina, così le tendine affiancate restano allineate */}
      {descrizione ? (
        <Text slot="description" className={styles.descrizione}>
          {descrizione}
        </Text>
      ) : null}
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
 * La scelta è definitiva: prima di salvare lo studente rivede un riepilogo e conferma;
 * dopo la può correggere solo la segreteria dal pannello.
 */
export function ProfiloStudio({ livello, scuole, anni }: ProfiloStudioProps) {
  const router = useRouter()
  const [scuola, setScuola] = useState<Key | null>(null)
  const [indirizzo, setIndirizzo] = useState<Key | null>(null)
  const [anno, setAnno] = useState<Key | null>(null)
  const [inviato, setInviato] = useState(false)
  const [conferma, setConferma] = useState(false)
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)

  const scelta = scuole.find((s) => String(s.id) === scuola)
  const indirizzi = scelta?.indirizzi ?? []
  const manca = (v: Key | null) => (inviato && !v ? 'Scegli una voce.' : null)

  function rivedi() {
    setInviato(true)
    setErrore(null)
    if (!scuola || !anno || (indirizzi.length && !indirizzo)) return
    setConferma(true)
  }

  async function salva() {
    setInCorso(true)
    setErrore(null)
    try {
      const r = await fetch('/api/profili-studio', {
        method: 'POST',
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
    } catch (e) {
      setErrore((e as Error).message)
    } finally {
      setInCorso(false)
    }
  }

  const avviso = errore ? (
    <Alert tone="error" title="Non è stato possibile salvare" live>
      <p>{errore}</p>
    </Alert>
  ) : null

  if (conferma)
    return (
      <section className={styles.modulo} aria-labelledby="conferma-percorso">
        <h3 id="conferma-percorso" className={styles.titoloConferma}>
          Controlla il tuo percorso
        </h3>
        <dl className={`${styles.dati} ${styles.riepilogo}`}>
          <div>
            <dt>Scuola</dt>
            <dd>
              {scelta?.nome}
              {indirizzi.length && indirizzo ? ` – ${String(indirizzo)}` : ''}
            </dd>
          </div>
          <div>
            <dt>Livello</dt>
            <dd>{livello}</dd>
          </div>
          <div>
            <dt>Immatricolazione</dt>
            <dd>{String(anno)}</dd>
          </div>
        </dl>
        <Alert tone="warning" title="La scelta è definitiva">
          <p>
            Dopo la conferma non potrai più cambiarla da qui: per correggerla dovrai scrivere alla
            segreteria didattica.
          </p>
        </Alert>
        <div className={styles.azioni}>
          <Button onPress={() => void salva()} isPending={inCorso}>
            {inCorso ? 'Salvataggio…' : 'Conferma il percorso'}
          </Button>
          <Button variant="secondary" onPress={() => setConferma(false)} isDisabled={inCorso}>
            Torna indietro
          </Button>
        </div>
        {avviso}
      </section>
    )

  return (
    <Form
      className={styles.modulo}
      validationBehavior="aria"
      aria-label="Il tuo percorso di studi"
      onSubmit={(e) => {
        e.preventDefault()
        rivedi()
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
        <Button type="submit">Continua</Button>
      </div>
    </Form>
  )
}
