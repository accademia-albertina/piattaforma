'use client'

import { ArrowRight, Search, X } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import {
  Autocomplete,
  Button,
  Dialog,
  DialogTrigger,
  Header,
  Input,
  Label,
  Menu,
  MenuItem,
  MenuSection,
  Modal,
  ModalOverlay,
  RouterProvider,
  SearchField,
  useAsyncList,
} from 'react-aria-components'

import { LUNGHEZZA_MINIMA, normalizzaRicerca, type Risultato } from '@/lib/ricerca-testo'

import styles from './RicercaRapida.module.css'
import { PERCORSI } from '@/lib/percorsi'

export type Suggerimento = Risultato & { etichettaTipo: string }

export type RicercaRapidaProps = {
  /** Classi del pulsante e dell'etichetta, per allinearlo alle altre icone dell'header. */
  classePulsante?: string
  classeEtichetta?: string
  /** Sorgente dei suggerimenti (storie e test); predefinita: /cerca/suggerimenti. */
  carica?: (q: string, signal: AbortSignal) => Promise<Suggerimento[]>
  /** Apre subito il pannello (storie e test). */
  apertoAllInizio?: boolean
}

/** Scorciatoie mostrate prima di scrivere: le pagine che si cercano più spesso. */
export const SCORCIATOIE: { label: string; href: string }[] = [
  { label: 'Corsi', href: PERCORSI.corsi },
  { label: 'Docenti', href: PERCORSI.docenti },
  { label: 'Orari e calendari', href: PERCORSI.calendari },
  { label: 'Tasse', href: '/studente/tasse' },
  { label: 'Ammissioni', href: '/didattica/ammissioni' },
  { label: 'Segreteria didattica', href: '/studente/segreteria-didattica' },
  { label: 'Domande frequenti', href: PERCORSI.domande },
]

const ATTESA_MS = 200

async function caricaDalServer(q: string, signal: AbortSignal): Promise<Suggerimento[]> {
  const res = await fetch(`/cerca/suggerimenti?${new URLSearchParams({ q })}`, {
    signal,
    credentials: 'include',
  })
  if (!res.ok) return []
  const dati = (await res.json()) as { risultati?: Suggerimento[] }
  return dati.risultati ?? []
}

const hrefRisultati = (q: string) => `/cerca?${new URLSearchParams({ q: q.trim() })}`

/**
 * Ricerca dell'header: il pulsante “Cerca” apre un pannello con il campo e i suggerimenti
 * mentre si scrive (pagine, corsi, docenti, avvisi…). Frecce per scorrere i suggerimenti,
 * Invio per aprirne uno o, senza suggerimento scelto, per vedere tutti i risultati.
 */
