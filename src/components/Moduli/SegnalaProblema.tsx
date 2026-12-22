'use client'

import { Paperclip, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  FieldError,
  FileTrigger,
  Form,
  Input,
  Label,
  Radio,
  RadioGroup,
  Text,
  TextArea,
  TextField,
} from 'react-aria-components'

import {
  INFORMATIVA_MODULI,
  MAX,
  SCREENSHOT,
  TIPI_SEGNALAZIONE,
  type TipoSegnalazione,
} from '@/lib/moduli'

import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

import { CAMPO_TRAPPOLA, erroriSegnalazione, invia, vaiAlPrimoErrore } from './invio'
import styles from './Moduli.module.css'

export type SegnalaProblemaProps = {
  /** Pagina da cui si arriva (?da=), già compilata. */
  pagina?: string
  tipo?: TipoSegnalazione
  /** Email di chi ha fatto l'accesso, già compilata. */
  email?: string
  api?: string
}

/**
 * “Segnala un problema”: tipo, descrizione, pagina, screenshot ed email facoltativi. Arriva
 * agli admin (elenco Segnalazioni nel pannello e un'email).
 */
export function SegnalaProblema({
  pagina: paginaIniziale = '',
  tipo: tipoIniziale,
  email: emailIniziale = '',
  api = '/api/segnalazioni/invia',
}: SegnalaProblemaProps) {
  const id = useId()
  const [tipo, setTipo] = useState<string>(tipoIniziale ?? '')
  const [descrizione, setDescrizione] = useState('')
  const [pagina, setPagina] = useState(paginaIniziale)
  const [email, setEmail] = useState(emailIniziale)
  const [file, setFile] = useState<File | null>(null)
  const [erroreFile, setErroreFile] = useState<string | null>(null)
  const [errori, setErrori] = useState<Record<string, string>>({})
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [fatto, setFatto] = useState(false)
  const aperto = useRef(0)
  const trappola = useRef<HTMLInputElement>(null)
  const conferma = useRef<HTMLDivElement>(null)

  useEffect(() => {
    aperto.current = Date.now()
  }, [])
  useEffect(() => {
    if (fatto) conferma.current?.focus()
  }, [fatto])

  // L'errore sparisce appena si corregge il campo (vedi ModuloContatti)
  const togliErrore = (k: string) =>
    setErrori((e) => {
      if (!(k in e)) return e
      const { [k]: _tolto, ...resto } = e
      return resto
    })
  const conPulizia = (k: string, set: (v: string) => void) => (v: string) => {
    set(v)
    togliErrore(k)
  }

  function scegliFile(files: FileList | null) {
    const f = files?.[0] ?? null
    setErroreFile(null)
    if (!f) return
    if (!(SCREENSHOT.tipi as readonly string[]).includes(f.type)) {
      setErroreFile('Scegli un’immagine PNG, JPEG o WebP.')
      return
    }
    if (f.size > SCREENSHOT.maxMb * 1024 * 1024) {
      setErroreFile(`L’immagine pesa troppo: il massimo è ${SCREENSHOT.maxMb} MB.`)
      return
    }
    setFile(f)
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trovati = erroriSegnalazione({ tipo, descrizione, email })
    setErrori(trovati)
    if (Object.keys(trovati).length) {
      vaiAlPrimoErrore(e.currentTarget)
      return
    }
    setInCorso(true)
    setErrore(null)
    const campi: Record<string, string> = {
      tipo,
      descrizione,
      pagina,
      email,
      apertoIl: String(aperto.current),
      [CAMPO_TRAPPOLA]: trappola.current?.value ?? '',
    }
    try {
      if (file) {
        const fd = new FormData()
        // Payload legge i campi da _payload e il file da “file”
        fd.append('_payload', JSON.stringify(campi))
        fd.append('file', file)
        await invia(api, fd)
      } else {
        await invia(api, campi)
      }
      setFatto(true)
    } catch (err) {
      setErrore((err as Error).message)
    } finally {
      setInCorso(false)
    }
  }

  if (fatto) {
    return (
      <div className={styles.modulo}>
        <div ref={conferma} tabIndex={-1} className={styles.fatto}>
          <Alert tone="success" title="Segnalazione inviata" live>
            <p>
              Grazie: la guardiamo al più presto.
              {email ? ` Se serve, ti scriviamo a ${email}.` : ''}
            </p>
          </Alert>
          {paginaIniziale ? (
            <a href={paginaIniziale} className="btn btn-secondario">
              Torna alla pagina
            </a>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.modulo}>
      <Form
        onSubmit={onSubmit}
        className={styles.campi}
        aria-label="Segnala un problema"
        validationBehavior="aria"
        validationErrors={errori}
      >
        <RadioGroup
          className={`${styles.campo} ${styles.largo}`}
          name="tipo"
          value={tipo}
          onChange={conPulizia('tipo', setTipo)}
          isRequired
        >
          <Label className={styles.etichetta}>Che cosa non va?</Label>
          <div className={styles.scelte}>
            {TIPI_SEGNALAZIONE.map((t) => (
              <Radio key={t.value} value={t.value} className={styles.scelta}>
                <span className={styles.pallino} aria-hidden />
                {t.label}
              </Radio>
            ))}
          </div>
          <FieldError className={styles.errore} />
        </RadioGroup>

        <TextField
          className={`${styles.campo} ${styles.largo}`}
          isRequired
          maxLength={MAX.messaggio}
          name="descrizione"
          value={descrizione}
          onChange={conPulizia('descrizione', setDescrizione)}
        >
          <Label className={styles.etichetta}>Descrivi il problema</Label>
          <TextArea className={styles.controllo} rows={5} />
          <Text slot="description" className={styles.descrizione}>
            Cosa hai visto e, se c’è, cosa ti aspettavi. Non scrivere password o dati personali.
          </Text>
          <FieldError className={styles.errore} />
        </TextField>

        <TextField
          className={`${styles.campo} ${styles.largo}`}
          maxLength={MAX.pagina}
          name="pagina"
          value={pagina}
          onChange={setPagina}
        >
          <Label className={styles.etichetta}>
            Pagina <span className={styles.facoltativo}>(facoltativo)</span>
          </Label>
          <Input className={styles.controllo} placeholder="/avvisi" />
          <Text slot="description" className={styles.descrizione}>
            L’indirizzo della pagina dopo il nome del sito.
          </Text>
        </TextField>

        <div className={`${styles.campo} ${styles.largo}`}>
          <span id={`${id}-file`} className={styles.etichetta}>
            Screenshot <span className={styles.facoltativo}>(facoltativo)</span>
          </span>
          <div className={styles.file}>
            <FileTrigger acceptedFileTypes={[...SCREENSHOT.tipi]} onSelect={scegliFile}>
              <Button variant="secondary" aria-describedby={`${id}-file ${id}-file-nota`}>
                <Paperclip size={18} strokeWidth={1.5} aria-hidden />
                {file ? 'Cambia immagine' : 'Allega un’immagine'}
              </Button>
            </FileTrigger>
            {file ? (
              <>
                <p className={styles.nomeFile}>{file.name}</p>
                <Button
                  variant="ghost"
                  onPress={() => setFile(null)}
                  aria-label={`Togli l’immagine ${file.name}`}
                >
                  <X size={18} strokeWidth={1.5} aria-hidden />
                  Togli
                </Button>
              </>
            ) : null}
          </div>
          <span id={`${id}-file-nota`} className={styles.descrizione}>
            PNG, JPEG o WebP, massimo {SCREENSHOT.maxMb} MB.
          </span>
          {erroreFile && (
            <span className={styles.errore} role="alert">
              {erroreFile}
            </span>
          )}
        </div>

        <TextField
          className={styles.campo}
          inputMode="email"
          maxLength={MAX.email}
          autoComplete="email"
          name="email"
          value={email}
          onChange={conPulizia('email', setEmail)}
        >
          <Label className={styles.etichetta}>
            Email <span className={styles.facoltativo}>(facoltativo)</span>
          </Label>
          <Input className={styles.controllo} />
          <Text slot="description" className={styles.descrizione}>
            Solo se vuoi una risposta.
          </Text>
          <FieldError className={styles.errore} />
        </TextField>

        <div className={styles.trappola} aria-hidden="true">
          <label htmlFor={`${id}-trappola`}>Non compilare questo campo</label>
          <input
            ref={trappola}
            id={`${id}-trappola`}
            name={CAMPO_TRAPPOLA}
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className={`${styles.piede} ${styles.largo}`}>
          {errore && (
            <Alert tone="error" title="Segnalazione non inviata" live>
              <p>{errore}</p>
            </Alert>
          )}
          <Button type="submit" isDisabled={inCorso}>
            {inCorso ? 'Invio in corso…' : 'Invia la segnalazione'}
          </Button>
          <p className={styles.informativa}>
            Usiamo i tuoi dati solo per risolvere il problema e, se lasci l’email, per risponderti.{' '}
            <a href={INFORMATIVA_MODULI}>Informativa privacy</a>
          </p>
        </div>
      </Form>
    </div>
  )
}
