'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Button as AriaButton,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Text,
  TextArea,
  TextField,
} from 'react-aria-components'

import { INFORMATIVA_MODULI, MAX } from '@/lib/moduli'

import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

import { CAMPO_TRAPPOLA, erroriContatti, invia, vaiAlPrimoErrore } from './invio'
import styles from './Moduli.module.css'

export type UfficioModulo = { id: string; nome: string }

export type ModuloContattiProps = {
  uffici: UfficioModulo[]
  titolo?: string
  /** Nome ed email di chi ha fatto l'accesso, già compilati. */
  utente?: { nome?: string; email?: string }
  /** Indirizzo dell'API (cambia solo in Storybook e nei test). */
  api?: string
}

/**
 * Modulo “Richiedi informazioni” della pagina Contatti: l'ufficio scelto riceve il messaggio via
 * email e risponde direttamente a chi ha scritto. Niente si salva sul sito.
 */
export function ModuloContatti({
  uffici,
  titolo = 'Richiedi informazioni',
  utente,
  api = '/api/globals/moduli-contatto/invia',
}: ModuloContattiProps) {
  const id = useId()
  const [ufficio, setUfficio] = useState('')
  const [dati, setDati] = useState({
    nome: utente?.nome ?? '',
    email: utente?.email ?? '',
    oggetto: '',
    messaggio: '',
  })
  const [errori, setErrori] = useState<Record<string, string>>({})
  const [inCorso, setInCorso] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [inviatoA, setInviatoA] = useState<string | null>(null)
  const aperto = useRef(0)
  const trappola = useRef<HTMLInputElement>(null)
  const conferma = useRef<HTMLDivElement>(null)

  useEffect(() => {
    aperto.current = Date.now()
  }, [])
  useEffect(() => {
    if (inviatoA) conferma.current?.focus()
  }, [inviatoA])

  // L'errore di un campo sparisce appena lo si corregge, non all'uscita dal campo: altrimenti il
  // pulsante si sposta sotto il puntatore e il primo clic su “Invia” va a vuoto
  const togliErrore = (k: string) =>
    setErrori((e) => {
      if (!(k in e)) return e
      const { [k]: _tolto, ...resto } = e
      return resto
    })

  const campo = (k: keyof typeof dati) => ({
    value: dati[k],
    onChange: (v: string) => {
      setDati((d) => ({ ...d, [k]: v }))
      togliErrore(k)
    },
  })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trovati = erroriContatti({ ...dati, ufficio })
    setErrori(trovati)
    if (Object.keys(trovati).length) {
      vaiAlPrimoErrore(e.currentTarget)
      return
    }
    setInCorso(true)
    setErrore(null)
    try {
      const r = await invia(api, {
        ...dati,
        ufficio,
        apertoIl: aperto.current,
        [CAMPO_TRAPPOLA]: trappola.current?.value ?? '',
      })
      setInviatoA(
        typeof r.ufficio === 'string'
          ? r.ufficio
          : (uffici.find((u) => u.id === ufficio)?.nome ?? 'l’ufficio'),
      )
    } catch (err) {
      setErrore((err as Error).message)
    } finally {
      setInCorso(false)
    }
  }

  const intestazione = (
    <div className={styles.testa}>
      <h2 id={`${id}-titolo`} className={styles.titolo}>
        {titolo}
      </h2>
      {!inviatoA && (
        <p className={styles.intro}>
          Scegli l’ufficio: il messaggio arriva direttamente alla sua casella e ti rispondono
          all’email che indichi. Per l’accesso al sito e le iscrizioni guarda prima{' '}
          <Link href="/assistenza">Assistenza</Link>.
        </p>
      )}
    </div>
  )

  if (inviatoA) {
    return (
      <section
        className={styles.modulo}
        aria-labelledby={`${id}-titolo`}
        id="richiedi-informazioni"
      >
        {intestazione}
        <div ref={conferma} tabIndex={-1} className={styles.fatto}>
          <Alert tone="success" title="Messaggio inviato" live>
            <p>
              L’abbiamo mandato a {inviatoA}. Ti risponderanno all’indirizzo {dati.email}, di solito
              entro qualche giorno lavorativo.
            </p>
          </Alert>
          <Button
            variant="secondary"
            onPress={() => {
              setDati((d) => ({ ...d, oggetto: '', messaggio: '' }))
              setInviatoA(null)
              aperto.current = Date.now()
            }}
          >
            Scrivi un altro messaggio
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.modulo} aria-labelledby={`${id}-titolo`} id="richiedi-informazioni">
      {intestazione}
      <Form
        onSubmit={onSubmit}
        className={styles.campi}
        aria-labelledby={`${id}-titolo`}
        validationBehavior="aria"
        validationErrors={errori}
      >
        <Select
          className={`${styles.campo} ${styles.largo}`}
          isRequired
          name="ufficio"
          placeholder="Scegli a chi scrivere"
          selectedKey={ufficio || null}
          onSelectionChange={(k) => {
            setUfficio(k ? String(k) : '')
            togliErrore('ufficio')
          }}
        >
          <Label className={styles.etichetta}>Ufficio</Label>
          <AriaButton className={`${styles.controllo} ${styles.tendina}`}>
            <SelectValue className={styles.valore} />
            <ChevronDown size={20} strokeWidth={1.75} aria-hidden />
          </AriaButton>
          <FieldError className={styles.errore} />
          <Popover className={styles.popover} offset={4}>
            <ListBox className={styles.lista}>
              {uffici.map((u) => (
                <ListBoxItem key={u.id} id={u.id} className={styles.voce} textValue={u.nome}>
                  {u.nome}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>

        <TextField
          className={styles.campo}
          isRequired
          maxLength={MAX.nome}
          autoComplete="name"
          name="nome"
          {...campo('nome')}
        >
          <Label className={styles.etichetta}>Nome e cognome</Label>
          <Input className={styles.controllo} />
          <FieldError className={styles.errore} />
        </TextField>

        <TextField
          className={styles.campo}
          isRequired
          inputMode="email"
          maxLength={MAX.email}
          autoComplete="email"
          name="email"
          {...campo('email')}
        >
          <Label className={styles.etichetta}>Email</Label>
          <Input className={styles.controllo} />
          <Text slot="description" className={styles.descrizione}>
            Qui arriva la risposta.
          </Text>
          <FieldError className={styles.errore} />
        </TextField>

        <TextField
          className={`${styles.campo} ${styles.largo}`}
          isRequired
          maxLength={MAX.oggetto}
          name="oggetto"
          {...campo('oggetto')}
        >
          <Label className={styles.etichetta}>Oggetto</Label>
          <Input className={styles.controllo} />
          <FieldError className={styles.errore} />
        </TextField>

        <TextField
          className={`${styles.campo} ${styles.largo}`}
          isRequired
          maxLength={MAX.messaggio}
          name="messaggio"
          {...campo('messaggio')}
        >
          <Label className={styles.etichetta}>Messaggio</Label>
          <TextArea className={styles.controllo} rows={6} />
          <Text slot="description" className={styles.descrizione}>
            Se scrivi alla segreteria, indica la matricola e il corso.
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
            <Alert tone="error" title="Messaggio non inviato" live>
              <p>{errore}</p>
            </Alert>
          )}
          <Button type="submit" isDisabled={inCorso}>
            {inCorso ? 'Invio in corso…' : 'Invia il messaggio'}
          </Button>
          <p className={styles.informativa}>
            Usiamo i tuoi dati solo per rispondere.{' '}
            <a href={INFORMATIVA_MODULI}>Informativa privacy</a>
          </p>
        </div>
      </Form>
    </section>
  )
}
