import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { lastra, scatola, type Geo, type Pezzi } from './pezzi'

/**
 * Ornamenti della facciata su via Accademia Albertina, ricostruiti a vista dalle foto:
 * portone del civico 6, iscrizione, bandiere, mensole e frontone con lo stemma sabaudo.
 * Coordinate della facciata: u verso destra guardando dalla strada, y in alto, w verso la strada.
 */

/** Mensola a voluta sotto i cappelli delle finestre, vista di profilo. */
export function mensola(u: number, y: number, w: number): Geo {
  const f = new THREE.Shape()
  f.moveTo(0, 0)
  f.lineTo(0.4, 0)
  f.quadraticCurveTo(0.44, -0.24, 0.24, -0.3)
  f.quadraticCurveTo(0.12, -0.42, 0.17, -0.58)
  f.quadraticCurveTo(0.14, -0.72, 0, -0.7)
  return new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: false, curveSegments: 3 })
    .rotateY(-Math.PI / 2)
    .translate(u + 0.1, y, w)
}

/* ---------- civico 6 ---------- */
const FIANCO = 2.5
const IMPOSTA = 5
const RAGGIO = 1.7
const CIMA = 7.5
/** Sporto del portale rispetto alla facciata. */
const S = 0.7

const disco = (u: number, y: number, r: number, w: number, s: number, da = 0, a = Math.PI * 2) => {
  const f = new THREE.Shape()
  f.absarc(u, y, r, da, a, false)
  return new THREE.ExtrudeGeometry(f, {
    depth: s,
    bevelEnabled: false,
    curveSegments: 20,
  }).translate(0, 0, w)
}
const anello = (
  u: number,
  y: number,
  r: number,
  dentro: number,
  w: number,
  s: number,
  giro = 2,
) => {
  const f = new THREE.Shape()
  f.absarc(u, y, r, 0, giro * Math.PI, false)
  if (giro === 2) f.holes.push(new THREE.Path().absarc(u, y, dentro, 0, Math.PI * 2, true))
  else f.absarc(u, y, dentro, giro * Math.PI, 0, true)
  return new THREE.ExtrudeGeometry(f, {
    depth: s,
    bevelEnabled: false,
    curveSegments: 20,
  }).translate(0, 0, w)
}

