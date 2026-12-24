import * as T from 'three'
import { Atelier, brass, ink } from './atelier'

// Separate tracks for a heavier side curtain and light-filtering voile.
// Model the hem and pleats rather than bending a single screen-space quad.
export function voile(a: Atelier, wall: number, start: number, end: number, orient: number, low: number) {
  const h = a.height - 6.5 - low,
    span = end - start
  const count = Math.max(5, Math.round(span / 5.3))
  const g = new T.PlaneGeometry(1, 1, count * 9, 20)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i)
    const t = (u + 0.5) * Math.PI * 2 * count
    const phase = t + 0.36 * Math.cos(9 * u + 3 * v) + 0.08 * Math.sin(29 * u - 5 * v)
    const wave = Math.sin(phase) + 0.18 * Math.cos(2 * phase)
    p.setXYZ(
      i,
      u * span * (1 + (0.5 - v) * 0.035),
      v * h + 0.26 * Math.cos(t * 1.34),
      wave * (0.56 + 0.45 * (0.5 - v)),
    )
  }
  g.computeVertexNormals()
  g.rotateY(orient).translate(
    orient ? wall : (start + end) / 2,
    low + h / 2 + 1,
    orient ? (start + end) / 2 : wall,
  )
  a.add(g, 0xffffff, 'sheer')
}

function airUnit(a: Atelier, x: number, z: number) {
  const y = a.height - 15
  a.box(x, y, z, 32, 10, 8.2, 0xe5e6df, 'plain', 0.94)
  a.box(x, y - 0.2, z + 3.94, 31.4, 7, 0.9, 0xfefdf6, 'plain', 0.4)
  a.box(x, y - 3.86, z + 3.25, 29, 1.7, 1.9, 0x333534, 'plain', 0.3)
  a.box(x, y - 4.7, z + 3.75, 29, 0.27, 1.76, 0xdfded5, 'plain', 0.08, [-0.26, 0, 0])
  a.box(x, y - 4.09, z + 3.8, 28, 0.13, 1.26, 0xf7f5ec, 'plain', 0.05, [-0.3, 0, 0])
  for (let u = -13; u < 14; u += 2.64) a.box(x + u, y - 3.83, z + 3.58, 0.12, 1.77, 1.29, 0x8c8a86)
  a.box(x, y - 2.14, z + 4.41, 1.87, 0.3, 0.08, 0x777876)
  a.box(x + 12, y - 2.2, z + 4.41, 0.51, 0.2, 0.08, 0xc8ec88, 'lit')
}

export function finishing(a: Atelier) {
  const box = a.box.bind(a)
  const h = a.height
  airUnit(a, 187.5, 34)
  a.place([303, 0, 119], Math.PI, [0.92, 0.93, 0.92], () => airUnit(a, 0, 4.1))
  // Dropped perimeter beams, a curtain pocket, shadow lines and recessed air vents.
  for (const [left, right] of [
    [47, 210],
    [214, 352],
  ]) {
    const mid = (left + right) / 2,
      w = right - left
    box(mid, h - 2.52, 41, w, 5.2, 3.4, 0xfffdf8, 'stone', 0.18)
    box(mid, h - 4.42, 38.9, w, 0.8, 1.25, 0xb9b6a8)
    box(mid, h - 2, 35, w, 4, 10, 0xfefbf5, 'stone')
  }
  for (const x of [56, 343]) {
    box(x, h - 2.6, 88, 3.4, 5.2, 107, 0xfefbf6, 'stone', 0.12)
    box(x, h - 2.56, 184, 3.4, 5.2, 99, 0xfefbf6, 'stone', 0.12)
  }
  box(146, h - 1.9, 151, 101, 3.6, 9.2, 0xf7f6ef, 'stone', 0.16)
  for (const x of [124, 160]) {
    box(x, h - 3.7, 151, 29, 0.25, 3.61, ink)
    for (let i = -1; i <= 1; i++) box(x, h - 4.01, 151 + i, 0.2 + 28, 0.48, 0.31, 0xe0ddcf)
  }
  for (const x of [78, 134, 182]) {
    a.rod([x, h - 0.71, 184], [x, h - 0.16, 184], 1.9, 0xe6e3d9, 2, 'plain', 24)
    a.rod([x, h - 0.74, 184], [x, h - 0.68, 184], 1.31, 0xfdf4ce, 1.31, 'lit', 24)
  }
  // Standard 110 V outlets, rockers, wall controls and a brass door release.
  for (const [x, y, z] of [
    [184, 11, 30],
    [202, 40, 30],
    [96, 36, 238],
    [244, 12, 30],
    [302, 32, 238],
    [346, 34, 238],
  ]) {
    const front = z > 80 ? -1 : 1
    box(x, y, z, 4.12, 2.52, 0.68, 0xfcfcf9, 'plain', 0.16)
    for (const dx of [-0.9, 0.9]) {
      box(x + dx, y, z + front * 0.19, 1.52, 1.86, 0.4, 0xe6e7df, 'plain', 0.18)
      for (const s of [-1, 1]) box(x + dx + 0.25 * s, y, z + front * 0.39, 0.133, 0.57, 0.09, 0x626358)
    }
  }
  box(183, 48, 237, 5.2, 8.6, 1.8, 0xf6f6ef, 'plain', 0.28)
  box(183, 49, 236, 4.2, 2.8, 0.2, 0x233734)
  box(183, 45.6, 236, 1.9, 0.4, 0.18, brass)
  for (const x of [136, 174]) {
    box(x, 6, 236, 1.5, 12, 0.8, 0x81735f, 'metal')
  }
}
