import { quiltGrid, thread } from './thread'
import { centre, dining, fixtures, type Rect } from './dimensions'
import { headboard, closetDoors } from './resident'
import { bathroom, cooking, livingDetails, study } from './objects'
import * as T from 'three'
import { Atelier, brass, ink, paper, taupe, type Point } from './atelier'
import { books, bowl, chair, foliage, lantern } from './details'

// Cloth swells in the middle and puckers close to the stitched edges.
function cushion(
  a: Atelier,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  tilt: number,
  onBed = false,
) {
  const geometry = new T.SphereGeometry(1, 48, 34)
  const p = geometry.attributes.position
  const puff = (n: number) => Math.sign(n) * Math.abs(n) ** (onBed ? 0.56 : 0.41)
  const lean = onBed ? (z < 0 ? 0.035 : -0.043) : 0
  for (let i = 0; i < p.count; i++) {
    const u = puff(p.getX(i)),
      v = puff(p.getY(i)),
      q = puff(p.getZ(i))
    const tension = Math.pow(Math.max(Math.abs(q), Math.abs(v)), 4)
    const tuck = Math.sin(q * 22 + v * 19) * Math.max(0, Math.abs(q * v) - 0.42)
    const crease = Math.sin((v + 0.1 * q) * 31) * 0.042 + Math.cos((q + v * 0.13) * 24) * 0.039
    // The seam pulls in the corners while the filling bulges at the centre.
    const compress = onBed ? Math.abs(v * q) ** 2 : 0
    const ridge = onBed ? Math.sin(q * 6 + z * 0.3) * v * v * 0.31 : 0
    p.setXYZ(
      i,
      w * (u * (0.5 - 0.14 * compress) + tuck * 0.11 + crease * tension),
      h * v * (0.5 - 0.05 * compress) - u * u * 0.36 + ridge,
      d * q * (0.5 - 0.04 * compress) + 0.38 * Math.sin(v * 3),
    )
  }
  geometry.computeVertexNormals()
  if (lean) geometry.rotateX(lean)
  const repeat = onBed ? 1 : 3.2
  const fabric = a.add(geometry.rotateZ(tilt).translate(x, y, z), color, 'cloth', repeat, [
    [d * 2 + w * 2, h * 1.4],
  ])
  if (onBed) a.finishing.push(() => thread(fabric, 'pillow'))
}

function throwCloth(
  a: Atelier,
  x: number,
  y: number,
  z: number,
  width: number,
  reach: number,
  drop: number,
  color: number,
) {
  const g = new T.PlaneGeometry(1, 1, 46, 45)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)
    const distance = (0.5 - p.getY(i)) * (reach + drop)
    const fold =
      Math.cos(u * 22 + distance * 0.27) +
      0.5 * Math.sin(u * 52 + distance * 0.18) +
      0.47 * Math.cos(u * 34 - distance * 0.25)
    const side = Math.min(reach, distance)
    const hanging = Math.max(0, distance - reach)
    p.setXYZ(
      i,
      x + side + (hanging > 0 ? fold * 0.42 : 0),
      y - hanging + (hanging > 0 ? 0.28 * Math.sin(u * 13) : fold * 0.45),
      z - u * width + 0.91 * Math.sin(distance * 0.31) + 0.19 * u * distance,
    )
  }
  g.computeVertexNormals()
  a.add(g, color, 'cloth', 2.7, [[width, reach + drop]])
  for (let i = 0; i < 30; i++) {
    const u = i / 29 - 0.5
    const dz = z - u * (width - 0.19 * (reach + drop)) + 0.91 * Math.sin((reach + drop) * 0.31)
    a.rod(
      [x + reach, y - drop + 0.2, dz],
      [x + reach + a.random() * 0.7, y - drop - 1.8, dz],
      0.085,
      color,
      0.08,
      'cloth',
      4,
    )
  }
}

