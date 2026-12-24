import * as T from 'three'
import { Atelier, brass, ink, paper, type Point } from './atelier'

const greens = [0x698038, 0x455d34, 0x637c31, 0x314932]
const bindings = [0xb87442, 0xa29374, 0xffeed8, 0x989d82, 0x303030, 0xd4ccb1]
export function books(
  a: Atelier,
  x: number,
  y: number,
  z: number,
  count: number,
  side: boolean,
  upright = false,
) {
  for (let i = 0; i < count; i++) {
    const c = bindings[Math.floor(a.random() * bindings.length)]
    const width = 4 + a.random() * 2.7,
      height = 6 + a.random() * 3
    const shift = i * 0.82
    const dx = x + (side ? 0 : shift),
      dz = z + (side ? shift : 0)
    if (upright) {
      a.box(dx, y + height / 2, dz, side ? width : 0.78, height, side ? 0.78 : width, c)
      for (const j of [height - 0.85, 1.2])
        a.box(dx, y + j, dz, side ? width + 0.04 : 0.79, 0.16, side ? 0.79 : width + 0.04, brass)
    } else {
      const tilt: Point = [0, 0.2 - a.random() * 0.43, 0]
      a.box(x, y + shift + 0.38, z, height, 0.72, width, paper, 'plain', 0.05, tilt)
      a.box(x, y + shift + 0.77, z, height + 0.14, 0.1, width + 0.1, c, 'plain', 0, tilt)
    }
  }
}

export function bowl(a: Atelier, x: number, y: number, z: number, r: number, color: number) {
  const curve = [
    [0, 0],
    [0.35, 0],
    [0.36, 0.09],
    [0.58, 0.17],
    [0.8, 0.36],
    [0.95, 0.61],
    [1, 0.77],
    [0.92, 0.76],
    [0.83, 0.58],
    [0.64, 0.38],
    [0.42, 0.25],
    [0, 0.22],
  ]
  const g = new T.LatheGeometry(
    curve.map(([u, v]) => new T.Vector2(u * r, v * r)),
    24,
  )
  a.add(g.translate(x, y, z), color, 'stone', 1, [[r * 5, r * 2]])
}

function leaf(a: Atelier, at: Point, length: number, width: number, yaw: number, pitch: number, k: number) {
  const g = new T.PlaneGeometry(1, 1, 4, 8)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2,
      v = p.getY(i) + 0.5
    const profile = Math.pow(Math.max(0, Math.sin(v * Math.PI)), 0.7)
    const x = width * u * profile * (1 + 0.055 * Math.sin(v * 11 + k))
    const y =
      length * (Math.sin(v * Math.PI * 0.87) * 0.24 - 0.17 * v) +
      Math.abs(x) * 0.34 +
      x * 0.27 * Math.sin(v * 4 + k)
    p.setXYZ(i, x, y, length * v)
  }
  g.computeVertexNormals()
  g.rotateX(pitch)
    .rotateY(yaw)
    .translate(...at)
  a.add(g, greens[k % greens.length], 'leaf', 1, [[width * 2, length]])
}

