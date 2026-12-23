'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import {
  Checkbox,
  ComboBox,
  Dialog,
  FieldError,
  FileTrigger,
  Form,
  Heading,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Modal,
  ModalOverlay,
  Popover,
  ProgressBar,
  Select,
  SelectValue,
  Text,
  TextField,
  Button as AriaButton,
  type Key,
} from 'react-aria-components'

import {
  type CampiConsegna,
  controllaConsegna,
  type ErroriConsegna,
  MAX_PDF,
  mb,
} from '@/lib/consegna-tesi'
import { inFrase } from '@/utilities/maiuscole'

import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

import styles from './ConsegnaTesi.module.css'

export type ConsegnaTesiProps = {
  /** «Laurea» o «Laurea magistrale», dall'email. */
  livello: string
  /** Scuola dal profilo di studio; se manca lo studente la sceglie da `scuole`. */
  scuola?: string | null
  scuole?: { id: number; nome: string }[]
  /** Nomi dei docenti, per suggerire relatore e correlatore. */
  docenti: string[]
  /** Un supervisore ha consentito di caricare di nuovo la tesi. */
  ricarica?: boolean
  /** Indirizzo dell'API (cambia solo in Storybook e nei test). */
  api?: string
}

type Fase = 'modulo' | 'invio' | 'fatto'

const CAMPI_VUOTI = { titolo: '', sottotitolo: '', relatore: '', correlatore: '' }

/**
 * “Consegna la tesi” (La mia area): lo studente compila pochi dati e carica il PDF, una volta
 * sola. Prima dell'invio un controllo automatico (PDF, peso, maiuscole) e una finestra di
 * riepilogo da confermare; poi la tesi passa ai supervisori per la verifica.
 */
