'use client'

import { ArrowLeft, ArrowUpRight, Maximize2, Minimize2, Minus, Plus } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Label, Radio, RadioGroup } from 'react-aria-components'

import { Button } from '../Button/Button'

import { AMBIENTI, type Ambiente, CON_FOTO, hrefAmbiente, PIANI_TOUR, type Vista } from './ambienti'
import type { Modello, Scena } from './scena'
import styles from './VirtualTour.module.css'

export type VirtualTourProps = {
  /** Indirizzo del tour (deve essere ammesso da frame-src in next.config.ts). */
  src: string
  /** Foto al posto del modello, se il dispositivo non può disegnarlo. */
  immagine: StaticImageData
}

const CARTELLA = '/virtual-tour'
const VISTE: Vista[] = ['complesso', 0, 1, 2, 3, 4]
/** Etichette della vista d'insieme. Con il terzo valore si entra nel tour in quell'ambiente. */
const LUOGHI: [id: string, nome: string, ambiente?: string][] = [
  ['n-6', 'Civico 6, ingresso', 'ingresso'],
  ['l-rotonda', 'Rotonda', 'rotonda'],
  ['l-cortile', 'Cortile', 'cortile'],
  ['l-salone', 'Salone d’onore', 'salone'],
  ['l-terrazza', 'Terrazza', 'terrazza'],
  ['l-pinacoteca', 'Pinacoteca'],
  ['n-8', 'Civico 8'],
  ['n-4', 'Civico 4'],
  ['v-accademia', 'via Accademia Albertina'],
  ['v-principe', 'via Principe Amedeo'],
]
/**
 * Il tour non deve portare fuori dal sito: niente navigazione della pagina. Dove lo schermo intero
 * non esiste (iPhone) il tour aprirebbe se stesso in una nuova scheda, quindi lì niente finestre.
 */
const recinto = () =>
  [
    'allow-scripts',
    'allow-same-origin',
    'allow-forms',
    'allow-pointer-lock',
    'allow-orientation-lock',
    ...(document.fullscreenEnabled ? ['allow-popups', 'allow-popups-to-escape-sandbox'] : []),
  ].join(' ')
const nomeVista = (v: Vista) => (v === 'complesso' ? 'Tutto il complesso' : PIANI_TOUR[v])

/**
 * Virtual tour: il modello 3D della sede fa da mappa, le foto a 360° sono il tour 3DVista
 * incorporato, che si apre già nell'ambiente scelto. Il modello pesa circa 220 KB; il tour (circa
 * 9 MB) si carica solo entrando. L'elenco sotto ha le stesse voci del modello: da tastiera, con un
 * lettore di schermo o senza WebGL si usa quello.
 */