export function living(a: Atelier) {
  const box = a.box.bind(a)
  const sofa = a.east ? 0xf4efea : 0x888963
  const dark = a.east ? 0xe4d6c6 : 0xaf8b6c
  // Flat woven rug and a three-piece low modular sofa.
  box(110, 0.37, 96, 77, 0.69, 91, 0xf8edde, 'cloth', 0.2)
  for (const x of [73, 74, 146, 147]) box(x, 0.744, 96, 0.31, 0.07, 89, 0xad8759)
  a.place([3.5, 0, 0], 0, [1, 1, 1], () => {
    box(63, 1.6, 86, 21, 2.4, 77, 0x947459, 'wood')
    box(64, 6.1, 86, 27, 8.5, 85, sofa, 'cloth', 2)
    box(53.5, 17.5, 86, 8, 21, 83, sofa, 'cloth', 3)
    for (const z of [46, 126]) box(64, 14, z, 27, 13, 6.6, sofa, 'cloth', 2.1)
    for (const z of [61.5, 86, 110.5]) {
      box(66, 11.5, z, 22.8, 6.7, 24.3, sofa, 'cloth', 2.5)
      cushion(a, 58.9, 22, z, 9.1, 20.4, 26.5, sofa, 0.19)
    }
    cushion(a, 63, 20, 109, 7.8, 15.7, 17, a.east ? 0xbb7649 : 0xc89865, 0.4)
    cushion(a, 64, 21, 64, 8.1, 16.4, 17, a.east ? 0xe9d4ac : 0xffedd3, 0.26)
    throwCloth(a, 63.7, 15.9, 84, 17.6, 14.6, 11, a.east ? 0xaf936f : 0xbaa990)
  })
  box(106, 13.9, 91, 30, 2.4, 50, dark, 'wood', 1.1)
  for (const x of [95, 117])
    for (const z of [71, 111]) {
      a.rod([x, 0.65, z], [x + (106 - x) * 0.17, 13.6, z + (91 - z) * 0.12], 1.05, dark, 1.71, 'wood')
    }
  books(a, 108, 15.1, 105, 2, false)
  livingDetails(a)
  foliage(a, 102, 15, 82, 21, true)
  lantern(a, 85, 52, 43, 9)
  foliage(a, 168, 0, 48, 54)
  foliage(a, 29, 0, 91, 37)
  foliage(a, 29, 0, 74, 21)
  // Suspended oak media unit, framed artwork and ceramics.
  const media = centre(fixtures.east.media)
  box(media.x, 9, media.z, media.w, 13, media.d, dark, 'wood', 0.5)
  for (const z of [54, 70, 86, 102]) box(193.2, 9.8, z, 0.7, 10.5, 15.8, 0xfffcf1, 'wood', 0.22)
  a.place([0, 0, -10], 0, [1, 1, 1], () => {
    box(208.9, 42, 90, 1.9, 36, 54, dark, 'wood', 0.4)
    box(207.8, 42, 90, 0.45, 34.2, 52, 0xf8eedf, 'stone')
    a.ball(207.35, 47, 82, 0.15, 7, 7, 0xc97856)
    a.ball(207.27, 39, 98, 0.19, 10, 9, 0x737e68)
    box(206.99, 34, 90, 0.15, 0.5, 39, 0x9c7951)
    box(208.22, 53, 79, 0.82, 0.76, 4.5, brass)
  })
  foliage(a, 199, 15.5, 55, 22)
  bowl(a, 198, 15.6, 104, 4.6, 0xaba590)
  books(a, 197, 15.6, 69, 2, false)
}