/** Portone monumentale: lesene bugnate, arco a raggiera, lunetta con l'occhio e attico. */
export function ingresso(P: Pezzi, c: number, w: number) {
  /** Concio con la fuga attorno: il fondo più arretrato resta visibile tra una pietra e l'altra. */
  const concio = (p: number[][], s: number, dove = P.sasso) => {
    const lati = [0, 1].map((k) => p.map((q) => q[k]))
    const [cx, cy] = lati.map((l) => (Math.min(...l) + Math.max(...l)) / 2)
    const [kx, ky] = lati.map((l) => 1 - 0.07 / (Math.max(...l) - Math.min(...l)))
    dove.push(
      lastra(
        p.map(([x, y]) => [c + cx + (x - cx) * kx, cy + (y - cy) * ky]),
        w - 0.05,
        s + 0.05,
      ),
    )
  }
  // Lesene in pietra, a filari
  for (const v of [-1, 1]) {
    const [a, b] = v < 0 ? [-FIANCO, -RAGGIO] : [RAGGIO, FIANCO]
    P.pietra.push(scatola(c + a + 0.04, 0, w - 0.05, c + b - 0.04, 4.7, w + S - 0.07))
    P.sasso.push(scatola(c + a - 0.06, 0, w - 0.05, c + b + 0.06, 0.5, w + S + 0.07))
    for (let i = 0; i < 9; i++) {
      const y = 0.5 + i * 0.465
      concio(
        [
          [a, y],
          [b, y],
          [b, y + 0.465],
          [a, y + 0.465],
        ],
        S,
      )
    }
    // Cornice d'imposta
    P.marmo.push(
      scatola(c + a - 0.08, 4.7, w - 0.05, c + b + 0.08, 4.84, w + S + 0.08),
      scatola(c + a - 0.18, 4.84, w - 0.05, c + b + 0.18, 5, w + S + 0.2),
    )
  }
  // Fondo dietro i conci dell'arco
  const fondo = new THREE.Shape()
  fondo.moveTo(c + FIANCO - 0.04, IMPOSTA)
  fondo.lineTo(c + FIANCO - 0.04, CIMA)
  fondo.lineTo(c - FIANCO + 0.04, CIMA)
  fondo.lineTo(c - FIANCO + 0.04, IMPOSTA)
  fondo.lineTo(c - RAGGIO, IMPOSTA)
  fondo.absarc(c, IMPOSTA, RAGGIO, Math.PI, 0, true)
  P.pietra.push(
    new THREE.ExtrudeGeometry(fondo, {
      depth: S - 0.02,
      bevelEnabled: false,
      curveSegments: 20,
    }).translate(0, 0, w - 0.05),
  )
  // Conci: ai lati le fughe girano in orizzontale, in alto si aprono a ventaglio
  const g = (d: number) => (d * Math.PI) / 180
  const raggio = (d: number, r: number) => [Math.cos(g(d)) * r, IMPOSTA + Math.sin(g(d)) * r]
  const intrados = (a: number, b: number) =>
    [0, 1, 2, 3].map((i) => raggio(b + ((a - b) * i) / 3, RAGGIO))
  const giunti = [0, 14, 28, 42, 56]
  const specchia = (p: number[][], s: number) => {
    concio(p, s, P.intonaco)
    concio(
      p.map(([x, y]) => [-x, y]),
      s,
      P.intonaco,
    )
  }
  giunti.slice(1).forEach((b, i) => {
    const [p0, p1] = [raggio(giunti[i], 2.15), raggio(b, 2.15)]
    specchia([p0, [FIANCO, p0[1]], [FIANCO, p1[1]], p1, ...intrados(giunti[i], b)], S)
  })
  const sopra = (d: number) => [(CIMA - IMPOSTA) / Math.tan(g(d)), CIMA]
  const spalla = raggio(56, 2.15)
  specchia([spalla, [FIANCO, spalla[1]], [FIANCO, CIMA], sopra(56)], S)
  specchia([sopra(56), sopra(68), ...intrados(68, 56).reverse()], S)
  specchia([sopra(68), sopra(80), ...intrados(80, 68).reverse()], S)
  // Chiave di volta
  concio(
    [[-0.46, CIMA], raggio(100, RAGGIO - 0.05), raggio(80, RAGGIO - 0.05), [0.46, CIMA]],
    S + 0.12,
    P.intonaco,
  )

  // Archivolto, lunetta e occhio
  P.marmo.push(
    anello(c, IMPOSTA, RAGGIO, 1.5, w - 0.05, 0.42, 1),
    anello(c, IMPOSTA, 1.5, 1.32, w - 0.05, 0.3, 1),
    anello(c, IMPOSTA + 0.55, 0.56, 0.42, w + 0.05, 0.12),
    scatola(c - RAGGIO, 4.72, w - 0.05, c + RAGGIO, 4.86, w + 0.42),
    scatola(c - RAGGIO, 4.86, w - 0.05, c + RAGGIO, 5, w + 0.52),
    scatola(c - 0.03, IMPOSTA + 0.13, w + 0.09, c + 0.03, IMPOSTA + 0.97, w + 0.13),
  )
  P.intonaco.push(disco(c, IMPOSTA, 1.34, w - 0.05, 0.12, 0, Math.PI))
  P.vetro.push(disco(c, IMPOSTA + 0.55, 0.43, w + 0.05, 0.05))

  // Mostra in marmo e battenti a riquadri
  const mostra = (l: number, alto: number, dentro: number, s: number) =>
    lastra(
      [
        [c - l, 0],
        [c - l, alto],
        [c + l, alto],
        [c + l, 0],
        [c + dentro, 0],
        [c + dentro, alto - (l - dentro)],
        [c - dentro, alto - (l - dentro)],
        [c - dentro, 0],
      ],
      w - 0.05,
      s,
    )
  P.marmo.push(mostra(RAGGIO, 4.72, 1.42, 0.42), mostra(1.44, 4.46, 1.24, 0.32))
  const z = w - 0.02
  P.legno.push(
    scatola(c - 1.25, 0, w - 0.14, c + 1.25, 4.3, z),
    scatola(c - 1.25, 3.05, z, c + 1.25, 3.17, z + 0.14),
    scatola(c - 0.05, 0, z, c + 0.05, 3.05, z + 0.08),
  )
  for (const v of [-1, 1])
    for (const [a, b] of [
      [0.2, 1],
      [1.12, 1.9],
      [2.02, 2.92],
    ]) {
      const [x0, x1] = v < 0 ? [c - 1.12, c - 0.16] : [c + 0.16, c + 1.12]
      P.legno.push(scatola(x0, a, z, x1, b, z + 0.05))
      P.mattone.push(scatola(x0 + 0.14, a + 0.14, z, x1 - 0.14, b - 0.14, z + 0.09))
    }

  // Cornice e attico con l'iscrizione
  for (const [y0, y1, fuori, s] of [
    [CIMA, 7.62, 0.06, 0.1],
    [7.62, 7.78, 0.2, 0.26],
    [7.78, 7.96, 0.36, 0.42],
  ])
    P.pietra.push(scatola(c - FIANCO - fuori, y0, w - 0.05, c + FIANCO + fuori, y1, w + S + s))
  P.lamiera.push(
    scatola(c - FIANCO - 0.38, 7.96, w, c + FIANCO + 0.38, 8, w + S + 0.44),
    scatola(c - FIANCO - 0.16, 9.14, w, c + FIANCO + 0.16, 9.18, w + 0.68),
  )
  P.marmo.push(scatola(c - FIANCO, 8, w - 0.05, c + FIANCO, 9, w + 0.5))
  P.pietra.push(scatola(c - FIANCO - 0.14, 9, w - 0.05, c + FIANCO + 0.14, 9.14, w + 0.66))
  // Targhe ai lati del portone
  for (const v of [-1, 1])
    P.marmo.push(scatola(c + v * 2.1 - 0.29, 2.75, w, c + v * 2.1 + 0.29, 3.85, w + S + 0.03))
}