export function ConsegnaTesi({
  livello,
  scuola,
  scuole = [],
  docenti,
  ricarica = false,
  api = '/api/consegna-tesi',
}: ConsegnaTesiProps) {
  const router = useRouter()
  const [campi, setCampi] = useState(CAMPI_VUOTI)
  const [scuolaScelta, setScuolaScelta] = useState<Key | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [errori, setErrori] = useState<ErroriConsegna>({})
  const [ricontrolla, setRicontrolla] = useState(false)
  const [ricontrollato, setRicontrollato] = useState(false)
  const [fase, setFase] = useState<Fase>('modulo')
  const [avanzamento, setAvanzamento] = useState(0)
  const [errore, setErrore] = useState<string | null>(null)
  const fatto = useRef<HTMLDivElement>(null)

  const serveScuola = !scuola
  const nomeScuola = scuola ?? scuole.find((s) => String(s.id) === scuolaScelta)?.nome ?? ''
  const dati: CampiConsegna = {
    ...campi,
    scuola: serveScuola && scuolaScelta ? Number(scuolaScelta) : null,
  }

  const cambia = (k: keyof typeof CAMPI_VUOTI) => (v: string) => {
    setCampi((c) => ({ ...c, [k]: v }))
    setErrori((e) => ({ ...e, [k]: undefined }))
  }

  function controlla() {
    setErrore(null)
    const e = controllaConsegna(
      dati,
      file ? { nome: file.name, dimensione: file.size, tipo: file.type } : null,
      { serveScuola },
    )
    setErrori(e)
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() =>
        // La tendina e il PDF sono pulsanti, che non hanno aria-invalid
        document
          .querySelector<HTMLElement>(
            `.${styles.modulo} :is([aria-invalid="true"], [data-invalid] > button, [data-errore])`,
          )
          ?.focus(),
      )
      return
    }
    setRicontrollato(false)
    setRicontrolla(true)
  }

  async function invia() {
    if (!file) return
    setRicontrolla(false)
    setFase('invio')
    setAvanzamento(0)
    setErrore(null)
    try {
      const avvio = await fetch(`${api}/avvia`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campi: dati, file: { nome: file.name, dimensione: file.size } }),
      })
      const corpo = (await avvio.json().catch(() => ({}))) as {
        codice?: string
        blocco?: number
        message?: string
      }
      if (!avvio.ok || !corpo.codice || !corpo.blocco)
        throw new Error(corpo.message ?? 'Caricamento non riuscito.')
      for (let inizio = 0; inizio < file.size; inizio += corpo.blocco) {
        const r = await fetch(
          `${api}/blocco?codice=${encodeURIComponent(corpo.codice)}&inizio=${inizio}`,
          {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: file.slice(inizio, inizio + corpo.blocco),
          },
        )
        const esito = (await r.json().catch(() => ({}))) as { message?: string }
        if (!r.ok) throw new Error(esito.message ?? 'Caricamento non riuscito.')
        setAvanzamento(Math.min(file.size, inizio + corpo.blocco))
      }
      setFase('fatto')
      requestAnimationFrame(() => fatto.current?.focus())
      router.refresh()
    } catch (e) {
      setErrore((e as Error).message)
      setFase('modulo')
    }
  }

  if (fase === 'fatto')
    return (
      <div ref={fatto} tabIndex={-1} className={styles.fatto}>
        <Alert tone="success" title="Tesi consegnata" live>
          <p>
            La tesi è arrivata in Accademia. Ora i supervisori controllano dati e PDF: non devi fare
            altro.
          </p>
        </Alert>
      </div>
    )

  const inCorso = fase === 'invio'
  const correggibile = (k: 'titolo' | 'sottotitolo') =>
    errori[k]?.includes('maiuscolo') ? (
      <AriaButton
        className={styles.correggi}
        onPress={() => cambia(k)(inFrase(campi[k], { forza: true }))}
      >
        Correggi le maiuscole
      </AriaButton>
    ) : null

  return (
    <>
      <Form
        className={styles.modulo}
        validationBehavior="aria"
        validationErrors={Object.fromEntries(Object.entries(errori).filter(([, v]) => Boolean(v)))}
        aria-label="Consegna la tesi"
        onSubmit={(e) => {
          e.preventDefault()
          controlla()
        }}
      >
        {ricarica ? (
          <Alert tone="info" title="Puoi caricare di nuovo la tesi">
            <p>Il nuovo PDF sostituirà quello consegnato prima.</p>
          </Alert>
        ) : null}
        <p className={styles.dati}>
          {nomeScuola ? (
            <>
              Scuola: <strong>{nomeScuola}</strong> ·{' '}
            </>
          ) : null}
          Livello: <strong>{livello}</strong>
        </p>

        <div className={styles.campi}>
          {serveScuola ? (
            <Select
              name="scuola"
              className={`${styles.campo} ${styles.largo}`}
              selectedKey={scuolaScelta}
              onSelectionChange={(k) => {
                setScuolaScelta(k)
                setErrori((e) => ({ ...e, scuola: undefined }))
              }}
              isRequired
              isDisabled={inCorso}
              placeholder="Scegli…"
            >
              <Label className={styles.etichetta}>Scuola</Label>
              <AriaButton className={`${styles.controllo} ${styles.tendina}`}>
                <SelectValue />
                <span aria-hidden="true" className={styles.freccia} />
              </AriaButton>
              <FieldError className={styles.errore} />
              <Popover className={styles.popover}>
                <ListBox className={styles.lista} items={scuole}>
                  {(s) => (
                    <ListBoxItem id={String(s.id)} className={styles.voce} textValue={s.nome}>
                      {s.nome}
                    </ListBoxItem>
                  )}
                </ListBox>
              </Popover>
            </Select>
          ) : null}

          <TextField
            name="titolo"
            className={`${styles.campo} ${styles.largo}`}
            value={campi.titolo}
            onChange={cambia('titolo')}
            isRequired
            isDisabled={inCorso}
            maxLength={300}
          >
            <Label className={styles.etichetta}>Titolo della tesi</Label>
            <Input className={styles.controllo} />
            <Text slot="description" className={styles.descrizione}>
              Come sul frontespizio, ma con la maiuscola solo all’inizio e nei nomi propri.
            </Text>
            <FieldError className={styles.errore} />
            {correggibile('titolo')}
          </TextField>

          <TextField
            name="sottotitolo"
            className={`${styles.campo} ${styles.largo}`}
            value={campi.sottotitolo}
            onChange={cambia('sottotitolo')}
            isDisabled={inCorso}
            maxLength={300}
          >
            <Label className={styles.etichetta}>
              Sottotitolo <span className={styles.facoltativo}>(facoltativo)</span>
            </Label>
            <Input className={styles.controllo} />
            <FieldError className={styles.errore} />
            {correggibile('sottotitolo')}
          </TextField>

          <SceltaDocente
            name="relatore"
            label="Relatore"
            valore={campi.relatore}
            onChange={cambia('relatore')}
            docenti={docenti}
            isRequired
            isDisabled={inCorso}
          />
          <SceltaDocente
            name="correlatore"
            label="Correlatore"
            facoltativo
            valore={campi.correlatore}
            onChange={cambia('correlatore')}
            docenti={docenti}
            isDisabled={inCorso}
          />

          <div className={`${styles.campo} ${styles.largo}`}>
            <span id="consegna-file" className={styles.etichetta}>
              PDF della tesi
            </span>
            <div className={styles.file}>
              <FileTrigger
                acceptedFileTypes={['application/pdf']}
                onSelect={(l) => {
                  setFile(l?.[0] ?? null)
                  setErrori((e) => ({ ...e, file: undefined }))
                }}
              >
                <Button
                  variant="secondary"
                  isDisabled={inCorso}
                  data-errore={errori.file ? '' : undefined}
                  aria-describedby={`consegna-file consegna-file-nota${errori.file ? ' consegna-file-errore' : ''}`}
                >
                  {file ? 'Cambia PDF' : 'Scegli il PDF'}
                </Button>
              </FileTrigger>
              {file ? (
                <p className={styles.nomeFile}>
                  {file.name} ({mb(file.size)})
                </p>
              ) : null}
            </div>
            <p id="consegna-file-nota" className={styles.descrizione}>
              Un solo file PDF, al massimo {mb(MAX_PDF)}.
            </p>
            {errori.file ? (
              <p id="consegna-file-errore" className={styles.errore} role="alert">
                {errori.file}
              </p>
            ) : null}
          </div>
        </div>

        {inCorso && file ? (
          <ProgressBar
            className={styles.avanzamento}
            value={avanzamento}
            maxValue={file.size}
            aria-label="Caricamento della tesi"
          >
            {({ percentage, valueText }) => (
              <>
                <div className={styles.barra}>
                  <div className={styles.riempimento} style={{ width: `${percentage}%` }} />
                </div>
                <span className={styles.descrizione}>Caricamento… {valueText}</span>
              </>
            )}
          </ProgressBar>
        ) : null}

        {errore ? (
          <Alert tone="error" title="La tesi non è stata consegnata" live>
            <p>{errore}</p>
          </Alert>
        ) : null}

        <div className={styles.azioni}>
          <Button type="submit" isPending={inCorso}>
            {inCorso ? 'Caricamento…' : 'Controlla e consegna'}
          </Button>
        </div>
      </Form>

      <ModalOverlay
        isOpen={ricontrolla}
        onOpenChange={setRicontrolla}
        isDismissable
        className={styles.velo}
      >
        <Modal className={styles.finestra}>
          <Dialog className={styles.dialogo}>
            {({ close }) => (
              <>
                <Heading slot="title" className={styles.titoloDialogo}>
                  Ricontrolla prima di consegnare
                </Heading>
                <p>Dopo l’invio non potrai più modificare i dati né cambiare il PDF.</p>
                <dl className={styles.riepilogo}>
                  <div>
                    <dt>Titolo</dt>
                    <dd>{campi.titolo.trim()}</dd>
                  </div>
                  {campi.sottotitolo.trim() ? (
                    <div>
                      <dt>Sottotitolo</dt>
                      <dd>{campi.sottotitolo.trim()}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Relatore</dt>
                    <dd>{campi.relatore.trim()}</dd>
                  </div>
                  {campi.correlatore.trim() ? (
                    <div>
                      <dt>Correlatore</dt>
                      <dd>{campi.correlatore.trim()}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Scuola e livello</dt>
                    <dd>
                      {nomeScuola} · {livello}
                    </dd>
                  </div>
                  <div>
                    <dt>PDF</dt>
                    <dd>
                      {file?.name} ({file ? mb(file.size) : ''})
                    </dd>
                  </div>
                </dl>
                <Checkbox
                  className={styles.spunta}
                  isSelected={ricontrollato}
                  onChange={setRicontrollato}
                >
                  <span aria-hidden="true" className={styles.casella} />
                  Ho ricontrollato titolo, relatore e PDF: è la versione definitiva.
                </Checkbox>
                <div className={styles.azioni}>
                  <Button onPress={() => void invia()} isDisabled={!ricontrollato}>
                    Consegna la tesi
                  </Button>
                  <Button variant="secondary" onPress={close}>
                    Torna a correggere
                  </Button>
                </div>
              </>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </>
  )
}

function SceltaDocente({
  name,
  label,
  valore,
  onChange,
  docenti,
  facoltativo,
  isRequired,
  isDisabled,
}: {
  name: string
  label: string
  valore: string
  onChange: (v: string) => void
  docenti: string[]
  facoltativo?: boolean
  isRequired?: boolean
  isDisabled?: boolean
}) {
  const voci = docenti.map((d) => ({ id: d, nome: d }))
  return (
    <ComboBox
      name={name}
      className={styles.campo}
      inputValue={valore}
      onInputChange={onChange}
      allowsCustomValue
      menuTrigger="input"
      isRequired={isRequired}
      isDisabled={isDisabled}
      defaultItems={voci}
    >
      <Label className={styles.etichetta}>
        {label} {facoltativo ? <span className={styles.facoltativo}>(facoltativo)</span> : null}
      </Label>
      <Input className={styles.controllo} />
      <Text slot="description" className={styles.descrizione}>
        Scrivi il cognome e scegli dall’elenco, o scrivi il nome intero.
      </Text>
      <FieldError className={styles.errore} />
      <Popover className={styles.popover}>
        <ListBox className={styles.lista}>
          {(v: { id: string; nome: string }) => (
            <ListBoxItem id={v.id} className={styles.voce} textValue={v.nome}>
              {v.nome}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  )
}
