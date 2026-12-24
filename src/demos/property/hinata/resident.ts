import { type Atelier, brass, ink, paper } from './atelier'
import { books, bowl, lantern } from './details'
import { centre, doors, fixtures, type Rect } from './dimensions'

export function entry(a: Atelier, opening: number) {
  const box = a.box.bind(a)
  const { left, right } = doors.entry
  const mid = (left + right) * 0.5
  const timber = a.east ? 0xa88668 : 0xdcb380
  // A darker, washable tile at the threshold. Keep the sweep of the inward
  // opening front door clear, including its lever and the return panel.
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++)
      box(139.25 + 17.4 * i, 0.06, 210.75 + 17.4 * j, 17.29, 0.44, 17.29, 0xbeb8aa, 'stone', 0.05)
  box(156.65, 0.21, 201.8, 52.5, 0.28, 0.43, brass, 'metal')
  box(mid, opening / 2, 237.2, right - left - 1, opening - 1, 1.7, 0x433a34, 'plain', 0.12)
  box(mid, opening / 2, 236.31, right - left - 2.3, opening - 2.25, 0.51, timber, 'wood', 0.11)
  box(mid - 8, opening / 2, 235.97, 0.43, opening - 2, 0.32, ink)
  box(mid - 11, opening / 2, 235.96, 0.12, opening - 2, 0.34, brass, 'metal')
  box(left + 4, opening * 0.47, 235.7, 2.6, 9.3, 0.85, ink, 'plain', 0.34)
  for (const y of [opening * 0.47 + 2.5, opening * 0.47 - 1]) {
    a.rod([left + 4, y, 235.51], [left + 4, y, 234], 0.73, brass, 0.68, 'metal')
  }
  box(left + 5.7, opening * 0.47 - 1, 233.94, 5, 0.78, 0.91, brass, 'metal', 0.23)
  a.rod([mid, opening * 0.72, 236], [mid, opening * 0.72, 235.57], 0.48, ink, 0.5, 'metal', 24)
  for (const x of [left, right]) box(x, opening / 2, 237.39, 1.37, opening, 2.7, 0x605448, 'wood', 0.12)
  for (const y of [11, opening - 11])
    a.rod([right - 1, y, 235.6], [right - 1, y + 3.86, 235.6], 0.39, 0x60615f, 0.39, 'metal')
  // Floating shoe cabinet, a shallow drop zone, and a soft strip under the wall units.
  const { x, z, w, d } = centre(fixtures.east.entryStorage)
  for (const [level, height] of [
    [19, 26],
    [a.height - 14, 28],
  ]) {
    box(x, level, z, w, height, d, 0xc5b29c, 'wood', 0.22)
    for (const i of [-1, 1])
      box(x - w / 2 - 0.31, level, z + i * d * 0.25, 0.91, height - 0.18, d / 2 - 0.2, paper, 'wood', 0.12)
  }
  box(x, 32, z, w + 1, 1.21, d + 0.54, 0xf1e8dc, 'stone', 0.12)
  box(x - 2, a.height - 28.1, z, 0.83, 0.19, d - 1, 0xffdfa3, 'lit')
  box(x - 1, 5.81, z, 0.64, 0.3, d - 1, 0xffdd9c, 'lit')
  bowl(a, x - 1, 32.7, z - 7, 3.02, 0x8b7767)
  box(x, 32.84, z + 6, 4.6, 0.28, 7.9, 0xa37650, 'cloth', 0.13, [0, 0.33, 0])
  for (const s of [-1, 1]) {
    a.ball(x - 1, 0.87, z + 3.2 * s, 5.3, 0.55, 1.7, 0xbfaa94, 'cloth')
    a.ball(x + 0.83, 1.59, z + 3.2 * s, 2.36, 1.19, 1.73, 0xddd2be, 'cloth')
  }
  // Small wall hooks, emergency panel and ventilation louvres.
  for (const u of [172, 180, 188]) {
    a.rod([194, 52, u], [196, 52, u], 0.53, brass, 0.46, 'metal')
    a.rod([194, 51.7, u], [194, 53.5, u], 0.44, brass, 0.44, 'metal')
  }
  box(196, 49, 178, 1, 5, 2.8, 0xf1ede4, 'plain', 0.16)
}

export function ceiling(a: Atelier) {
  const box = a.box.bind(a)
  const h = a.height
  box(275, h - 3.3, 140, 154, 6.82, 34, 0xece8e0, 'stone')
  for (const [x, z] of [
    [225, 140],
    [289, 140],
    [338, 140],
    [167, 212],
    [227, 219],
    [280, 198],
    [253, 59],
    [251, 96],
  ]) {
    const y = z === 140 ? h - 6.8 : h - 0.42
    a.rod([x, y - 0.38, z], [x, y + 0.14, z], 1.92, 0x897f70, 1.97, 'plain', 24)
    a.rod([x, y - 0.47, z], [x, y - 0.35, z], 1.53, 0xffeed2, 1.53, 'lit', 24)
  }
  // A timber reveal framing the end of the passage and a small abstract print.
  box(351.34, 49, 140, 1.16, 29, 22, 0xb99271, 'wood', 0.18)
  box(350.68, 49, 140, 0.41, 27.8, 20.8, paper, 'stone')
  box(350.4, 49, 140, 0.23, 21, 15, 0x7c8a7a, 'cloth')
  a.rod([350.19, 52, 141], [350.36, 52, 141], 4.75, 0xe6c18f, 4.75, 'stone', 32)
  box(350.17, 45, 140, 0.23, 3, 15, 0x445a55, 'cloth')
  for (const x of [215, 233, 304]) {
    const side = x === 233 ? -1 : 1
    const z = side === 1 ? 156.7 : 123.3
    box(x, 40, z, 3.12, 4.61, 0.88, paper, 'plain', 0.12)
    for (const dy of [39, 40, 41]) box(x, dy, z - 0.4 * side, 2.35, 0.93, 0.21, 0xeae6e3, 'plain', 0.12)
  }
}