/** Aste delle tre bandiere, aperte a ventaglio dall'attico. */
const ASTE = [-1, 0, 1].map((v) => ({
  piede: [v * 0.16, 8.05, 0.8],
  cima: [v * 1.45, 13.3 - Math.abs(v) * 0.3, 2.5],
}))
const lungoAsta = ({ piede, cima }: (typeof ASTE)[number], t: number) =>
  piede.map((a, i) => a + (cima[i] - a) * t)

export function bandiere(P: Pezzi, c: number, w: number) {
  for (const a of ASTE) {
    const [p, q] = [a.piede, a.cima].map(([x, y, z]) => new THREE.Vector3(c + x, y, w + z))
    P.lamiera.push(
      new THREE.TubeGeometry(new THREE.LineCurve3(p, q), 1, 0.04, 6),
      new THREE.SphereGeometry(0.09, 8, 6).translate(q.x, q.y, q.z),
    )
  }
}

/* ---------- scritte e bandiere, su un'unica immagine disegnata ---------- */
const LATO = 1024
type Riquadro = [x: number, y: number, l: number, h: number]
const RIQUADRI = {
  iscrizione: [0, 0, 1024, 190],
  portone: [0, 200, 512, 170],
  targa: [520, 200, 150, 284],
  civico: [680, 200, 64, 84],
  europa: [0, 500, 330, 220],
  italia: [340, 500, 330, 220],
  accademia: [680, 500, 330, 220],
} satisfies Record<string, Riquadro>

