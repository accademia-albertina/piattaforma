import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Esterni del palazzo: facciate, frontone, tetti, scale del cortile e verde.
 * Assi delle finestre e ingombri vengono dalle piante; le altezze sono stimate dalle foto.
 * Metri, con l'origine all'angolo tra via Accademia Albertina e via Principe Amedeo.
 */
type Geo = THREE.BufferGeometry
export type Materiali = Record<
  'intonaco' | 'ocra' | 'pietra' | 'coppi' | 'lamiera' | 'vetro' | 'legno' | 'verde' | 'insegna',
  THREE.Material
>

/** Unisce più geometrie in una sola mesh: una chiamata di disegno per materiale. */
export function solido(g: Geo[], m: THREE.Material, ombra = true) {
  const pronte = g.map((x) => {
    const n = x.index ? x.toNonIndexed() : x
    if (n !== x) x.dispose()
    n.deleteAttribute('uv')
    return n
  })
  const o = new THREE.Mesh(mergeGeometries(pronte), m)
  pronte.forEach((x) => x.dispose())
  o.castShadow = ombra
  o.receiveShadow = true
  return o
}
/** Scatola tra due angoli opposti. */
export const scatola = (
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
): Geo =>
  new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate(
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
  )
/** Facce da una lista di punti e triangoli, sempre rivolte verso l'alto. */
export function falde(v: number[][], t: number[]): Geo {
  const p: number[] = []
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [v[t[i]], v[t[i + 1]], v[t[i + 2]]]
    const su = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
    p.push(...a, ...(su ? b : c), ...(su ? c : b))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.computeVertexNormals()
  return g
}
/** Tetto a padiglione su un rettangolo. */
export function padiglione(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  y: number,
  h: number,
): Geo {
  const lungo = x1 - x0 > z1 - z0
  const r = Math.min(x1 - x0, z1 - z0) / 2
  const a = [x0 + r, y + h, z0 + r]
  const b = lungo ? [x1 - r, y + h, z0 + r] : [x0 + r, y + h, z1 - r]
  const v = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], a, b]
  return falde(
    v,
    lungo
      ? [0, 4, 5, 0, 5, 1, 1, 5, 2, 2, 5, 4, 2, 4, 3, 3, 4, 0]
      : [0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 3, 5, 4, 3, 4, 0],
  )
}

/* ---------- facciate ---------- */
type Finestra = { y0: number; y1: number; l: number }
/** Finestre dei quattro ordini, dal piano terra al terzo. */
const ORDINI: Finestra[] = [
  { y0: 1.95, y1: 3.95, l: 1.15 },
  { y0: 5.35, y1: 6.75, l: 1.15 },
  { y0: 9.2, y1: 11.5, l: 1.15 },
  { y0: 13.85, y1: 15.7, l: 1.15 },
]
const GRONDA = 17
const FRONTE = [
  -98.7, -95.2, -91.6, -88.1, -83.9, -80.3, -76.8, -73.3, -69.7, -65.5, -61.6, -57.7, -53.9, -50.2,
  -45.9, -42.2, -38.6, -34.8, -30.9, -27, -23.9, -20.4, -16.7, -13.3, -9.7, -5.9, -2.2,
]
/** Portoni ad arco: civici 4, 6 e 8. */
export const PORTONI = [-83.9, -50.2, -16.7]
/** Corpo centrale con il frontone: nove assi attorno al civico 6. */
const CENTRO = [-67.6, -32.8]

type Pezzi = Record<keyof Materiali, Geo[]>
const vuoti = (): Pezzi => ({
  intonaco: [],
  ocra: [],
  pietra: [],
  coppi: [],
  lamiera: [],
  vetro: [],
  legno: [],
  verde: [],
  insegna: [],
})

const arco = (l: number, y: number, su: number) => {
  const p = new THREE.Path()
  p.moveTo(-l / 2, y)
  p.lineTo(-l / 2, su - l / 2)
  p.absarc(0, su - l / 2, l / 2, Math.PI, 0, true)
  p.lineTo(l / 2, y)
  p.closePath()
  return p
}
const sposta = (p: THREE.Path, u: number) =>
  new THREE.Path(p.getPoints(10).map((q) => new THREE.Vector2(q.x + u, q.y)))

/**
 * Un tratto di facciata visto di fronte: u verso destra, y in alto, w verso la strada.
 * `ricca`: cappelli su mensole al piano nobile e inferriate, come su via Accademia Albertina.
 */