function table(a: Atelier, x: number, z: number, w: number, d: number, y: number) {
  a.box(x, y - 0.95, z, w, 1.9, d, 0xfff0e0, 'wood', 0.56)
  for (const xi of [-1, 1])
    for (const zi of [-1, 1]) {
      const point = (dist: number, height: number): Point => [
        x + xi * (w / 2 - dist),
        height,
        z + zi * (d / 2 - dist),
      ]
      a.rod(point(1.6, 0.1), point(2.4, y - 1), 0.91, 0xe2d4bc, 1.36, 'wood')
    }
}
export function kitchen(a: Atelier) {
  const box = a.box.bind(a)
  const top = centre(dining.top)
  table(a, top.x, top.z, top.w, top.d, 26)
  for (const { x, z, back } of dining.chairs) {
    chair(a, x, z, back)
    const setting = top.z + back * 6.25
    a.rod([x, 26.01, setting], [x, 26.55, setting], 3.45, paper, 4.04, 'stone', 32)
    bowl(a, x + 6, 26.1, setting, 1.49, 0xbab0a1)
  }
  foliage(a, 115, 26, 166, 17, true)
  bowl(a, 125, 26, 166, 3.91, paper)
  for (const [x, z] of [
    [123.6, 165],
    [126, 165],
    [125, 167],
    [125, 165],
  ])
    a.ball(x, z === 167 ? 29 : 30, z, 1.61, 1.43, 1.5, 0xffba28)
  lantern(a, 119, 57, 166, 9, true)
  cooking(a)
  // Continuous L kitchen with porcelain worktop, hob, inset sink and backsplash.
  box(56, 14, 196, 18, 28, 78, 0xc4ac8b, 'wood')
  box(97, 14, 227, 66, 28, 20, 0xbdae98, 'wood')
  for (const x of [74, 90, 106, 122]) {
    for (const y of [8, 19, 26])
      box(x, y, 216.5, 15.7, y === 8 ? 12 : y === 19 ? 9 : 4, 1.28, 0xfff8ee, 'wood', 0.32)
    box(x, 26.5, 215.6, 5.6, 0.46, 1.23, brass)
  }
  box(56, 29, 208, 21, 2, 58, 0xeae1d6, 'stone')
  box(98, 29, 227.3, 65, 2, 21, 0xeae1d6, 'stone')
  box(81, 30.1, 227.3, 20, 0.5, 13, 0xc7bca9)
  box(81, 30.4, 227.3, 18, 0.14, 11, 0x78736a)
  a.rod([81, 30, 235], [81, 42, 235], 0.53, brass)
  a.rod([81, 42, 235], [81, 42, 229], 0.53, brass)
  a.rod([81, 42, 229], [81, 40, 229], 0.53, brass)
  box(111, 30, 227, 24, 0.67, 14, ink, 'plain', 0.29)
  for (const x of [105, 117]) {
    a.rod([x, 30.2, 227], [x, 30.5, 227], 4.6, 0x83827b, 4.6, 'plain', 24)
    a.rod([x, 30.5, 227], [x, 30.6, 227], 4.36, ink, 4.36, 'plain', 24)
  }
  a.rod([116, 30.6, 227], [116, 37, 227], 4.08, 0x71523c, 4.68, 'plain', 27)
  a.ball(116, 37, 227, 4.83, 1.1, 4.83, 0x483c36)
  a.ball(116, 38.5, 227, 0.75, 0.7, 0.75, brass)
  for (const z of [189, 207]) box(65, 14.5, z, 1.42, 26, 17.35, 0xf1ece4, 'wood', 0.21)
  box(56, 35, 168.8, 20, 69, 23, 0xb5b7ad, 'plain', 1)
  for (const y of [15, 50]) box(65.5, y, 169, 2, y === 15 ? 28 : 40, 22.5, 0xe3e1d8, 'plain', 0.75)
  box(66.7, 33, 163, 1.5, 18, 0.7, ink)
  for (const y of [49, 65]) {
    box(76, y, 231, 49, 1.35, 12.5, 0xebddca, 'wood')
    for (const x of [65, 73, 81]) bowl(a, x, y + 0.7, 232, 2.8, x === 73 ? 0x918778 : paper)
    books(a, 89, y + 0.7, 231, 7, false, true)
  }
  box(112, 58, 228, 27, 3, 20, 0x88796d, 'plain', 0.38)
  box(112, 74, 231, 14, 29, 12, 0xb0a495)
  foliage(a, 57, 30, 189, 14)
}