export function RicercaRapida({
  classePulsante,
  classeEtichetta,
  carica = caricaDalServer,
  apertoAllInizio = false,
}: RicercaRapidaProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [aperto, setAperto] = useState(apertoAllInizio)

  // Il pannello si chiude quando si cambia pagina.
  const [ultimoPath, setUltimoPath] = useState(pathname)
  if (ultimoPath !== pathname) {
    setUltimoPath(pathname)
    setAperto(false)
  }

  const elenco = useAsyncList<Suggerimento>({
    async load({ signal, filterText }) {
      const q = normalizzaRicerca(filterText)
      if (q.length < LUNGHEZZA_MINIMA) return { items: [] }
      // Si aspetta che si smetta di scrivere: una richiesta ogni tasto sarebbe inutile.
      await new Promise((ok) => setTimeout(ok, ATTESA_MS))
      if (signal.aborted) return { items: [] }
      try {
        return { items: await carica(q, signal) }
      } catch {
        return { items: [] }
      }
    },
  })

  const q = elenco.filterText
  const valida = normalizzaRicerca(q).length >= LUNGHEZZA_MINIMA
  const caricando = elenco.loadingState === 'loading' || elenco.loadingState === 'filtering'

  const vaiA = useCallback(
    (href: string) => {
      setAperto(false)
      router.push(href)
    },
    [router],
  )

  const stato = !valida
    ? ''
    : caricando
      ? 'Ricerca in corso…'
      : elenco.items.length === 0
        ? 'Nessun suggerimento. Premi Invio per cercare in tutto il sito.'
        : `${elenco.items.length} ${elenco.items.length === 1 ? 'suggerimento' : 'suggerimenti'}`

  return (
    <RouterProvider navigate={vaiA}>
      <DialogTrigger isOpen={aperto} onOpenChange={setAperto}>
        <Button className={classePulsante}>
          <Search size={24} strokeWidth={1.5} aria-hidden />
          <span className={classeEtichetta}>Cerca</span>
        </Button>
        <ModalOverlay isDismissable className={styles.velo}>
          <Modal className={styles.pannello}>
            <Dialog aria-label="Cerca nel sito" className={`container ${styles.dialog}`}>
              <div className={styles.testa}>
                {/* Invio senza aver scelto un suggerimento porta sempre a tutti i risultati */}
                <Autocomplete
                  inputValue={q}
                  onInputChange={elenco.setFilterText}
                  disableAutoFocusFirst
                >
                  <div className={styles.corpo}>
                    {/* Si è appena premuto “Cerca”: il focus va nel campo, come nelle finestre di dialogo */}
                    <SearchField
                      // eslint-disable-next-line jsx-a11y/no-autofocus
                      autoFocus
                      className={styles.campo}
                      onSubmit={(v) => {
                        if (normalizzaRicerca(v).length >= LUNGHEZZA_MINIMA) vaiA(hrefRisultati(v))
                      }}
                    >
                      <Label className={styles.etichetta}>Cerca nel sito</Label>
                      <div className={styles.riga}>
                        <Search className={styles.lente} size={22} strokeWidth={1.5} aria-hidden />
                        <Input
                          className={styles.input}
                          placeholder="Una parola o una domanda intera…"
                          maxLength={100}
                        />
                        <Button className={styles.svuota} aria-label="Svuota il campo">
                          <X size={20} strokeWidth={1.5} aria-hidden />
                        </Button>
                      </div>
                    </SearchField>

                    <p className={styles.stato} role="status">
                      {stato}
                    </p>

                    {valida ? (
                      <Menu
                        aria-label="Suggerimenti"
                        className={styles.menu}
                        items={elenco.items}
                        renderEmptyState={() => null}
                      >
                        {(s) => (
                          <MenuItem
                            id={`${s.tipo}-${s.href}`}
                            href={s.href}
                            textValue={s.titolo}
                            className={styles.voce}
                          >
                            {/* Spazi veri tra le parti: il nome letto è il testo visibile, nello stesso ordine */}
                            <span className={styles.tipo}>{s.etichettaTipo}</span>{' '}
                            <span className={styles.titolo}>{s.titolo}</span>
                            {s.dettaglio ? (
                              <>
                                {' '}
                                <span className={styles.dettaglio}>{s.dettaglio}</span>
                              </>
                            ) : null}
                          </MenuItem>
                        )}
                      </Menu>
                    ) : (
                      <Menu aria-label="Pagine più cercate" className={styles.menu}>
                        <MenuSection>
                          <Header className={styles.sezione}>Pagine più cercate</Header>
                          {SCORCIATOIE.map((s) => (
                            <MenuItem
                              key={s.href}
                              id={s.href}
                              href={s.href}
                              textValue={s.label}
                              className={`${styles.voce} ${styles.scorciatoia}`}
                            >
                              {s.label}
                            </MenuItem>
                          ))}
                        </MenuSection>
                      </Menu>
                    )}
                  </div>
                </Autocomplete>
                <Button slot="close" className={styles.chiudi}>
                  <X size={24} strokeWidth={1.5} aria-hidden />
                  <span>Chiudi</span>
                </Button>
              </div>

              {valida ? (
                <a
                  href={hrefRisultati(q)}
                  className={styles.tutti}
                  onClick={(e) => {
                    e.preventDefault()
                    vaiA(hrefRisultati(q))
                  }}
                >
                  Vedi tutti i risultati per “{q.trim()}”
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                </a>
              ) : null}
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    </RouterProvider>
  )
}