function disegna(colore: (v: string) => string) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = LATO
  const x = tela.getContext('2d')!
  const fondo = ([a, b, l, h]: number[], v: string) => {
    x.fillStyle = colore(v)
    x.fillRect(a - 4, b - 4, l + 8, h + 8)
  }
  const scrivi = (t: string, cx: number, cy: number, corpo: number, largo: number) => {
    x.font = `600 ${corpo}px Georgia, 'Times New Roman', serif`
    x.fillText(t, cx, cy, largo)
  }
  x.textAlign = 'center'
  x.textBaseline = 'middle'

  fondo(RIQUADRI.iscrizione, '--tour-marmo')
  x.fillStyle = colore('--tour-incisione')
  scrivi(
    'REX · CAR · ALBERTVS · PERPETVITATI · ET · INCREMENTO · BONARVM · ARTIVM',
    512,
    66,
    40,
    984,
  )
  scrivi('ANNO · MDCCCXXXIII', 512, 134, 40, 500)

  fondo(RIQUADRI.portone, '--tour-legno')
  x.strokeStyle = x.fillStyle = colore('--tour-pietra')
  x.lineWidth = 5
  x.strokeRect(28, 226, 456, 118)
  scrivi('ACCADEMIA ALBERTINA', 256, 264, 38, 420)
  scrivi('DELLE BELLE ARTI', 256, 310, 38, 360)

  fondo(RIQUADRI.targa, '--tour-marmo')
  x.fillStyle = colore('--tour-incisione')
  scrivi('ACCADEMIA', 595, 232, 21, 134)
  scrivi('ALBERTINA DI', 595, 258, 19, 134)
  scrivi('BELLE ARTI', 595, 284, 21, 134)
  scrivi('TORINO', 595, 456, 21, 100)
  x.fillStyle = colore('--tour-coppi')
  x.beginPath()
  x.ellipse(595, 374, 30, 40, 0, 0, Math.PI * 2)
  x.fill()
  x.fillStyle = colore('--tour-incisione')
  x.fillRect(532, 368, 126, 9)
  x.fillStyle = colore('--tour-marmo')
  x.fillRect(590, 350, 10, 48)
  x.fillRect(577, 368, 36, 10)

  fondo(RIQUADRI.civico, '--tour-sasso')
  x.fillStyle = colore('--tour-incisione')
  scrivi('6', 712, 244, 76, 60)

  // Bandiere: Europa, Italia, Accademia
  fondo(RIQUADRI.europa, '--tour-bandiera-blu')
  x.fillStyle = colore('--tour-bandiera-oro')
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const [cx, cy] = [165 + Math.cos(a) * 74, 610 + Math.sin(a) * 74]
    x.beginPath()
    for (let k = 0; k < 10; k++) {
      const [r, b] = [k % 2 ? 6.5 : 16, (k * Math.PI) / 5 - Math.PI / 2]
      x.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r)
    }
    x.fill()
  }
  ;['--tour-bandiera-verde', '--color-surface', '--tour-bandiera-rosso'].forEach((v, i) => {
    x.fillStyle = colore(v)
    x.fillRect(340 + i * 110 - (i ? 0 : 4), 496, 114, 228)
  })
  fondo(RIQUADRI.accademia, '--tour-bandiera-accademia')
  x.fillStyle = colore('--tour-marmo')
  x.beginPath()
  x.arc(845, 610, 88, 0, Math.PI * 2)
  x.fill()
  x.fillStyle = colore('--tour-bandiera-rosso')
  x.fillRect(797, 556, 96, 108)
  x.fillStyle = colore('--color-surface')
  x.fillRect(835, 556, 20, 108)
  x.fillRect(797, 598, 96, 20)

  const t = new THREE.CanvasTexture(tela)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Iscrizioni, targhe e drappi: una sola mesh con una sola immagine. */
export function insegne(c: number, w: number, colore: (v: string) => string) {
  const taglia = (g: Geo, [a, b, l, h]: number[]) => {
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (a + uv.getX(i) * l) / LATO, 1 - (b + (1 - uv.getY(i)) * h) / LATO)
    return g
  }
  const cartello = (r: number[], u: number, y: number, l: number, h: number, z: number) =>
    taglia(new THREE.PlaneGeometry(l, h).translate(c + u, y, w + z), r)
  const pezzi = [
    cartello(RIQUADRI.iscrizione, 0, 8.5, 4.94, 0.92, 0.515),
    cartello(RIQUADRI.portone, 0, 3.72, 2.44, 0.96, 0.02),
    cartello(RIQUADRI.targa, -2.1, 3.3, 0.55, 1.04, S + 0.045),
    cartello(RIQUADRI.targa, 2.1, 3.3, 0.55, 1.04, S + 0.045),
    cartello(RIQUADRI.civico, 2.1, 2.35, 0.24, 0.32, S + 0.02),
  ]
  // Drappi appesi: dall'asta il tessuto cade verso il basso facendo pieghe
  ASTE.forEach((a, i) => {
    const g = new THREE.PlaneGeometry(1, 1, 14, 6)
    const [p, uv] = [g.attributes.position, g.attributes.uv]
    for (let k = 0; k < p.count; k++) {
      const [t, s] = [uv.getX(k), 1 - uv.getY(k)]
      const [x, y, z] = lungoAsta(a, 0.98 - s * 0.36)
      const piega = Math.sin(t * 11 + s * 2.2 + i) * 0.16 * Math.min(1, t * 4)
      const largo = (i === 1 ? 0.75 : 0.62) * Math.sin(Math.min(1, t * 1.15) * 1.5)
      p.setXYZ(
        k,
        c + x - largo + piega * 0.35,
        y - 1.55 * t * (0.55 + 0.45 * t),
        w + z + piega + 0.12 * t,
      )
    }
    g.computeVertexNormals()
    pezzi.push(taglia(g, [RIQUADRI.europa, RIQUADRI.italia, RIQUADRI.accademia][i]))
  })
  const o = new THREE.Mesh(
    mergeGeometries(pezzi),
    new THREE.MeshLambertMaterial({ map: disegna(colore), side: THREE.DoubleSide }),
  )
  pezzi.forEach((g) => g.dispose())
  o.name = 'insegne'
  o.castShadow = o.receiveShadow = true
  return o
}