function bed(a: Atelier, x: number, z: number, single: boolean) {
  const box = a.box.bind(a)
  const width = single ? 42 : 66
  const blanket = a.east ? 0xa78168 : 0x7c7d59
  const cloth = single ? 0xd7c5a4 : 0xfffbf5
  box(x + 41, 0.41, z, 87, 0.76, width + (single ? 3 : 16), 0xb8a484, 'cloth')
  box(x + 41, 4, z, 79, 6, width - 6, 0x887462, 'wood', 0.42)
  box(x + 41, 7.85, z, 83, 4, width, 0xe4c6ac, 'wood', 0.64)
  box(x + 1.5, 18, z, 3, 33, width, 0xffebdb, 'wood', 0.84)
  box(x + 42, 13, z, 78, 8, width - 1, cloth, 'cloth', 3)
  box(x + 54, 16.15, z, 56, 5.6, width + 1.4, cloth, 'cloth', 2.6)
  // A heavier quilt sags over three edges. Fold height varies continuously
  // from the foot of the bed to the seam behind the pillows.
  const { columns, rows, first, span } = quiltGrid
  const quilt = new T.PlaneGeometry(1, 1, columns, rows)
  const qp = quilt.attributes.position
  for (let i = 0; i < qp.count; i++) {
    const u = qp.getX(i) + 0.5,
      v = -qp.getY(i)
    const dx = 64 * u - 2,
      dz = v * (width + 25),
      depth = Math.max(0, Math.abs(dz) - width / 2)
    const foot = Math.max(0, dx - 54)
    const roll = Math.min(1, depth / 3),
      falls = Math.min(1, foot / 3)
    const ripple =
      0.34 * Math.sin(dx * 0.53 + Math.sin(dz * 0.31)) +
      0.37 * Math.sin(dz * 0.64 - dx * 0.25) +
      0.18 * Math.cos(dz * 1.07 + dx * 0.82)
    const crest = 0.42 * Math.sin(dx * 0.24 + dz * 0.12) + 0.25 * Math.cos(dz * 0.42 - u * 3)
    qp.setXYZ(
      i,
      x + 27 + dx - foot + (2.27 + ripple) * falls,
      20.18 + ripple * 0.84 + crest * 0.84 - Math.max(foot, depth),
      z + dz + Math.sign(v) * (roll * (2.32 + ripple * 0.96) - depth),
    )
  }
  quilt.computeVertexNormals()
  const cover = a.add(quilt, cloth, 'cloth', 1, [[63, width + 22]])
  // The B master already receives high-contrast, raking afternoon light.
  const creaseDepth = !a.east && !single ? 0.48 : 1
  a.finishing.push(() => thread(cover, 'quilt', width, creaseDepth))
  const turnback = box(x + 29, 20.2, z, 11, 4.5, width + 1.5, 0xebe2d0, 'cloth', 1.85)
  a.finishing.push(() => thread(turnback, 'turnback'))
  for (const offset of single ? [0] : [-14.9, 14.9]) {
    cushion(a, x + 10, 22, z + offset, 9, 18, 29, paper, offset < 0 ? 0.55 : 0.59, true)
    cushion(a, x + 16, 19, z + offset, 7, 15, 26, single ? 0x9a875b : 0xfffdf4, 1.09, true)
  }
  // Copy continuous columns from the quilt so the runner follows its exact
  // triangulation, even where the cover falls over either mattress edge.
  const runner = new T.PlaneGeometry(1, 1, span, rows)
  const p = runner.attributes.position
  for (let i = 0; i < p.count; i++) {
    const col = i % (span + 1),
      row = Math.floor(i / (span + 1))
    const index = (columns + 1) * row + first + col
    const across = (row / rows - 0.5) * (width + 25)
    const bend = Math.min(1, Math.max(0, (Math.abs(across) - width / 2) / 3.2))
    const hem = Number(col === 0 || col === span)
    const lift = 0.24 + 0.062 * Math.sin(col * 1.31 + across * 0.27) + 0.035 * hem
    p.setXYZ(
      i,
      qp.getX(index),
      qp.getY(index) + lift * (1 - 0.95 * bend),
      qp.getZ(index) + Math.sign(across) * lift * bend,
    )
  }
  runner.computeVertexNormals()
  const throwFabric = a.add(runner, blanket, 'cloth', 1, [[19, width + 25]])
  a.finishing.push(() => thread(throwFabric, 'throw', width))
}
function placedBed(a: Atelier, area: Rect, single: boolean) {
  const { z, w, d } = centre(area)
  a.place([area[2], 0, z], Math.PI, [w / 83, a.east ? 1 : 0.92, d / (single ? 42 : 66)], () =>
    bed(a, 0, 0, single),
  )
  headboard(a, area, single)
}