export function VirtualTour({ src, immagine }: VirtualTourProps) {
  const [vista, setVista] = useState<Vista>('complesso')
  const [stato, setStato] = useState<'carica' | 'pronto' | 'assente'>('carica')
  const [dentro, setDentro] = useState<Ambiente | null>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const segni = useRef(new Map<string, HTMLElement>())
  const scena = useRef<Scena | null>(null)
  const tour = useRef<HTMLIFrameElement>(null)
  const riquadro = useRef<HTMLDivElement>(null)
  const partenza = useRef<HTMLElement | null>(null)
  const [pianoSopra, setPianoSopra] = useState<number | null>(null)
  const [intero, setIntero] = useState(false)

  async function entra(a: Ambiente, luogo = a.id) {
    partenza.current = document.activeElement as HTMLElement | null
    riquadro.current?.scrollIntoView({ block: 'nearest' })
    await scena.current?.avvicina(luogo)
    setDentro(a)
  }
  function esci() {
    riduci()
    setDentro(null)
    scena.current?.torna()
    requestAnimationFrame(() => partenza.current?.focus({ preventScroll: true }))
  }
  function riduci() {
    setIntero(false)
    if (document.fullscreenElement) void document.exitFullscreen()
  }
  async function allarga() {
    // Senza schermo intero del browser (iPhone) il riquadro copre comunque tutta la pagina
    setIntero(true)
    await riquadro.current?.requestFullscreen?.().catch(() => {})
  }
  // Clic sul modello: un piano si apre, un ambiente porta nel tour
  const scegli = useRef<(id: string) => void>(() => {})
  useEffect(() => {
    scegli.current = (id) => {
      if (id.startsWith('p-')) return cambia(Number(id.slice(2)) as Vista)
      const a = CON_FOTO.find((x) => x.id === id)
      if (a) void entra(a)
    }
  })
  useEffect(() => {
    if (!intero) return
    const uscito = () => !document.fullscreenElement && setIntero(false)
    const tasto = (e: KeyboardEvent) => e.key === 'Escape' && setIntero(false)
    document.addEventListener('fullscreenchange', uscito)
    document.addEventListener('keydown', tasto)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('fullscreenchange', uscito)
      document.removeEventListener('keydown', tasto)
      document.documentElement.style.overflow = ''
    }
  }, [intero])

  function sopra(id: string | null) {
    scena.current?.evidenzia(id)
    setPianoSopra(id?.startsWith('p-') ? Number(id.slice(2)) : null)
    for (const [k, e] of segni.current) e.toggleAttribute('data-su', k === id)
  }

  useEffect(() => {
    let vivo = true
    const el = tela.current
    async function avvia() {
      if (!el || !window.WebGLRenderingContext) throw new Error('WebGL non disponibile')
      const [{ creaScena }, risposta] = await Promise.all([
        import('./scena'),
        fetch(`${CARTELLA}/modello.json`),
      ])
      if (!risposta.ok) throw new Error(`Modello: ${risposta.status}`)
      const dati = (await risposta.json()) as Modello
      if (!vivo) return
      scena.current = creaScena(el, segni.current, dati, {
        suEntra: (id) => scegli.current(id),
        suSopra: sopra,
      })
      setStato('pronto')
    }
    avvia().catch(() => vivo && setStato('assente'))
    return () => {
      vivo = false
      scena.current?.chiudi()
      scena.current = null
    }
  }, [])

  // Il modello sparisce dietro il tour: il focus passa al tour, che si usa anche con le frecce
  useEffect(() => {
    if (dentro) tour.current?.focus({ preventScroll: true })
  }, [dentro])

  // Su telefono i piani scorrono in orizzontale: quello scelto dal modello resta in vista
  const piani = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const riga = piani.current
    const scelto = riga?.querySelector<HTMLElement>('[data-selected]')
    if (riga && scelto)
      riga.scrollTo?.({ left: scelto.offsetLeft - (riga.clientWidth - scelto.offsetWidth) / 2 })
  }, [vista])

  function cambia(v: Vista) {
    // Dal tour, scegliere un piano riporta al modello su quel piano
    if (dentro) riduci()
    setDentro(null)
    setPianoSopra(null)
    setVista(v)
    scena.current?.mostra(v)
  }
  const registra = (id: string) => (e: HTMLElement | null) => {
    if (e) segni.current.set(id, e)
    else segni.current.delete(id)
  }
  const elenco = CON_FOTO.filter((a) => vista === 'complesso' || a.piano === vista)
  const assente = stato === 'assente'

  return (
    <div className={styles.tour}>
      <RadioGroup
        ref={piani}
        className={styles.piani}
        orientation="horizontal"
        value={String(vista)}
        onChange={(v) => cambia(v === 'complesso' ? v : (Number(v) as Vista))}
      >
        <Label className="visually-hidden">Piano da vedere</Label>
        {VISTE.map((v) => (
          <Radio key={v} value={String(v)} className={styles.piano}>
            {nomeVista(v)}
          </Radio>
        ))}
      </RadioGroup>

      <div
        ref={riquadro}
        className={styles.riquadro}
        data-dentro={dentro ? '' : undefined}
        data-intero={intero ? '' : undefined}
      >
        {assente ? (
          <Image
            src={immagine}
            alt=""
            fill
            sizes="(min-width: 82.5rem) 1320px, 100vw"
            className={styles.foto}
          />
        ) : (
          <div className={styles.modello} inert={dentro ? true : undefined}>
            <canvas
              ref={tela}
              className={styles.tela}
              tabIndex={0}
              role="img"
              aria-label={`Modello 3D della sede: ${nomeVista(vista)}. Con le frecce lo giri, con più e meno cambi lo zoom. I piani si aprono con i pulsanti sopra. Gli ambienti sono nell’elenco sotto.`}
              onKeyDown={(e) => {
                if (scena.current?.tasto(e.key)) e.preventDefault()
              }}
            />
            {/* Stesse voci dell'elenco sotto: qui sono solo per mouse e dita */}
            <div className={styles.segni} aria-hidden>
              {AMBIENTI.map((a) =>
                a.foto ? (
                  <button
                    key={a.id}
                    ref={registra(a.id)}
                    type="button"
                    tabIndex={-1}
                    className={styles.segno}
                    onClick={() => void entra(a)}
                    onPointerEnter={() => sopra(a.id)}
                    onPointerLeave={() => sopra(null)}
                  >
                    {a.nome.replace(/^Aul[ae] /, '')}
                  </button>
                ) : (
                  <span key={a.id} ref={registra(a.id)} className={styles.nome}>
                    {a.nome.replace(/^Aula /, '')}
                  </span>
                ),
              )}
              {LUOGHI.map(([id, nome, ambiente]) => {
                const a = CON_FOTO.find((x) => x.id === ambiente)
                return a ? (
                  <button
                    key={id}
                    ref={registra(id)}
                    type="button"
                    tabIndex={-1}
                    className={styles.segno}
                    onClick={() => void entra(a, id)}
                  >
                    {nome}
                  </button>
                ) : (
                  <span
                    key={id}
                    ref={registra(id)}
                    className={id.startsWith('v-') ? styles.via : styles.luogo}
                  >
                    {nome}
                  </span>
                )
              })}
            </div>
            {stato === 'carica' && (
              <p className={styles.attesa} role="status">
                Preparo il modello…
              </p>
            )}
            {stato === 'pronto' && (
              <p className={styles.guida} aria-hidden>
                {vista !== 'complesso'
                  ? 'Scegli un’etichetta scura per entrare'
                  : pianoSopra === null
                    ? 'Clicca un piano per aprirlo o un’etichetta scura per entrare'
                    : `Apri: ${PIANI_TOUR[pianoSopra]}`}
              </p>
            )}
            {stato === 'pronto' && (
              <div className={styles.comandi}>
                <Button variant="light" onPress={() => scena.current?.dallAlto()}>
                  Dall’alto
                </Button>
                {vista === 'complesso' && (
                  <Button variant="light" onPress={() => scena.current?.facciata()}>
                    Facciata
                  </Button>
                )}
                <Button variant="light" onPress={() => scena.current?.iniziale()}>
                  Vista iniziale
                </Button>
                <Button
                  variant="light"
                  aria-label="Avvicina"
                  onPress={() => scena.current?.zoom(0.75)}
                >
                  <Plus size={20} strokeWidth={1.75} aria-hidden />
                </Button>
                <Button
                  variant="light"
                  aria-label="Allontana"
                  onPress={() => scena.current?.zoom(1.33)}
                >
                  <Minus size={20} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            )}
          </div>
        )}
        {dentro?.foto && (
          <div className={styles.dentro}>
            <div className={styles.barra}>
              <Button variant="light" onPress={esci}>
                <ArrowLeft size={20} strokeWidth={1.75} aria-hidden />
                {assente ? 'Torna all’elenco' : 'Torna al modello'}
              </Button>
              <p role="status">
                <span>Punto di partenza</span>
                <strong>{dentro.nome}</strong>
              </p>
              <Button
                variant="light"
                className={styles.allarga}
                aria-label={intero ? 'Esci da schermo intero' : 'Schermo intero'}
                onPress={() => (intero ? riduci() : void allarga())}
              >
                {intero ? (
                  <Minimize2 size={20} strokeWidth={1.75} aria-hidden />
                ) : (
                  <Maximize2 size={20} strokeWidth={1.75} aria-hidden />
                )}
              </Button>
            </div>
            <iframe
              ref={tour}
              src={hrefAmbiente(src, dentro.foto)}
              title={`Virtual tour dell’Accademia Albertina: ${dentro.nome}`}
              sandbox={recinto()}
              allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        )}
      </div>

      <section className={styles.ambienti} aria-labelledby="ambienti-tour">
        <h2 id="ambienti-tour">
          {vista === 'complesso'
            ? 'Ambienti da visitare'
            : `${nomeVista(vista)}: ambienti da visitare`}
        </h2>
        <ul className={styles.elenco}>
          {elenco.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                className={styles.voce}
                onClick={() => {
                  if (vista !== 'complesso' || assente) return void entra(a)
                  cambia(a.piano as Vista)
                  void entra(a)
                }}
                onPointerEnter={() => sopra(a.id)}
                onPointerLeave={() => sopra(null)}
                onFocus={() => sopra(a.id)}
                onBlur={() => sopra(null)}
              >
                <Image
                  src={`${CARTELLA}/foto/${a.id}.webp`}
                  alt=""
                  width={288}
                  height={192}
                  unoptimized
                />
                <strong>{a.nome}</strong>
                <span>
                  {[a.sotto, vista === 'complesso' && PIANI_TOUR[a.piano]]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className={styles.nota}>
        <a href={src} target="_blank" rel="noopener">
          Apri il tour a tutta pagina
          <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
          <span className="visually-hidden"> (si apre in una nuova scheda)</span>
        </a>
        <span>
          Ogni visita carica circa 9 MB: se puoi, usa il Wi-Fi. Altezze indicative. Palazzi vicini:{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            © OpenStreetMap contributors
            <span className="visually-hidden"> (si apre in una nuova scheda)</span>
          </a>
          .
        </span>
      </p>
    </div>
  )
}
