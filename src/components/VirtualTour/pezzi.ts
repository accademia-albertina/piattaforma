import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Strumenti comuni per costruire il palazzo: scatole, sagome, falde e unione per materiale. */
export type Geo = THREE.BufferGeometry
export type Materiali = Record<
  | 'intonaco'
  | 'ocra'
  | 'pietra'
  | 'coppi'
  | 'lamiera'
  | 'vetro'
  | 'legno'
  | 'verde'
  | 'insegna'
  | 'mattone'
  | 'sasso'
  | 'marmo',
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

export type Pezzi = Record<keyof Materiali, Geo[]>
export const vuoti = (): Pezzi => ({
  intonaco: [],
  ocra: [],
  pietra: [],
  coppi: [],
  lamiera: [],
  vetro: [],
  legno: [],
  verde: [],
  insegna: [],
  mattone: [],
  sasso: [],
  marmo: [],
})

export const arco = (l: number, y: number, su: number) => {
  const p = new THREE.Path()
  p.moveTo(-l / 2, y)
  p.lineTo(-l / 2, su - l / 2)
  p.absarc(0, su - l / 2, l / 2, Math.PI, 0, true)
  p.lineTo(l / 2, y)
  p.closePath()
  return p
}
export const sposta = (p: THREE.Path, u: number) =>
  new THREE.Path(p.getPoints(10).map((q) => new THREE.Vector2(q.x + u, q.y)))

/** Mesh di un gruppo di pezzi, una per materiale. */
export function monta(P: Pezzi, M: Materiali, giro = 0) {
  const g = new THREE.Group()
  for (const k in P) {
    const l = P[k as keyof Materiali]
    if (l.length) g.add(solido(l, M[k as keyof Materiali], k !== 'vetro'))
  }
  g.rotation.y = giro
  return g
}
/** Sagoma piena da una lista di punti (u, y), estrusa verso la strada da w per s metri. */
export const lastra = (p: number[][], w: number, s: number): Geo =>
  new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), {
    depth: s,
    bevelEnabled: false,
  }).translate(0, 0, w)