function shelf(a: Atelier, x: number, z: number, width: number) {
  a.box(x, a.height / 2, z, 0.73, a.height, width, 0xcbad85, 'wood')
  for (const end of [z - width / 2, z + width / 2])
    a.box(x - 5.5, a.height / 2, end, 11.6, a.height, 1, paper, 'wood')
  for (let y = 1; y < a.height; y += 14) {
    a.box(x - 5.5, y, z, 11.6, 1, width, 0xe2cbb2, 'wood')
    const tier = (y - 1) / 14
    if (tier === 1 || tier === 4) {
      const side = tier === 1 ? 1 : -1
      for (let i = 0; i < 2; i++) {
        const offset = side * (9 - i * 18)
        a.box(x - 6, y + 5.65, z + offset, 10.42, 10, 16.2, i ? 0xae9c80 : 0xe0d4bd, 'cloth', 0.35)
        a.box(x - 11.24, y + 7, z + offset, 0.24, 1.05, 3.4, ink)
        a.box(x - 11.24, y + 5, z + offset, 0.24, 1.38, 4.7, paper)
      }
    } else if (tier === 2) {
      books(a, x - 6, y + 0.55, z - 9, 5, true)
      books(a, x - 6, y + 0.55, z + 1, 19, true, true)
    } else {
      books(a, x - 6, y + 0.51, z - width / 2 + 1.43, tier === 0 ? 34 : 15, true, true)
      if (tier === 3) foliage(a, x - 6, y + 0.54, z + 8, 11)
      if (tier === 5) books(a, x - 6, y + 0.55, z + 6, 5, true)
    }
  }
}

function taskLamp(a: Atelier, x: number, y: number, z: number) {
  a.rod([x, y, z], [x, y + 0.54, z], 3.6, ink)
  a.rod([x, y, z], [x, y + 14, z], 0.25, brass)
  a.rod([x, y + 14, z], [x - 4, y + 15, z], 0.33, brass)
  a.rod([x - 4, y + 12, z], [x - 4, y + 15, z], 3, ink, 1.1, 'plain', 20)
  a.rod([x - 4, y + 11.9, z], [x - 4, y + 12, z], 2.84, 0xffe1ac, 2.84, 'lit')
}

export function bedrooms(a: Atelier) {
  const box = a.box.bind(a)
  const f = fixtures[a.east ? 'east' : 'west']
  placedBed(a, f.master, false)
  closetDoors(a, f.closet)
  const desk = centre(f.desk)
  table(a, desk.x, desk.z, desk.w, desk.d, a.east ? 26 : 25)
  chair(a, f.chair.x, f.chair.z, f.chair.back)
  if (a.east) {
    books(a, 290, 26, 226, 4, false)
    taskLamp(a, 335, 26, 229)
    foliage(a, 280, 26, 226, 23, true)
    bowl(a, 325, 26, 226, 1.8, paper)
    study(a)
    const rack = centre(f.shelf)
    a.place([rack.x, 0, 161.5], Math.PI / 2, [1, 1, 1], () => shelf(a, 0, 0, rack.w - 1))
    for (const y of [56, 72]) {
      box(301, y, 232, 55, 1, 10, 0xe9d5bd, 'wood')
      books(a, 282, y + 0.55, 233, 14, false, true)
      bowl(a, 301, y + 0.55, 231, 3.9, taupe)
      books(a, 319, y + 0.55, 231, 3, false)
    }
  } else {
    placedBed(a, f.secondary, true)
    books(a, 339, 25, 168, 3, false)
    taskLamp(a, 311, 25, 169)
    for (const y of [48, 62, 76]) {
      box(326, y, 166, 50, 1.1, 10, paper, 'wood')
      books(a, 305, y + 0.55, 166, 16, false, true)
      bowl(a, 337, y + 0.55, 166, 3, taupe)
    }
  }
}

