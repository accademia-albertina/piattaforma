'use client'

import { ArrowLeft, ArrowUpRight, Minus, Plus } from 'lucide-react'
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
const LUOGHI = [
  ['l-rotonda', 'Rotonda'],
  ['l-pinacoteca', 'Pinacoteca'],
  ['n-6', 'Civico 6, ingresso'],
  ['n-8', 'Civico 8'],
  ['n-4', 'Civico 4'],
  ['v-accademia', 'via Accademia Albertina'],
  ['v-principe', 'via Principe Amedeo'],
]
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

  async function entra(a: Ambiente) {
    partenza.current = document.activeElement as HTMLElement | null
    riquadro.current?.scrollIntoView({ block: 'nearest' })
    await scena.current?.avvicina(a.id)
    setDentro(a)
  }
  function esci() {
    setDentro(null)
    scena.current?.torna()
    requestAnimationFrame(() => partenza.current?.focus({ preventScroll: true }))
  }
  const entraDa = useRef(entra)
  useEffect(() => {
    entraDa.current = entra
  })

  function sopra(id: string | null) {
    scena.current?.evidenzia(id)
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
        suEntra: (id) => {
          const a = CON_FOTO.find((x) => x.id === id)
          if (a) void entraDa.current(a)
        },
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

  function cambia(v: Vista) {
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

      <div ref={riquadro} className={styles.riquadro} data-dentro={dentro ? '' : undefined}>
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
              aria-label={`Modello 3D della sede: ${nomeVista(vista)}. Con le frecce lo giri, con più e meno cambi lo zoom. Gli ambienti sono nell’elenco sotto.`}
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
              {LUOGHI.map(([id, nome]) => (
                <span
                  key={id}
                  ref={registra(id)}
                  className={id.startsWith('v-') ? styles.via : styles.luogo}
                >
                  {nome}
                </span>
              ))}
            </div>
            {stato === 'carica' && (
              <p className={styles.attesa} role="status">
                Preparo il modello…
              </p>
            )}
            {stato === 'pronto' && (
              <div className={styles.comandi}>
                <Button variant="light" onPress={() => scena.current?.dallAlto()}>
                  Dall’alto
                </Button>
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
                <strong>{dentro.nome}</strong>
                {dentro.sotto && <span>{dentro.sotto}</span>}
              </p>
            </div>
            <iframe
              ref={tour}
              src={hrefAmbiente(src, dentro.foto)}
              title={`Virtual tour dell’Accademia Albertina: ${dentro.nome}`}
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