export function closetDoors(a: Atelier, rect: Rect) {
  const box = a.box.bind(a)
  const { x, z, w, d } = centre(rect),
    height = a.height
  const timber = a.east ? 0xe3c39f : 0xf1cfaa
  box(x, height * 0.5, z, w - 1, height - 0.08, d, 0x7d6958, 'wood')
  for (const dir of [-1, 1]) {
    const mid = z + (dir * d) / 4
    const front = x + w * 0.5 + dir * 0.26
    box(
      front,
      height * 0.5,
      mid,
      0.92,
      height - 2.81,
      d * 0.5 - 0.26,
      dir > 0 ? 0xf9f7ef : 0xeee8df,
      'stone',
      0.15,
    )
    for (const edge of [-1, 1])
      box(
        front + 0.49,
        height * 0.5,
        mid + edge * (d / 4 - 0.68),
        0.21,
        height - 2.84,
        0.61,
        timber,
        'wood',
        0.06,
      )
    // Inset finger pulls and the meeting stile of a pair of tracked sliders.
    box(front + 0.43, 34, mid - dir * (d * 0.25 - 2.5), 0.62, 10.14, 1.14, 0x625440, 'metal', 0.21)
    box(front + 0.83, 34, mid - dir * (d * 0.25 - 2.5), 0.3, 9.62, 0.5, timber, 'wood', 0.12)
    box(x, height * 0.5, z + dir * (d * 0.5 - 0.4), w + 0.3, height, 0.78, timber, 'wood', 0.12)
  }
  for (const y of [0.76, height - 0.76]) box(x + w * 0.5, y, z, 2.7, 1.42, d, timber, 'wood')
  for (const y of [1.51, height - 1.51]) box(x + w * 0.5, y, z, 2.34, 0.18, d, ink, 'metal')
}

export function headboard(a: Atelier, bed: Rect, single: boolean) {
  const box = a.box.bind(a)
  const { z, d } = centre(bed)
  const h = a.height
  const timber = a.east ? 0xd3ae8c : 0xf7d9bb
  const accent = a.east ? 0xf0ebe2 : 0xc5c5af
  const length = single ? d + 5 : 86
  // The padded headboard is anchored to the blind exterior wall, not the window.
  box(351.2, 19, z, 1.57, 38, length, timber, 'wood', 0.1)
  box(350.38, 38.21, z, 3.1, 0.67, length + 0.3, timber, 'wood', 0.12)
  box(349.79, 38.67, z, 0.68, 0.25, length - 2, 0xffdb9f, 'lit')
  for (const i of [-1, 1]) box(347.65, 22, z + i * d * 0.25, 1.64, 21, d * 0.5 - 0.22, accent, 'cloth', 0.71)
  if (single) {
    box(351.5, 57, 220, 1, 19, 15, timber, 'wood', 0.13)
    box(350.99, 57, 220, 0.12, 17.6, 13.6, paper, 'stone')
    box(350.9, 57, 220, 0.1, 12, 9.4, 0x667a86, 'cloth')
    a.rod([350.83, 58, 221], [350.91, 58, 221], 3.3, 0xf0d1a4, 3.3, 'plain', 32)
    return
  }
  // Two wall panels and a narrow indirect light trough conceal the wiring.
  box(351.68, (h + 39) / 2, z, 0.65, h - 39, length, accent, 'stone')
  for (const s of [-1, 1]) {
    const u = z + s * 31
    for (let j = 0; j < 7; j++)
      box(350.96, (h + 39) / 2, u + s * (j * 1.49), 1.22, h - 39, 1.26, timber, 'wood', 0.13)
  }
  box(344, h - 2, 75, 15.7, 4.31, 89, paper, 'stone')
  box(336.6, h - 3.51, 75, 1.37, 3.82, 89, 0xe9e1d5, 'stone', 0.06)
  box(339, h - 4.26, 75, 3, 0.21, 81, 0xffefd3, 'lit')
  const side = centre(fixtures.east.side)
  box(side.x, 7, side.z, side.w, 14, side.d, 0xd6baa0, 'wood', 0.45)
  box(side.x - side.w / 2, 10, side.z, 1.05, 6, side.d - 0.47, 0xe5d9bf, 'wood', 0.23)
  lantern(a, side.x, 24.5, side.z, 4.43)
  books(a, 349.8, 38.85, 96, 3, true)
  // Flat switches in a metal double frame at pillow height.
  box(350.11, 24, 111, 0.76, 3.16, 6.24, 0xb68f63, 'metal', 0.22)
  for (const u of [109.62, 112.38]) box(349.68, 24, u, 0.24, 2.57, 2.4, paper, 'plain', 0.19)
}