export function bath(a: Atelier) {
  bathroom(a)
  const box = a.box.bind(a)
  for (let x = 204.5; x < 254; x += 9) {
    for (let z = 161.5; z < 238; z += 9) box(x, 0.26, z, 8.92, 0.54, 8.92, 0xd0c9bd, 'stone')
  }
  // Continuous microcement side wall avoids specular pinholes in the mirror.
  box(253.8, a.height * 0.5, 199.5, 0.47, a.height, 77, 0xf2efe8, 'stone')
  for (const y of [22, 43, 64]) box(253.55, y, 199.5, 0.12, 0.07, 77, 0xcdc9be, 'stone')
  box(208.5, 17.5, 175, 16.5, 21, 22, 0xe5dbcf, 'wood')
  box(208.5, 28.5, 175, 17, 1, 22.5, paper, 'stone')
  for (const y of [12.5, 22.9]) box(217, y, 175, 1, 10, 21.7, 0xffefdf, 'wood')
  bowl(a, 210, 29, 175, 6.48, 0xfdfdf9)
  a.rod([210, 30.4, 175], [210, 30.61, 175], 1, 0xb7b5ac, 1, 'metal', 24)
  a.rod([203, 29, 175], [203, 38, 175], 0.47, brass)
  a.rod([203, 38, 175], [209, 38, 175], 0.47, brass)
  a.rod([200, 51, 175], [201, 51, 175], 12, brass, 12, 'plain', 36)
  a.rod([201, 51, 175], [201.5, 51, 175], 11.5, 0xdcd8cf, 11.5, 'plain', 36)
  box(202, 66, 175, 1.6, 1.6, 21, 0xffecae, 'lit')
  // Short-projection toilet and vanity share one service wall.
  box(204, 13.5, 198, 7, 27, 12, 0xfffcf6, 'plain', 0.8)
  a.ball(213, 10, 198, 9.16, 5.8, 6, 0xfffcf6)
  a.ball(213, 15.5, 198, 9.03, 1.11, 6.25, 0xfffdf7)
  a.rod([213, 1, 198], [213, 9, 198], 5.3, 0xfffcf6)
  a.rod([200, 25, 189.5], [204, 25, 189.5], 0.41, brass, 0.41, 'metal')
  a.rod([204, 25, 187.7], [204, 25, 191.7], 1.39, paper, 1.39, 'cloth', 24)
  box(227, 1.1, 210, 54, 1.2, 1.5, taupe, 'stone')
  const chrome = 0xe2ded3
  // Rain head and sliding handset with a gravity-hung steel hose.
  const y = a.east ? 69 : 64
  a.rod([212, 33, 236], [212, y, 236], 0.44, chrome, 0.44, 'metal')
  a.rod([212, y, 236], [212, y, 223], 0.44, chrome, 0.44, 'metal')
  a.rod([212, y - 1.1, 223], [212, y, 223], 4.46, ink, 2.4, 'plain', 32)
  a.rod([212, y - 1.29, 223], [212, y - 1.09, 223], 4.37, chrome, 4.37, 'metal', 32)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 10; j++) {
      const az = j * 0.628 + i
      const x = 212 + (i + 1) * 1.21 * Math.sin(az),
        z = 223 + (i + 1) * 1.21 * Math.cos(az)
      a.rod([x, y - 1.39, z], [x, y - 1.24, z], 0.106, ink)
    }
  }
  a.rod([206, 34.5, 235], [218, 34.5, 235], 1.07, chrome, 1.07, 'metal', 24)
  for (const x of [208, 216]) a.rod([x, 34.5, 238], [x, 34.5, 235], 0.91, chrome, 0.91, 'metal')
  a.rod([212, 33.89, 235], [212, 33.89, 229.3], 0.68, chrome, 0.71, 'metal')
  a.rod([212, 33.89, 229.3], [212, 32.8, 229.3], 0.66, chrome, 0.66, 'metal')
  a.rod([212, 51, 236], [216, 51, 234], 0.39, brass, 0.47, 'metal')
  a.rod([216, 45, 234], [217.6, 55, 233], 0.56, chrome, 0.99, 'metal')
  a.rod([217.6, 55, 233.5], [217.6, 55, 232.4], 1.9, chrome, 2.26, 'metal', 24)
  a.rod([217.6, 55, 232.4], [217.6, 55, 232.1], 1.83, ink, 1.83, 'plain', 24)
  const path = new T.CatmullRomCurve3(
    [
      [216, 45, 234],
      [217.5, 35, 232],
      [216, 19, 231],
      [211, 15, 231],
      [206.8, 19, 231],
      [207, 33.9, 235],
    ].map((p) => new T.Vector3(...p)),
  )
  a.add(new T.TubeGeometry(path, 42, 0.29, 8, false), chrome, 'metal', 1, [[51, 2]])
  box(245, 33, 234, 15, 1, 8, 0xcfbc97, 'stone')
  for (const x of [241, 246, 250]) {
    a.rod([x, 33, 234], [x, 40, 234], 1.35, x === 246 ? 0x79978e : 0xaf8856)
    a.rod([x, 40, 234], [x, 41, 234], 0.65, ink)
  }
}