/* ---------- frontone ---------- */
/** Timpano con cornici a dentelli e stemma sabaudo coronato tra fronde e trofei. */
export function frontone(P: Pezzi, u0: number, u1: number, w: number, base: number) {
  const [c, m, h] = [(u0 + u1) / 2, (u1 - u0) / 2, 6.3]
  P.intonaco.push(
    lastra(
      [
        [u0, base],
        [u1, base],
        [c, base + h],
      ],
      w - 0.3,
      0.3,
    ),
  )
  // Cornici inclinate: gola, dentelli, gocciolatoio e scossalina
  const [lungo, pendio] = [Math.hypot(m, h), Math.atan2(h, m)]
  for (const v of [-1, 1]) {
    const inclina = (g: Geo) => g.rotateZ(-v * pendio).translate(c + (v * m) / 2, base + h / 2, w)
    const listello = (giu: number, alto: number, s: number, dove: Geo[]) =>
      dove.push(
        inclina(new THREE.BoxGeometry(lungo + 0.7, alto, s + 0.2).translate(0, -giu, s / 2 - 0.1)),
      )
    listello(0.92, 0.12, 0.12, P.pietra)
    listello(0.36, 0.2, 0.52, P.pietra)
    listello(0.17, 0.2, 0.7, P.pietra)
    listello(-0.03, 0.22, 0.88, P.pietra)
    listello(-0.17, 0.06, 0.94, P.lamiera)
    listello(0.8, 0.14, 0.2, P.pietra)
    for (let x = -lungo / 2 + 1.6; x < lungo / 2 - 0.2; x += 0.42)
      P.pietra.push(inclina(new THREE.BoxGeometry(0.24, 0.26, 0.42).translate(x, -0.59, 0.2)))
  }
  // Scossalina sulla cornice orizzontale
  P.lamiera.push(
    scatola(u0, base + 0.06, w - 0.1, u1, base + 0.3, w + 0.4),
    scatola(u0 - 0.6, base + 0.06, w - 0.1, u1 + 0.6, base + 0.13, w + 0.9),
  )
  stemma(P, c, base + 0.3, w)
}