export function foliage(a: Atelier, x: number, y: number, z: number, size: number, flowers = false) {
  const r = size * (flowers ? 0.118 : 0.15)
  const pot = flowers ? 0x846550 : 0xe9e4d5
  const shape = flowers
    ? [
        [0.1, 0],
        [0.78, 0.03],
        [0.96, 0.34],
        [1, 0.88],
        [0.96, 1.19],
        [0.43, 1.51],
        [0.31, 1.79],
        [0.31, 2],
        [0.25, 2.05],
        [0.21, 1.73],
      ]
    : [
        [0.1, 0],
        [0.66, 0.05],
        [0.81, 0.21],
        [0.96, 1.32],
        [0.94, 1.36],
        [0.87, 1.38],
        [0.84, 1.17],
      ]
  const vase = new T.LatheGeometry(
    shape.map(([u, v]) => new T.Vector2(u * r, v * r)),
    28,
  )
  a.add(vase.translate(x, y, z), pot, 'stone', 0.7, [[r * 5, r * 2]])
  if (!flowers) a.rod([x, y + 1.1 * r, z], [x, y + 1.21 * r, z], r * 0.86, 0x443a2d)
  const shoots = flowers ? 6 : 7
  for (let i = 0; i < shoots; i++) {
    const theta = 2.4 * i + 1.7
    const s = Math.sin(theta),
      c = Math.cos(theta)
    const top = size * (1 - i * 0.069 + a.random() * 0.13)
    const spread = size * (0.13 + (0.33 * i) / shoots)
    const peak: Point = [x + spread * s, y + top, z + spread * c]
    const mid: Point = [x + s * r * 0.16, y + top * 0.59, z + c * r * 0.16]
    a.rod([x, y + r, z], mid, size * 0.0068, 0x534328, size * 0.0051, 'plain', 6)
    a.rod(mid, peak, size * 0.0052, 0x605331, size * 0.003, 'plain', 5)
    const count = flowers ? 5 : 7
    for (let j = 0; j < count; j++) {
      const t = 1 - j / (count + 1)
      const at: Point = [
        mid[0] + (peak[0] - mid[0]) * t,
        mid[1] + (peak[1] - mid[1]) * t,
        mid[2] + (peak[2] - mid[2]) * t,
      ]
      const yaw = theta + (j % 2 ? 1 : -1) * (0.43 + a.random() * 1.25)
      const length = size * (flowers ? 0.125 : 0.24) * (0.58 + a.random() * 0.6)
      leaf(
        a,
        at,
        length,
        length * (flowers ? 0.138 : 0.232),
        yaw,
        (j - 1.6) * 0.19 + a.random() * 0.1,
        i * 4 + j,
      )
      if (flowers && j < 2) {
        const m = length * 0.18
        a.ball(at[0], at[1], at[2], m, m * 0.74, m, i % 3 ? 0xe4d2a4 : 0xc67e5d)
      }
    }
  }
}

export function lantern(a: Atelier, x: number, y: number, z: number, radius: number, pendant = false) {
  if (pendant) a.rod([x, y, z], [x, a.height, z], 0.16, ink)
  else {
    const base = y < 45 ? 14 : 0
    a.rod([x, base, z], [x, base + 0.85, z], radius * 0.69, ink, radius * 0.69, 'plain', 28)
    a.rod([x, base, z], [x, y, z], 0.36, brass)
  }
  const flat = pendant ? 0.61 : 0.86
  a.ball(x, y, z, radius, flat * radius, radius, 0xffe7b7, 'lit')
  for (let i = -10; i <= 10; i++) {
    const r = Math.sqrt(1 - (i / 11) ** 2) * radius
    const hoop = new T.TorusGeometry(r, 0.068, 4, 26)
    a.add(hoop.rotateX(Math.PI / 2).translate(x, y + (radius * flat * i) / 11, z), 0xf5d8aa, 'lit')
  }
  a.rod([x, y + radius * flat - 0.2, z], [x, y + radius * flat + 0.25, z], radius * 0.22, brass)
}

export function chair(a: Atelier, x: number, z: number, back: number) {
  const wood = a.east ? 0xad9276 : 0xac8f78
  const bz = z + back * 4.65
  for (const dx of [-5.4, 5.4]) {
    for (const dz of [-4.25, 4.25])
      a.rod([x + dx * 1.15, 0.1, z + dz * 1.25], [x + dx, 15, z + dz], 0.57, wood, 0.91, 'wood')
    a.rod([x + dx, 14.7, bz], [x + dx, 29, bz + back * 2.8], 0.74, wood, 0.58, 'wood')
  }
  a.box(x, 14.7, z, 13.1, 1.85, 11.9, wood, 'wood', 0.8)
  a.box(x, 15.65, z, 11.8, 0.88, 10.7, 0xd4b58e, 'cloth', 0.4)
  for (const dx of [-3, -1.5, 0, 1.5, 3])
    a.rod([x + dx, 15.2, bz], [x + dx * 1.1, 28.9, bz + back * 3.7], 0.28, wood)
  const top = new T.CatmullRomCurve3(
    Array.from(
      { length: 11 },
      (_, i) =>
        new T.Vector3(
          x + (i - 5) * 1.32,
          29.3 - (i - 5) ** 2 * 0.046,
          bz + back * (3.6 - 0.057 * (i - 5) ** 2),
        ),
    ),
  )
  a.add(new T.TubeGeometry(top, 16, 0.94, 10, false), wood, 'wood', 0.48, [[14, 6]])
}
