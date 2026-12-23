import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import { AMBIENTI, type Vista } from './ambienti'
import {
  aPasso,
  contornoCasa,
  contornoRotonda,
  creaPalazzo,
  finestreCasa,
  finestreRotonda,
  involucro,
} from './palazzo'
import { falde, scatola, solido } from './pezzi'

/** Poligono: contorno e fori, ciascuno [x, z, x, z…] in centimetri dall'angolo tra le due vie. */
type Poligono = number[][]
type Livello = { base: Poligono[]; muri: Poligono[]; aperture: Poligono[] }
type Falde = { v: number[]; t: number[] }
export type Modello = {
  piani: { casa: Livello; rotonda: Livello }[]
  ambienti: Record<string, { piano: number; c: [number, number]; p: Poligono[] }>
  /** Edifici attorno: `i` = stesso isolato, `t` = falde del tetto. */
  vicini: { h: number; p: Poligono; i: 0 | 1; t?: Falde }[]
  universita: { p: Poligono; t: Falde }
  rotonda: { c: [number, number]; r: number }
}
export type Scena = {
  mostra: (vista: Vista) => void
  evidenzia: (id: string | null) => void
  dallAlto: () => void
  /** Frontone e portone del civico 6, visti dalla strada. */
  facciata: () => void
  iniziale: () => void
  avvicina: (id: string) => Promise<void>
  torna: () => void
  tasto: (chiave: string) => boolean
  zoom: (fattore: number) => void
  chiudi: () => void
}

/* Altezze in metri: stimate dalle foto, le tavole hanno solo le piante. `da`: parapetto. */
const CASA = [
  { y: 0, h: 4.6, da: 1.2 },
  { y: 4.6, h: 3.9, da: 0.75 },
  { y: 8.5, h: 4.7, da: 0.75 },
  { y: 13.2, h: 3.8, da: 0.65 },
  { y: 17, h: 3.2, da: 0.8 },
]
const ROTONDA = [
  { y: 0, h: 5.2, da: 1 },
  { y: 5.2, h: 6.9, da: 1.1 },
  { y: 12.1, h: 4.5, da: 0.9 },
]
const TAGLIO = 2.6
/** Assi delle finestre su via Principe Amedeo, metri dall'angolo. */
const LATO = [1.9, 5.2, 8.4, 11.7, 14.9, 18.6, 21.9, 25.1, 28.1, 31.3, 34.4, 37.6, 40.8]
const UNIVERSITA = { y: 4.6, h: 7 }