function stemma(P: Pezzi, c: number, y: number, w: number) {
  // Campo ad arco ribassato, più scuro dell'intonaco
  const campo = new THREE.Shape()
  campo.moveTo(c - 9, y)
  campo.quadraticCurveTo(c - 4.6, y + 3.1, c, y + 3.3)
  campo.quadraticCurveTo(c + 4.6, y + 3.1, c + 9, y)
  P.pietra.push(
    new THREE.ExtrudeGeometry(campo, {
      depth: 0.08,
      bevelEnabled: false,
      curveSegments: 16,
    }).translate(0, 0, w - 0.03),
  )
  const z = w + 0.05

  // Scudo ovale con la bordura, la croce e i quarti
  const cy = y + 1.4
  const ovale = (g: Geo, k = 1) => g.scale(0.88 * k, 1.12 * k, 1).translate(c, cy, 0)
  P.marmo.push(
    ovale(
      new THREE.CylinderGeometry(1.12, 1.24, 0.4, 28).rotateX(Math.PI / 2).translate(0, 0, z + 0.2),
    ),
    ovale(new THREE.TorusGeometry(1.06, 0.09, 6, 32).translate(0, 0, z + 0.42)),
    scatola(c - 0.13, cy - 0.72, z + 0.4, c + 0.13, cy + 0.72, z + 0.5),
    scatola(c - 0.6, cy - 0.12, z + 0.4, c + 0.6, cy + 0.12, z + 0.5),
  )
  P.pietra.push(ovale(new THREE.CircleGeometry(0.98, 28).translate(0, 0, z + 0.41)))
  for (const [a, b] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ])
    P.marmo.push(
      new THREE.BoxGeometry(0.26, 0.3, 0.09).translate(c + a * 0.38, cy + b * 0.42, z + 0.43),
    )
  for (const v of [-1, 1])
    P.marmo.push(
      new THREE.TorusGeometry(0.17, 0.08, 6, 14).translate(c + v * 0.86, cy + 1.08, z + 0.3),
      new THREE.TorusGeometry(0.13, 0.07, 6, 12).translate(c + v * 0.62, cy - 1.12, z + 0.3),
    )

  // Corona in ferro: cerchio, archi e punte
  const k = cy + 1.42
  const tubo = (p: number[][], r: number) =>
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        p.map(([a, b, d]) => new THREE.Vector3(c + a, k + b, z + 0.45 + d)),
      ),
      10,
      r,
      5,
    )
  P.lamiera.push(
    new THREE.TorusGeometry(0.62, 0.07, 6, 24)
      .rotateX(Math.PI / 2)
      .scale(1, 1, 0.65)
      .translate(c, k, z + 0.45),
  )
  for (const a of [-1, -0.5, 0, 0.5, 1]) {
    const d = 0.4 * Math.sqrt(1 - a * a)
    P.lamiera.push(
      tubo(
        [
          [a * 0.62, 0, d],
          [a * 0.86, 0.42, d * 1.2],
          [a * 0.5, 0.8, d * 0.6],
          [0, 0.72, 0],
        ],
        0.05,
      ),
      new THREE.ConeGeometry(0.07, 0.36, 6).translate(c + a * 0.92, k + 0.62, z + 0.45 + d),
      new THREE.SphereGeometry(0.09, 7, 5).translate(c + a * 0.92, k + 0.84, z + 0.45 + d),
    )
  }
  P.lamiera.push(new THREE.SphereGeometry(0.14, 8, 6).translate(c, k + 0.86, z + 0.45))

  // Fronde di quercia e alloro, specchiate: ramo curvo e foglie a coppie
  let seme = 7
  const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
  const RAMI = [
    [1, 0.5, 1.5, 1.5, 2.3, 2.45],
    [1.1, 0.3, 2, 1.6, 3.4, 2.2],
    [1.3, 0.2, 2.9, 0.9, 4.3, 1.55],
    [2.2, 0.1, 3.3, 0.5, 5, 0.95],
    [5.3, 0.1, 5.6, 0.7, 6.3, 1.15],
    [5.6, 0.1, 6.4, 0.4, 7.4, 0.75],
    [6.9, 0.05, 6.4, 0.5, 5.5, 1.25],
  ]
  for (const v of [-1, 1]) {
    for (const [x0, y0, x1, y1, x2, y2] of RAMI) {
      const ramo = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(c + v * x0, y + y0, z + 0.1),
        new THREE.Vector3(c + v * x1, y + y1, z + 0.35),
        new THREE.Vector3(c + v * x2, y + y2, z + 0.2),
      )
      P.marmo.push(new THREE.TubeGeometry(ramo, 6, 0.06, 5))
      const n = Math.round(ramo.getLength() * 3.4)
      for (let i = 1; i <= n; i++) {
        const [p, d] = [ramo.getPoint(i / n), ramo.getTangent(i / n)]
        const verso = Math.atan2(d.y, d.x)
        for (const lato of i === n ? [0] : [-1, 1]) {
          const [q, l] = [verso + lato * (0.75 + caso() * 0.35), 0.24 + caso() * 0.09]
          P.marmo.push(
            new THREE.OctahedronGeometry(1, 1)
              .scale(l, l * 0.46, 0.1)
              .rotateX(lato * 0.5)
              .rotateZ(q)
              .translate(
                p.x + Math.cos(q) * l * 0.9,
                p.y + Math.sin(q) * l * 0.9,
                p.z + 0.06 + caso() * 0.12,
              ),
          )
        }
      }
    }
    // Trofei: elmo, scudo rotondo e frutti lungo la base
    P.marmo.push(
      new THREE.SphereGeometry(0.46, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)
        .scale(1.15, 1, 0.8)
        .rotateZ(-v * 0.3)
        .translate(c + v * 6, y + 0.12, z + 0.2),
      new THREE.CylinderGeometry(0.62, 0.62, 0.07, 18)
        .scale(1, 1, 0.6)
        .rotateZ(-v * 0.3)
        .translate(c + v * 6, y + 0.14, z + 0.22),
      new THREE.SphereGeometry(0.6, 16, 8)
        .scale(1, 1, 0.4)
        .translate(c + v * 2.5, y + 0.35, z + 0.15),
      new THREE.TorusGeometry(0.6, 0.06, 5, 20).translate(c + v * 2.5, y + 0.35, z + 0.15),
    )
    for (let i = 0; i < 11; i++)
      P.marmo.push(
        new THREE.IcosahedronGeometry(0.13 + caso() * 0.07, 1).translate(
          c + v * (3.7 + i * 0.13 + caso() * 0.1),
          y + 0.12 + caso() * 0.34 * (1 - i / 14),
          z + 0.15 + caso() * 0.15,
        ),
      )
  }
}