function tratto(
  P: Pezzi,
  u0: number,
  u1: number,
  assi: number[],
  portoni: number[],
  w: number,
  muro: 'intonaco' | 'ocra',
  ricca: boolean,
) {
  const alto = new THREE.Shape(
    [
      [u0, 0],
      [u1, 0],
      [u1, GRONDA],
      [u0, GRONDA],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
  )
  const box = (m: keyof Materiali, a: number, y0: number, b: number, y1: number, s: number) =>
    P[m].push(scatola(a, y0, w - 0.05, b, y1, w + s))
  const libero = (u: number, k: number) => k > 1 || !portoni.some((p) => Math.abs(p - u) < 0.8)
  for (const u of assi)
    ORDINI.forEach((f, k) => {
      if (!libero(u, k)) return
      const [a, b] = [u - f.l / 2, u + f.l / 2]
      alto.holes.push(
        new THREE.Path(
          [
            [a, f.y0],
            [a, f.y1],
            [b, f.y1],
            [b, f.y0],
          ].map(([x, y]) => new THREE.Vector2(x, y)),
        ),
      )
      // Telaio e traversi
      const t = w - 0.09
      P.intonaco.push(scatola(u - 0.04, f.y0, t, u + 0.04, f.y1, t + 0.06))
      const n = k === 2 ? 4 : 3
      for (let i = 1; i < n; i++) {
        const y = f.y0 + ((f.y1 - f.y0) * i) / n
        P.intonaco.push(scatola(a, y - 0.03, t, b, y + 0.03, t + 0.06))
      }
      if (k === 0)
        for (let i = 0; i < 5; i++)
          P.lamiera.push(
            scatola(a + 0.1 + i * 0.23, f.y0, w - 0.04, a + 0.14 + i * 0.23, f.y1, w + 0.03),
          )
      if (k < 2) return
      const s = k === 2 ? 0.24 : 0.16
      box('pietra', a - s, f.y0, a, f.y1 + s, 0.1)
      box('pietra', b, f.y0, b + s, f.y1 + s, 0.1)
      box('pietra', a, f.y1, b, f.y1 + s, 0.1)
      if (k === 2 && ricca) {
        box('pietra', a - s, f.y1 + s, b + s, f.y1 + 0.75, 0.08)
        box('pietra', a - 0.5, f.y1 + 0.75, b + 0.5, f.y1 + 0.95, 0.6)
        box('pietra', a - s - 0.12, f.y1 + 0.1, a - s + 0.14, f.y1 + 0.75, 0.38)
        box('pietra', b + s - 0.14, f.y1 + 0.1, b + s + 0.12, f.y1 + 0.75, 0.38)
      }
    })
  for (const u of portoni) alto.holes.push(sposta(arco(2.6, 0.05, 6.1), u))
  P[muro].push(
    new THREE.ExtrudeGeometry(alto, { depth: 0.4, bevelEnabled: false }).translate(0, 0, w - 0.4),
  )
  P.vetro.push(scatola(u0, 0.1, w - 0.14, u1, GRONDA - 0.2, w - 0.08))

  // Bugnato a fasce orizzontali fino al primo piano
  const passo = 0.54
  for (let y = 1.86; y < 8.1; y += passo) {
    const tagli = assi
      .flatMap((u) =>
        ORDINI.slice(0, 2).map((f, k) =>
          libero(u, k) && f.y0 < y + passo - 0.12 && f.y1 > y + 0.06 ? [u - 0.58, u + 0.58] : [],
        ),
      )
      .concat(portoni.map((u) => (y < 7.6 ? [u - 1.9, u + 1.9] : [])))
      .filter((t) => t.length)
      .sort((a, b) => a[0] - b[0])
    let da = u0
    for (const [a, b] of [...tagli, [u1, u1]]) {
      if (a - da > 0.05) box(muro, da, y, a, y + passo - 0.08, 0.09)
      da = Math.max(da, b)
    }
  }
  // Zoccolo e fasce marcapiano, interrotti dai portoni
  let da = u0
  for (const u of [...portoni, u1 + 1.9]) {
    box('ocra', da, 0, u - 1.9, 1.62, 0.1)
    box('pietra', da, 1.62, u - 1.9, 1.8, 0.2)
    da = u + 1.9
  }
  box('pietra', u0, 8.14, u1, 8.4, 0.26)
  box('pietra', u0, 8.86, u1, 9.08, 0.3)
  box('pietra', u0, 13.3, u1, 13.55, 0.24)
  // Cornicione a dentelli
  box('pietra', u0, 16.2, u1, 16.42, 0.18)
  for (let u = u0 + 0.2; u < u1; u += 0.6) box('pietra', u, 16.42, u + 0.32, 16.66, 0.36)
  box('pietra', u0, 16.66, u1, 16.84, 0.62)
  box('pietra', u0, 16.84, u1, GRONDA + 0.06, 0.86)
}

function portale(P: Pezzi, u: number, w: number, grande: boolean) {
  const [l, h, s] = grande ? [5.4, 7.5, 0.95] : [3.8, 7, 0.3]
  const f = new THREE.Shape(
    [
      [-l / 2, 0],
      [l / 2, 0],
      [l / 2, h],
      [-l / 2, h],
    ].map(([x, y]) => new THREE.Vector2(x + u, y)),
  )
  f.holes.push(sposta(arco(2.5, 0.02, 6), u))
  P.pietra.push(
    new THREE.ExtrudeGeometry(f, { depth: s + 0.1, bevelEnabled: false }).translate(0, 0, w - 0.1),
    scatola(u - l / 2 - 0.2, h, w - 0.1, u + l / 2 + 0.2, h + 0.45, w + s + 0.35),
    scatola(u - 1.25, 4.4, w - 0.3, u + 1.25, 4.65, w + s * 0.5),
  )
  P.legno.push(scatola(u - 1.25, 0, w - 0.14, u + 1.25, 4.4, w - 0.03))
  if (!grande) return
  // Balcone sopra il civico 6
  const [y, fuori] = [h + 0.45, w + s + 0.2]
  P.pietra.push(scatola(u - 1.6, y, w, u + 1.6, y + 0.5, fuori))
  for (let i = 0; i <= 18; i++) {
    const x = u - 2.7 + i * 0.3
    P.lamiera.push(scatola(x - 0.02, y, fuori, x + 0.02, y + 1.05, fuori + 0.04))
  }
  P.lamiera.push(scatola(u - 2.7, y + 1.02, fuori - 0.02, u + 2.7, y + 1.08, fuori + 0.06))
}

/** Frontone con lo stemma in rilievo. */
function frontone(P: Pezzi, u0: number, u1: number, w: number) {
  const [c, m, h] = [(u0 + u1) / 2, (u1 - u0) / 2, 6.3]
  const t = new THREE.Shape([
    new THREE.Vector2(u0, GRONDA),
    new THREE.Vector2(u1, GRONDA),
    new THREE.Vector2(c, GRONDA + h),
  ])
  P.intonaco.push(
    new THREE.ExtrudeGeometry(t, { depth: 0.3, bevelEnabled: false }).translate(0, 0, w - 0.3),
  )
  const lungo = Math.hypot(m, h)
  for (const v of [-1, 1])
    for (const [giu, alto, s] of [
      [0.55, 0.3, 0.35],
      [0.05, 0.5, 0.86],
    ])
      P.pietra.push(
        new THREE.BoxGeometry(lungo + 0.7, alto, s + 0.3)
          .rotateZ(-v * Math.atan2(h, m))
          .translate(c + (v * m) / 2, GRONDA + h / 2 - giu, w + s / 2 - 0.15),
      )
  // Stemma reale: scudo coronato tra due leoni, a sagoma
  const rilievo = (l: number[][], giro: number, spessore: number) => {
    const [via, ...resto] = l.map(([x, y]) => new THREE.Vector2(c + giro * x, GRONDA + y))
    const f = new THREE.Shape().moveTo(via.x, via.y) as THREE.Shape
    f.splineThru(resto)
    P.pietra.push(
      new THREE.ExtrudeGeometry(f, { depth: spessore, bevelEnabled: false }).translate(0, 0, w),
    )
  }
  const scudo = new THREE.Shape()
  scudo.moveTo(c - 0.9, GRONDA + 3.4)
  scudo.lineTo(c + 0.9, GRONDA + 3.4)
  scudo.lineTo(c + 0.9, GRONDA + 2)
  scudo.quadraticCurveTo(c + 0.8, GRONDA + 1.2, c, GRONDA + 0.8)
  scudo.quadraticCurveTo(c - 0.8, GRONDA + 1.2, c - 0.9, GRONDA + 2)
  scudo.closePath()
  P.pietra.push(
    new THREE.ExtrudeGeometry(scudo, { depth: 0.4, bevelEnabled: false }).translate(0, 0, w),
  )
  const corona = [-0.75, -0.95, -0.5, -0.3, 0, 0.3, 0.5, 0.95, 0.75].map(
    (x, i) => new THREE.Vector2(c + x, GRONDA + [3.6, 4.5, 4.1, 4.75, 4.2, 4.75, 4.1, 4.5, 3.6][i]),
  )
  P.pietra.push(
    new THREE.ExtrudeGeometry(new THREE.Shape(corona), {
      depth: 0.35,
      bevelEnabled: false,
    }).translate(0, 0, w),
  )
  const leone = [
    [1.1, 0.7],
    [1.1, 2.2],
    [1.35, 2.9],
    [1.3, 3.5],
    [1.8, 3.8],
    [2.4, 3.4],
    [2.5, 2.8],
    [3, 2],
    [3.6, 1.7],
    [4.1, 2.1],
    [4.4, 1.8],
    [3.9, 1.2],
    [4.9, 1.1],
    [5.8, 0.8],
    [6.3, 0.45],
    [4, 0.4],
    [1.1, 0.7],
  ]
  rilievo(leone, 1, 0.28)
  rilievo(leone, -1, 0.28)
}

/** Torre-scala metallica sul cortile. */
function scala(P: Pezzi, x0: number, z0: number, x1: number, z1: number, su: number) {
  for (const x of [x0, x1])
    for (const z of [z0, z1]) P.lamiera.push(scatola(x - 0.08, 0, z - 0.08, x + 0.08, su, z + 0.08))
  for (let y = 2.1; y < su - 1; y += 2.1) {
    P.lamiera.push(scatola(x0, y - 0.1, z0, x1, y, z1))
    for (const a of [0.55, 1.05]) {
      P.lamiera.push(
        scatola(x0, y + a, z1 - 0.03, x1, y + a + 0.05, z1 + 0.03),
        scatola(x0 - 0.03, y + a, z0, x0 + 0.03, y + a + 0.05, z1),
        scatola(x1 - 0.03, y + a, z0, x1 + 0.03, y + a + 0.05, z1),
      )
    }
  }
  P.lamiera.push(scatola(x0 - 0.4, su, z0 - 0.4, x1 + 0.4, su + 0.12, z1 + 0.4))
}

/** Tutto ciò che si vede solo da fuori. I tetti sono separati: spariscono aprendo un piano. */
export function creaPalazzo(M: Materiali, latoAmedeo: number[], rotonda: [number, number, number]) {
  const fronte = vuoti()
  const u = (x: number) => -x
  const zona = (a: number, b: number) =>
    [FRONTE, PORTONI].map((l) => l.filter((x) => x > a && x < b).map(u))
  const [c0, c1] = CENTRO
  // Guardando il palazzo dalla strada, via Principe Amedeo resta a destra: u cresce verso via Po
  for (const [a, b, w, m] of [
    [-101.9, c0, 0.15, 'intonaco'],
    [c0, c1, 0.45, 'intonaco'],
    [c1, 0.2, 0.15, 'ocra'],
  ] as const) {
    const [assi, porte] = zona(a, b)
    tratto(fronte, u(b), u(a), assi, porte, w, m, true)
  }
  PORTONI.forEach((x, i) => portale(fronte, u(x), i === 1 ? 0.45 : 0.15, i === 1))
  frontone(fronte, u(c1), u(c0), 0.45)
  // Stendardo della Pinacoteca
  fronte.insegna.push(scatola(31.4, 9.2, 0.5, 31.5, 13, 1.7))

  const lato = vuoti()
  tratto(
    lato,
    -45.2,
    0,
    latoAmedeo.map((z) => -z),
    [],
    0.15,
    'ocra',
    false,
  )

  const palazzo = new THREE.Group()
  const monta = (P: Pezzi, giro: number) => {
    const g = new THREE.Group()
    for (const k in P) {
      const l = P[k as keyof Materiali]
      if (l.length) g.add(solido(l, M[k as keyof Materiali], k !== 'vetro'))
    }
    g.rotation.y = giro
    return g
  }
  palazzo.add(monta(fronte, Math.PI), monta(lato, Math.PI / 2))

  const cortile = vuoti()
  scala(cortile, -73.3, 15, -70.6, 17.7, 20.6)
  scala(cortile, -31.8, 14.4, -29.2, 17.4, 17.4)
  // Quarto piano sul cortile: finestre a passo regolare sotto la gronda
  for (const [a, b] of [
    [-101.6, -65],
    [-51.4, -14.9],
  ]) {
    cortile.vetro.push(scatola(a, GRONDA, 13, b, 20.2, 13.6))
    cortile.intonaco.push(
      scatola(a, GRONDA, 13.5, b, 17.9, 13.95),
      scatola(a, 19.6, 13.5, b, 20.3, 13.95),
    )
    const n = Math.round((b - a) / 3.6)
    const passo = (b - a) / n
    for (let i = 0; i <= n; i++) {
      const x = a + i * passo
      cortile.intonaco.push(
        scatola(Math.max(a, x - 1.05), 17.9, 13.5, Math.min(b, x + 1.05), 19.6, 13.95),
      )
    }
  }
  // Fasce e cornicione della Rotonda
  const [rx, rz, r] = rotonda
  const anello = (y: number, h: number, s: number) =>
    new THREE.LatheGeometry(
      [
        [r - 0.2, y],
        [r + s, y],
        [r + s, y + h],
        [r - 0.2, y + h],
      ].map(([x, a]) => new THREE.Vector2(x, a)),
      96,
    ).translate(rx, 0, rz)
  cortile.pietra.push(anello(4.7, 0.25, 0.2), anello(10.2, 0.3, 0.3), anello(13.8, 0.45, 0.6))
  palazzo.add(monta(cortile, 0))

  // Tetti: su via Accademia la falda parte sopra il terzo piano, verso il cortile sopra il quarto
  const tetti = new THREE.Group()
  const [x0, x1] = [-102.2, 0.5]
  const [g, colmo, retro] = [GRONDA + 0.1, 20.9, 20.3]
  const [cx, ca] = [(c0 + c1) / 2, GRONDA + 6.7]
  tetti.add(
    solido(
      [
        falde(
          [
            [x0, g, -0.8],
            [x1, g, -0.8],
            [x0, colmo, 7],
            [x1, colmo, 7],
            [x0, retro, 14.4],
            [x1, retro, 14.4],
          ],
          [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5],
        ),
        // Tetto a capanna dietro il frontone
        falde(
          [
            [c0 - 0.6, g, -1.15],
            [cx, ca, -1.15],
            [c1 + 0.6, g, -1.15],
            [c0 - 0.6, g, 14.3],
            [cx, ca, 7.5],
            [c1 + 0.6, g, 14.3],
          ],
          [0, 1, 4, 0, 4, 3, 2, 4, 1, 2, 5, 4, 3, 4, 5],
        ),
        padiglione(-14.8, 9, 0.6, 45.6, retro, 2.7),
        padiglione(-64.8, 9, -51.6, 19.2, retro, 2.2),
        padiglione(-52.2, 11, -31.9, 20, GRONDA, 2),
        padiglione(-107, 7.2, -100, 14.5, GRONDA + 0.05, 1.8),
      ],
      M.coppi,
    ),
    // Testate ai due capi
    solido(
      [-101.8, -0.1].map((x) => {
        const s = new THREE.Shape(
          [
            [0, GRONDA],
            [0, g + 0.35],
            [7, colmo - 0.05],
            [14, retro],
            [14, GRONDA],
          ].map(([z, y]) => new THREE.Vector2(-z, y)),
        )
        return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false })
          .rotateY(Math.PI / 2)
          .translate(x, 0, 0)
      }),
      M.ocra,
    ),
  )
  const cupola = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [r + 0.7, 14.2],
        [r + 0.7, 14.4],
        [r - 1.6, 14.9],
        [r - 1.6, 15.3],
        [5, 17.5],
        [0.01, 17.9],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      72,
    ),
    M.lamiera,
  )
  cupola.position.set(rx, 0, rz)
  cupola.castShadow = cupola.receiveShadow = true

  // Alberi del giardino attorno alla Rotonda, posizioni indicative dalle foto
  const chiome: Geo[] = []
  const alberi = [
    [-60, 47, 3.1],
    [-62, 54, 2.8],
    [-59, 61, 3.3],
    [-55, 39, 1.8],
    [-50, 35, 1.5],
    [-45, 32.5, 1.7],
    [-39, 31.8, 1.4],
    [-33, 32.2, 1.8],
    [-27, 34, 1.5],
    [-22.5, 38, 1.7],
  ]
  for (const [x, z, q] of alberi)
    chiome.push(
      new THREE.IcosahedronGeometry(q, 1).translate(x, q * 1.75, z),
      new THREE.IcosahedronGeometry(q * 0.7, 1).translate(x + q * 0.6, q * 1.4, z + q * 0.3),
    )
  palazzo.add(solido(chiome, M.verde))
  return { palazzo, tetti, cupola }
}