export function creaScena(
  tela: HTMLCanvasElement,
  segni: Map<string, HTMLElement>,
  dati: Modello,
  { suEntra, suSopra }: { suEntra: (id: string) => void; suSopra: (id: string | null) => void },
): Scena {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
  const stile = getComputedStyle(tela)
  const colore = (v: string) => new THREE.Color(stile.getPropertyValue(v).trim())
  const R = new THREE.WebGLRenderer({ canvas: tela, antialias: true })
  R.setPixelRatio(Math.min(devicePixelRatio, 2))
  R.shadowMap.enabled = true
  R.shadowMap.autoUpdate = false
  const S = new THREE.Scene()
  S.background = colore('--tour-cielo')
  S.fog = new THREE.Fog(S.background, 260, 620)
  S.add(new THREE.HemisphereLight(0xffffff, 0xc9c2b4, 1.8))
  const sole = new THREE.DirectionalLight(0xfff4e2, 2.1)
  sole.position.set(-20, 120, -115)
  sole.target.position.set(-50, 0, 25)
  sole.castShadow = true
  sole.shadow.mapSize.set(2048, 2048)
  Object.assign(sole.shadow.camera, {
    left: -115,
    right: 115,
    top: 115,
    bottom: -115,
    near: 10,
    far: 330,
  })
  sole.shadow.normalBias = 0.25
  // Luce di riempimento dal cortile: il retro resta in ombra, ma leggibile
  const cielo = new THREE.DirectionalLight(0xe9f0f5, 0.9)
  cielo.position.set(40, 70, 140)
  S.add(sole, sole.target, cielo)

  const mat = (v: string, extra?: THREE.MeshLambertMaterialParameters) =>
    new THREE.MeshLambertMaterial({ color: colore(v), ...extra })
  const doppio = { side: THREE.DoubleSide }
  const M = {
    suolo: mat('--tour-suolo'),
    cortile: mat('--tour-cortile'),
    intonaco: mat('--tour-intonaco', doppio),
    ocra: mat('--tour-ocra', doppio),
    pietra: mat('--tour-pietra', doppio),
    coppi: mat('--tour-coppi', doppio),
    lamiera: mat('--tour-lamiera', doppio),
    vetro: mat('--tour-vetro'),
    legno: mat('--tour-legno'),
    insegna: mat('--color-brand'),
    verde: mat('--tour-verde', { flatShading: true }),
    mattone: mat('--tour-mattone'),
    sasso: mat('--tour-sasso', doppio),
    marmo: mat('--tour-marmo', doppio),
    tettiIsolato: mat('--tour-tetti-isolato', doppio),
    tettiVicini: mat('--tour-tetti-vicini', doppio),
    base: mat('--color-surface'),
    foto: mat('--color-ardesia'),
    aula: mat('--color-azzurro-200'),
    attivo: mat('--color-heading'),
  }
  // Pareti con finestre disegnate, per gli edifici attorno
  const parete = (muro: string) => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const x = c.getContext('2d')!
    x.fillStyle = stile.getPropertyValue(muro)
    x.fillRect(0, 0, 64, 64)
    x.globalAlpha = 0.32
    x.fillStyle = stile.getPropertyValue('--tour-vetro')
    x.fillRect(23, 14, 18, 34)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return new THREE.MeshLambertMaterial({ map: t, ...doppio })
  }
  const P = { vicini: parete('--tour-vicini') }

  /* ---------- geometrie ---------- */
  const punti = (r: number[]) => {
    const v: THREE.Vector2[] = []
    for (let i = 0; i < r.length; i += 2) v.push(new THREE.Vector2(r[i] / 100, -r[i + 1] / 100))
    return v
  }
  const estrudi = (p: Poligono, y: number, h: number) => {
    const forma = new THREE.Shape(punti(p[0]))
    p.slice(1).forEach((f) => forma.holes.push(new THREE.Path(punti(f))))
    return new THREE.ExtrudeGeometry(forma, { depth: h, bevelEnabled: false })
      .rotateX(-Math.PI / 2)
      .translate(0, y, 0)
  }
  /** Pareti di un edificio, con un modulo di finestra ogni 3,6 m circa. */
  const pareti = (p: Poligono, y: number, h: number) => {
    const pos: number[] = []
    const uv: number[] = []
    for (const q of p)
      for (let i = 0; i < q.length; i += 2) {
        const [x0, z0, x1, z1] = [0, 1, 2, 3].map((k) => q[(i + k) % q.length] / 100)
        const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / 3.4)
        const m = n ? Math.round(h / 3.7) : 0
        pos.push(x0, y, z0, x1, y, z1, x1, y + h, z1, x0, y, z0, x1, y + h, z1, x0, y + h, z0)
        uv.push(0, 0, n, 0, n, m, 0, 0, n, m, 0, m)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  }
  const tetto = (t: Falde, y: number) => {
    const v: number[][] = []
    for (let i = 0; i < t.v.length; i += 3)
      v.push([t.v[i] / 100, y + t.v[i + 1] / 100, t.v[i + 2] / 100])
    return falde(v, t.t)
  }
  /** Edificio dell'isolato o dei dintorni: pareti con finestre e tetto a falde. */
  function edificio(
    p: Poligono,
    t: Falde | undefined,
    y: number,
    h: number,
    m: THREE.Material,
    tegole: THREE.Material,
  ) {
    const g = new THREE.Group()
    const muri = new THREE.Mesh(pareti(p, 0, h), m)
    muri.castShadow = muri.receiveShadow = true
    g.add(
      muri,
      t ? solido([tetto(t, h)], tegole) : solido([estrudi(p, h - 0.1, 0.1)], M.tettiVicini),
    )
    g.position.y = y
    return g
  }
  const centro = (r: number[]) => {
    let x = 0
    let z = 0
    for (let i = 0; i < r.length; i += 2) {
      x += r[i]
      z += r[i + 1]
    }
    return [(x / r.length) * 0.02, (z / r.length) * 0.02]
  }

  type Quota = (typeof CASA)[number]
  /** Sezione di un piano all'altezza degli occhi: pavimento, muri e parapetti dalle planimetrie. */
  function sezione(l: Livello, q: Quota) {
    const muri = l.muri.map((p) => estrudi(p, q.y, TAGLIO))
    for (const p of l.aperture) muri.push(estrudi(p, q.y, q.da))
    const g = new THREE.Group()
    g.add(
      solido(
        l.base.map((p) => estrudi([p[0]], q.y - 0.12, 0.17)),
        M.base,
      ),
      solido(muri, M.intonaco),
    )
    return g
  }
  const inCm = (c: number[][]) => c.flat().map((v) => v * 100)
  /** Un piano visto da fuori: pareti chiuse con le finestre e solaio sopra. */
  function chiuso(
    contorno: number[][],
    q: { y: number; h: number },
    finestre: Parameters<typeof involucro>[3],
  ) {
    const g = involucro(contorno, q.y, q.h, finestre, M)
    g.add(solido([estrudi([inCm(contorno)], q.y + q.h - 0.12, 0.1)], M.cortile))
    return g
  }

  /* ---------- scena ---------- */
  const suolo = new THREE.Mesh(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2), M.suolo)
  suolo.position.y = -0.2
  suolo.receiveShadow = true
  S.add(suolo)
  // Marciapiede e cortile dell'isolato
  S.add(solido([scatola(-119, -0.3, -2.4, 2.6, -0.13, 93)], M.cortile, false))
  const vicini = dati.vicini.map((v) => {
    const o = edificio(v.p, v.t, -0.15, v.h / 100, P.vicini, v.i ? M.tettiIsolato : M.tettiVicini)
    const [x, z] = centro(v.p[0])
    S.add(o)
    return { o, x, z, mobile: v.h > 1000 }
  })
  // Manica di Incisione al piano terra; sopra, dal primo piano in su, è Università
  const manica = dati.universita.p[0].reduce<number[][]>((l, v, i, r) => {
    if (i % 2) l.push([r[i - 1] / 100, v / 100])
    return l
  }, [])
  const incisione = chiuso(manica, CASA[0], aPasso(4, { l: 2.4, y0: 0.9, y1: 4, arco: true }))
  const universita = involucro(
    manica,
    UNIVERSITA.y,
    UNIVERSITA.h,
    aPasso(4, { l: 1.3, y0: 2.2, y1: 4.8 }),
    M,
  )
  universita.add(
    solido([tetto(dati.universita.t, UNIVERSITA.y + UNIVERSITA.h + 0.25)], M.tettiIsolato),
  )
  S.add(universita)

  const { c: rc, r: rr } = dati.rotonda
  const [rx, rz] = [rc[0] / 100, rc[1] / 100]
  const tonda: [number, number, number] = [rx, rz, rr / 100]
  const { palazzo, tetti, cupola } = creaPalazzo(M, LATO, tonda, (v) =>
    stile.getPropertyValue(v).trim(),
  )
  S.add(palazzo, tetti, cupola)

  const blocchi = dati.piani.map((_, k) => {
    const gruppi = {
      pieno: new THREE.Group(),
      taglio: new THREE.Group(),
      rotPiena: new THREE.Group(),
      rotTaglio: new THREE.Group(),
    }
    gruppi.pieno.add(chiuso(contornoCasa(k), CASA[k], finestreCasa(k, LATO)))
    if (!k) gruppi.pieno.add(incisione)
    if (ROTONDA[k])
      gruppi.rotPiena.add(chiuso(contornoRotonda(tonda), ROTONDA[k], finestreRotonda(k, tonda)))
    S.add(...Object.values(gruppi))
    return gruppi
  })
  // Le sezioni si costruiscono alla prima apertura del piano
  function preparaTaglio(k: number) {
    const b = blocchi[k]
    if (b.taglio.children.length) return
    b.taglio.add(sezione(dati.piani[k].casa, CASA[k]))
    if (ROTONDA[k]) b.rotTaglio.add(sezione(dati.piani[k].rotonda, ROTONDA[k]))
  }

  const pavimenti = new Map<string, THREE.Mesh>()
  const cime = new Map<string, THREE.Vector3>()
  const cliccabili: THREE.Mesh[] = []
  const fondo = (id: string, foto?: string) =>
    id === 'cortile' ? M.cortile : foto ? M.foto : M.aula
  for (const a of AMBIENTI) {
    const d = dati.ambienti[a.id]
    if (!d) continue
    const y = (a.id.includes('rotonda') ? ROTONDA : CASA)[a.piano].y
    const o = solido(
      d.p.map((p) => estrudi(p, y + (a.id === 'cortile' ? -0.12 : 0.05), 0.08)),
      fondo(a.id, a.foto),
      false,
    )
    o.userData = { id: a.id, foto: a.foto }
    pavimenti.set(a.id, o)
    cime.set(
      a.id,
      new THREE.Vector3(d.c[0] / 100, y + (a.id === 'cortile' ? 0.5 : TAGLIO), d.c[1] / 100),
    )
    if (a.foto) cliccabili.push(o)
    S.add(o)
  }
  // Vista d'insieme: ogni piano del palazzo si illumina e si apre con un clic
  const velo = new THREE.MeshBasicMaterial({
    color: colore('--color-heading'),
    transparent: true,
    opacity: 0.45,
    depthTest: false,
  })
  const fasce = CASA.map((q, k) => {
    const g = [estrudi([inCm(contornoCasa(k))], q.y + 0.1, q.h - 0.2)]
    if (ROTONDA[k])
      g.push(estrudi([inCm(contornoRotonda(tonda))], ROTONDA[k].y + 0.1, ROTONDA[k].h - 0.2))
    const o = solido(g, velo, false)
    o.receiveShadow = o.visible = false
    o.renderOrder = 2
    o.userData = { id: `p-${k}` }
    S.add(o)
    return o
  })
  // Riferimenti della vista d'insieme
  const luoghi: Record<string, [number, number, number]> = {
    'n-8': [-16.6, 7, -1],
    'n-6': [-50.2, 0.9, -1.5],
    'n-4': [-83.7, 7, -1],
    'l-rotonda': [rx, 21.5, rz],
    'l-cortile': [-46, 1, 27],
    'l-terrazza': [-66.7, 18.5, 16.5],
    'l-salone': [-42, 12, 19.8],
    'l-pinacoteca': [-5, 27, 24],
    'v-accademia': [-62, 0.5, -10],
    'v-principe': [9.5, 0.5, 22],
  }
  for (const id in luoghi) cime.set(id, new THREE.Vector3(...luoghi[id]))

  /* ---------- vista ---------- */
  const cam = new THREE.PerspectiveCamera(30, 1, 2, 1200)
  const orb = new OrbitControls(cam, tela)
  orb.enableDamping = !calmo
  orb.maxPolarAngle = 1.42
  orb.minPolarAngle = 0.03
  orb.minDistance = 15
  orb.maxDistance = 420
  orb.maxTargetRadius = 90
  orb.cursor.set(-50, 0, 25)
  // Una rotella sopra il modello deve far scorrere la pagina: lo zoom vuole Ctrl, o due dita
  orb.enableZoom = false
  // Su telefono un dito in verticale scorre la pagina, in orizzontale gira il modello
  tela.style.touchAction = 'pan-y'
  orb.addEventListener('change', () => chiedi())

  let vista: Vista = 'complesso'
  let acceso: string | null = null
  let volo = 0
  let vivo = true
  let prima: [THREE.Vector3, THREE.Vector3] | null = null
  /** Dove sta andando la vista, se è in movimento. */
  let meta: [THREE.Vector3, THREE.Vector3] | null = null

  /** Distanza minima che fa entrare i punti nel riquadro, con il centro ricalcolato. */
  function posa(theta: number, phi: number): [THREE.Vector3, THREE.Vector3] {
    const y = vista === 'complesso' ? 10 : CASA[vista].y
    const zone = [-102, 0, -14.6, 0, 0, 0, 0, 45, -107, 14, -69, 20, -38, 72]
    if (vista === 'complesso' || vista === 0) zone.push(-119, 36, -98, 78)
    const lista: THREE.Vector3[] = []
    for (let i = 0; i < zone.length; i += 2)
      for (const a of vista === 'complesso' ? [0, 20] : [y])
        lista.push(new THREE.Vector3(zone[i], a, zone[i + 1]))
    const dir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta)
    const c = new THREE.Vector3(-55, y, 28)
    const copia = cam.clone()
    const q = new THREE.Vector3()
    let d = 220
    for (let i = 0; i < 14; i++) {
      copia.position.copy(c).addScaledVector(dir, d)
      copia.lookAt(c)
      copia.updateMatrixWorld()
      const l = [9, -9, 9, -9]
      for (const v of lista) {
        q.copy(v).project(copia)
        l[0] = Math.min(l[0], q.x)
        l[1] = Math.max(l[1], q.x)
        l[2] = Math.min(l[2], q.y)
        l[3] = Math.max(l[3], q.y)
      }
      q.set((l[0] + l[1]) / 2, (l[2] + l[3]) / 2, 0.5)
        .unproject(copia)
        .sub(copia.position)
      c.copy(copia.position).addScaledVector(q, (y - copia.position.y) / q.y)
      d = Math.min(400, d * Math.max((l[1] - l[0]) / 1.8, (l[3] - l[2]) / 1.5))
    }
    return [c.clone().addScaledVector(dir, d), c]
  }
  function vai([p1, t1]: [THREE.Vector3, THREE.Vector3], ms = 700) {
    const n = ++volo
    meta = [p1, t1]
    const p0 = cam.position.clone()
    const t0 = orb.target.clone()
    return new Promise<void>((fine) => {
      const t = performance.now()
      const passo = (ora: number) => {
        if (!vivo || n !== volo) return fine()
        const k = calmo || !ms ? 1 : Math.min(1, Math.max(0, (ora - t) / ms))
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2
        orb.target.lerpVectors(t0, t1, e)
        cam.position.lerpVectors(p0, p1, e)
        orb.update()
        chiedi()
        if (k < 1) requestAnimationFrame(passo)
        else {
          meta = null
          fine()
        }
      }
      passo(calmo || !ms ? t + 1 : t)
    })
  }
  const angolo = (): [number, number] =>
    vista === 'complesso' ? [Math.PI * 0.83, 1.02] : [Math.PI * 0.12, 0.72]

  function mostra(v: Vista, ms = 700) {
    const cambiaLato = (v === 'complesso') !== (vista === 'complesso')
    vista = v
    prima = null
    const tutto = v === 'complesso'
    if (!tutto) preparaTaglio(v)
    blocchi.forEach((b, k) => {
      b.pieno.visible = tutto || k < v
      b.taglio.visible = k === v
      b.rotPiena.visible = tutto || k < v
      b.rotTaglio.visible = k === v
    })
    // Da fuori il sole è sulla facciata, a piano aperto sul cortile
    sole.position.set(
      ...((tutto ? [-20, 120, -115] : [-130, 130, 100]) as [number, number, number]),
    )
    palazzo.visible = tetti.visible = tutto
    cupola.visible = tutto || v > 2
    universita.visible = v !== 0
    for (const [id, o] of pavimenti)
      o.visible = !tutto && AMBIENTI.find((a) => a.id === id)?.piano === v
    evidenzia(null)
    R.shadowMap.needsUpdate = true
    const s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(orb.target))
    void vai(
      posa(
        ...(cambiaLato || !ms ? angolo() : ([s.theta, Math.min(s.phi, 0.95)] as [number, number])),
      ),
      ms,
    )
  }

  function evidenzia(id: string | null) {
    if (id === acceso) return
    for (const f of fasce) f.visible = f.userData.id === id
    const via = acceso && pavimenti.get(acceso)
    if (via) via.material = fondo(via.userData.id, via.userData.foto)
    acceso = id
    const o = id && pavimenti.get(id)
    if (o) o.material = M.attivo
    chiedi()
  }

  const raggio = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  function sotto(e: PointerEvent | MouseEvent) {
    const r = tela.getBoundingClientRect()
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    raggio.setFromCamera(mouse, cam)
    if (vista !== 'complesso')
      return (raggio.intersectObjects(cliccabili.filter((o) => o.visible))[0]?.object.userData.id ??
        null) as string | null
    // Un palazzo davanti copre il clic; tetto e cupola valgono come l'ultimo piano sotto
    const tocco = raggio.intersectObjects([
      ...fasce,
      ...tetti.children,
      cupola,
      universita,
      ...vicini.map((e) => e.o),
    ])[0]?.object
    if (!tocco) return null
    if (tocco.userData.id) return tocco.userData.id as string
    if (tocco.parent === tetti) return 'p-4'
    return tocco === cupola || tocco.parent === cupola ? 'p-2' : null
  }
  let giu = [0, 0]
  const ascolta = new AbortController()
  const opz = { signal: ascolta.signal }
  tela.addEventListener(
    'pointerdown',
    (e) => {
      giu = [e.clientX, e.clientY]
      volo++
      meta = null
      orb.enableZoom = e.pointerType === 'touch'
    },
    { ...opz, capture: true },
  )
  tela.addEventListener(
    'pointermove',
    (e) => {
      if (e.buttons || e.pointerType !== 'mouse') return
      const id = sotto(e)
      tela.style.cursor = id ? 'pointer' : ''
      if (id !== acceso) suSopra(id)
    },
    opz,
  )
  tela.addEventListener('pointerleave', () => suSopra(null), opz)
  tela.addEventListener(
    'click',
    (e) => {
      if (Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) > 6) return
      const id = sotto(e)
      if (id) suEntra(id)
    },
    opz,
  )
  tela.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.006))
    },
    { ...opz, passive: false },
  )
  function zoom(k: number) {
    volo++
    const v = cam.position.clone().sub(orb.target)
    v.setLength(Math.max(orb.minDistance, Math.min(orb.maxDistance, v.length() * k)))
    cam.position.copy(orb.target).add(v)
    orb.update()
    chiedi()
  }

  /* ---------- disegno, solo quando serve ---------- */
  let inCoda = 0
  function chiedi() {
    if (!inCoda && vivo) inCoda = requestAnimationFrame(disegna)
  }
  /** Abbassa gli edifici che stanno tra chi guarda e l'Accademia. */
  function apriVista() {
    const dx = cam.position.x - orb.target.x
    const dz = cam.position.z - orb.target.z
    const n = Math.hypot(dx, dz) || 1
    const piatto = n / (cam.position.y - orb.target.y || 1) > 0.25
    for (const e of vicini) {
      const [x, z] = [e.x + 50, e.z - 25]
      const davanti = (x * dx + z * dz) / n
      const basso =
        vista !== 'complesso' ||
        (e.mobile && piatto && davanti > 18 && Math.abs((x * dz - z * dx) / n) < 95)
      const k = basso ? 0.04 : 1
      if (e.o.scale.y !== k) {
        e.o.scale.y = k
        R.shadowMap.needsUpdate = true
      }
    }
  }
  const v = new THREE.Vector3()
  function disegna() {
    inCoda = 0
    orb.update()
    apriVista()
    R.render(S, cam)
    const w = tela.clientWidth
    const h = tela.clientHeight
    const presi: number[][] = []
    for (const [id, e] of segni) {
      const cima = cime.get(id)
      // Vie e civici si nascondono quando il palazzo li copre
      const dietro =
        vista === 'complesso' &&
        (id === 'l-rotonda'
          ? cam.position.z < 0 && cam.position.y < 45
          : id === 'v-principe'
            ? cam.position.x < 5 && cam.position.z > -20
            : /^[nv]-/.test(id)
              ? cam.position.z > 0
              : /cortile|terrazza|salone/.test(id) && cam.position.z < 30 && cam.position.y < 150)
      const mostrabile =
        cima &&
        !dietro &&
        (luoghi[id] ? vista === 'complesso' || id[0] === 'v' : pavimenti.get(id)?.visible)
      let ok = false
      if (cima && mostrabile) {
        v.copy(cima).project(cam)
        const x = ((v.x + 1) / 2) * w
        const y = ((1 - v.y) / 2) * h
        const mx = e.offsetWidth / 2 + 2
        const my = e.offsetHeight / 2 + 2
        ok =
          v.z < 1 &&
          x > mx &&
          x < w - mx &&
          y > my &&
          y < h - my &&
          !presi.some((q) => Math.abs(q[0] - x) < q[2] + mx && Math.abs(q[1] - y) < q[3] + my)
        if (ok) presi.push([x, y, mx, my])
        e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      }
      e.style.visibility = ok ? 'visible' : 'hidden'
    }
  }
  let largo = 0
  const misura = () => {
    const w = tela.clientWidth
    const h = tela.clientHeight
    if (!w || !h) return
    R.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    if (Math.abs(w - largo) > 2) {
      largo = w
      mostra(vista, 0)
    }
    chiedi()
  }
  const occhio = new ResizeObserver(misura)
  occhio.observe(tela)
  misura()
  void document.fonts?.ready.then(chiedi)

  return {
    mostra,
    evidenzia,
    zoom,
    dallAlto: () => void vai(posa(0, 0.04)),
    facciata() {
      const d =
        Math.max(25, Math.min(38, 38 / cam.aspect)) / (2 * Math.tan((cam.fov * Math.PI) / 360))
      const c = new THREE.Vector3(-50.2, 11.6, 0)
      void vai([c.clone().add(new THREE.Vector3(d * 0.12, d * 0.06, -d)), c])
    },
    iniziale: () => void vai(posa(...angolo())),
    async avvicina(id) {
      const c = cime.get(id)
      if (!c) return
      prima = meta ?? [cam.position.clone(), orb.target.clone()]
      const verso = prima[0]
        .clone()
        .sub(prima[1])
        .setLength(vista === 'complesso' ? 45 : 22)
      await vai([c.clone().add(verso), c.clone()], 800)
    },
    torna() {
      if (prima) void vai(prima, 800)
      prima = null
    },
    tasto(chiave) {
      const m = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        chiave
      ]
      if (chiave === '+' || chiave === '-') zoom(chiave === '+' ? 0.85 : 1.18)
      else if (m) {
        volo++
        const s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(orb.target))
        s.theta += m[0] * 0.12
        s.phi = Math.max(0.04, Math.min(1.42, s.phi + m[1] * 0.08))
        cam.position.setFromSpherical(s).add(orb.target)
        orb.update()
        chiedi()
      } else return false
      return true
    },
    chiudi() {
      vivo = false
      cancelAnimationFrame(inCoda)
      ascolta.abort()
      occhio.disconnect()
      orb.dispose()
      S.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        if (o.name !== 'insegne') return
        o.material.map?.dispose()
        o.material.dispose()
      })
      Object.values(P).forEach((m) => m.map?.dispose())
      velo.dispose()
      Object.values({ ...M, ...P }).forEach((m) => m.dispose())
      R.dispose()
    },
  }
}
