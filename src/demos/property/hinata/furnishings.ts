import * as T from 'three'
import { Atelier, brass, ink, paper, taupe, type Point } from './atelier'
import { books, bowl, chair, foliage, lantern } from './details'

// Cloth swells in the middle and puckers close to the stitched edges.
function cushion(a: Atelier, x: number, y: number, z: number, w: number, h: number, d: number, color: number, tilt: number) {
  const geometry = new T.SphereGeometry(1, 36, 22)
  const p = geometry.attributes.position
  const puff = (n: number) => Math.sign(n) * Math.abs(n) ** .41
  for (let i = 0; i < p.count; i++) {
    const u = puff(p.getX(i)), v = puff(p.getY(i)), q = puff(p.getZ(i))
    const tuck = Math.sin(q * 19 + v * 13) * Math.max(0, Math.abs(q * v) - .42)
    p.setXYZ(i, w * (u * .5 + tuck * .081), h * v * .5, d * q * .5)
  }
  geometry.computeVertexNormals()
  a.add(geometry.rotateZ(tilt).translate(x, y, z), color, 'cloth', 3.2)
}

function throwCloth(a: Atelier, x: number, y: number, z: number, width: number, reach: number, drop: number, color: number) {
  const g = new T.PlaneGeometry(1, 1, 27, 38)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)
    const distance = (.5 - p.getY(i)) * (reach + drop)
    const fold = (Math.cos(u * 25 + distance * .063) + .5 * Math.sin(u * 64 + distance * .04))
    const side = Math.min(reach, distance)
    const hanging = Math.max(0, distance - reach)
    p.setXYZ(i, x + side + (hanging > 0 ? fold * .72 : 0), y - hanging + (hanging > 0 ? 0 : fold * .51), z - u * width)
  }
  g.computeVertexNormals()
  a.add(g, color, 'cloth', 2.7)
  for (let i = 0; i < 30; i++) {
    const dz = z + (i / 29 - .5) * width
    a.rod([x + reach, y - drop + .2, dz], [x + reach + a.random() * .7, y - drop - 1.8, dz], .085, color, .08, 'cloth', 4)
  }
}

export function living(a: Atelier) {
  const box = a.box.bind(a)
  const sofa = a.east ? 0xfffbf1 : 0x888963
  const dark = a.east ? 0xc09b7b : 0xaf8b6c
  // Flat woven rug and a three-piece low modular sofa.
  box(110, .37, 96, 77, .69, 91, 0xf8edde, 'cloth', .2)
  for (const x of [73, 74, 146, 147]) box(x, .744, 96, .31, .07, 89, 0xad8759)
  box(63, 1.6, 86, 21, 2.4, 77, 0x947459, 'wood')
  box(64, 6.1, 86, 27, 8.5, 85, sofa, 'cloth', 2)
  box(53.5, 17.5, 86, 8, 21, 83, sofa, 'cloth', 3)
  for (const z of [46, 126]) box(64, 14, z, 27, 13, 6.6, sofa, 'cloth', 2.1)
  for (const z of [61.5, 86, 110.5]) {
    box(66, 11.5, z, 22.8, 6.7, 24.3, sofa, 'cloth', 2.5)
    cushion(a, 58.9, 22, z, 9.1, 20.4, 26.5, sofa, .19)
  }
  cushion(a, 63, 20, 109, 7.8, 15.7, 17, a.east ? 0xb66434 : 0xc89865, .4)
  cushion(a, 64, 21, 64, 8.1, 16.4, 17, a.east ? 0xe9d4ac : 0xffedd3, .26)
  throwCloth(a, 63.7, 15.9, 84, 17.6, 14.6, 11, a.east ? 0xaf936f : 0xbaa990)
  box(106, 13.9, 91, 30, 2.4, 50, dark, 'wood', 1.1)
  for (const x of [95,117]) for (const z of [71,111]) {
    a.rod([x, .65, z], [x + (106 - x) * .17, 13.6, z + (91 - z) * .12], 1.05, dark, 1.71, 'wood')
  }
  books(a, 108, 15.1, 105, 2, false)
  bowl(a, 110, 16.8, 105, 2.1, 0xefdec1)
  foliage(a, 102, 15, 82, 21, true)
  lantern(a, 82, 52, 43, 9)
  foliage(a, 168, 0, 48, 54)
  foliage(a, 29, 0, 91, 37)
  foliage(a, 29, 0, 74, 21)
  // Suspended oak media unit, framed artwork and ceramics.
  box(201, 9, 90, 18, 13, 74, dark, 'wood', .5)
  for (const z of [62.4, 80.8, 99.2, 117.6]) box(191.8, 9.8, z, .7, 10.5, 18, 0xfffcf1, 'wood', .22)
  box(208.9, 42, 90, 1.9, 36, 54, dark, 'wood', .4)
  box(207.8, 42, 90, .45, 34.2, 52, 0xf8eedf, 'stone')
  a.ball(207.35, 47, 82, .15, 7, 7, 0xc97856)
  a.ball(207.27, 39, 98, .19, 10, 9, 0x737e68)
  box(206.99, 34, 90, .15, .5, 39, 0x9c7951)
  box(208.22, 53, 79, .82, .76, 4.5, brass)
  foliage(a, 199, 15.5, 62, 22)
  bowl(a, 198, 15.6, 115, 4.6, 0xaba590)
  books(a, 197, 15.6, 104, 2, false)
}

function table(a: Atelier, x: number, z: number, w: number, d: number, y: number) {
  a.box(x, y - .95, z, w, 1.9, d, 0xfff0e0, 'wood', .56)
  for (const xi of [-1,1]) for (const zi of [-1,1]) {
    const point = (dist: number, height: number): Point => [x + xi * (w / 2 - dist), height, z + zi * (d / 2 - dist)]
    a.rod(point(1.6, .1), point(2.4, y - 1), .91, 0xe2d4bc, 1.36, 'wood')
  }
}
export function kitchen(a: Atelier) {
  const box = a.box.bind(a)
  table(a, 107, 197, 50, 26, 26)
  for (const x of [95, 119]) {
    chair(a, x, 182, -1)
    chair(a, x, 211, 1)
    for (const z of [190, 204]) {
      a.rod([x,26.01,z], [x,26.55,z], 3.45, paper, 4.04, 'stone', 32)
      bowl(a, x + 6, 26.1, z, 1.49, 0xbab0a1)
    }
  }
  foliage(a, 103, 26, 197, 17, true)
  bowl(a, 113, 26, 197, 3.91, paper)
  for (const [x, z] of [[111.6,196], [114,196], [113,198], [113,196]]) a.ball(x, z === 198 ? 29 : 30, z, 1.61, 1.43, 1.5, 0xffba28)
  lantern(a, 107, 57, 196, 10, true)
  // Continuous L kitchen with porcelain worktop, hob, inset sink and backsplash.
  box(56, 14, 196, 18, 28, 78, 0xc4ac8b, 'wood')
  box(97, 14, 227, 66, 28, 20, 0xbdae98, 'wood')
  for (const x of [74, 90, 106, 122]) {
    for (const y of [8, 19, 26]) box(x, y, 216.5, 15.7, y === 8 ? 12 : y === 19 ? 9 : 4, 1.28, 0xfff8ee, 'wood', .32)
    box(x, 26.5, 215.6, 5.6, .46, 1.23, brass)
  }
  box(56, 29, 197, 21, 2, 80, 0xeae1d6, 'stone')
  box(98, 29, 227.3, 65, 2, 21, 0xeae1d6, 'stone')
  box(81, 30.1, 227.3, 20, .5, 13, 0xc7bca9)
  box(81, 30.4, 227.3, 18, .14, 11, 0x78736a)
  a.rod([81,30,235], [81,42,235], .53, brass)
  a.rod([81,42,235], [81,42,229], .53, brass)
  a.rod([81,42,229], [81,40,229], .53, brass)
  box(111, 30, 227, 24, .67, 14, ink, 'plain', .29)
  for (const x of [105, 117]) {
    a.rod([x,30.2,227], [x,30.5,227], 4.6, 0x83827b, 4.6, 'plain', 24)
    a.rod([x,30.5,227], [x,30.6,227], 4.36, ink, 4.36, 'plain', 24)
  }
  a.rod([116,30.6,227], [116,37,227], 4.08, 0x71523c, 4.68, 'plain', 27)
  a.ball(116, 37, 227, 4.83, 1.1, 4.83, 0x483c36)
  a.ball(116, 38.5, 227, .75, .7, .75, brass)
  for (const z of [189,207]) box(65, 14.5, z, 1.42, 26, 17.35, 0xf1ece4, 'wood', .21)
  box(56, 35, 168.8, 20, 69, 23, 0xb5b7ad, 'plain', 1)
  for (const y of [15, 50]) box(65.5, y, 169, 2, y === 15 ? 28 : 40, 22.5, 0xe3e1d8, 'plain', .75)
  box(66.7, 33, 163, 1.5, 18, .7, ink)
  for (const y of [49, 65]) {
    box(76, y, 231, 49, 1.35, 12.5, 0xebddca, 'wood')
    for (const x of [65,73,81]) bowl(a, x, y + .7, 232, 2.8, x === 73 ? 0x918778 : paper)
    books(a, 89, y + .7, 231, 7, false, true)
  }
  box(112, 58, 228, 27, 3, 20, 0x88796d, 'plain', .38)
  box(112, 74, 231, 14, 29, 12, 0xb0a495)
  foliage(a, 57, 30, 189, 20)
  for (const x of [53,60]) bowl(a, x, 30.1, 207, 3, 0xb58b5d)
}

function bed(a: Atelier, x: number, z: number, single: boolean) {
  const box = a.box.bind(a)
  const width = single ? 42 : 66
  const blanket = a.east ? 0xcf9946 : 0x7c7d59
  const cloth = single ? 0xd7c5a4 : 0xfffbf5
  box(x + 41, .41, z, 87, .76, width + (single ? 3 : 16), 0xb8a484, 'cloth')
  box(x + 41, 4, z, 79, 6, width - 6, 0x887462, 'wood', .42)
  box(x + 41, 7.85, z, 83, 4, width, 0xe4c6ac, 'wood', .64)
  box(x + 1.5, 18, z, 3, 33, width, 0xffebdb, 'wood', .84)
  box(x + 42, 13, z, 78, 8, width - 1, cloth, 'cloth', 3)
  box(x + 54, 16.15, z, 56, 7.4, width + 1.4, cloth, 'cloth', 3.3)
  box(x + 29, 19, z, 11, 3.8, width + 1.5, 0xebe2d0, 'cloth', 1.85)
  for (const offset of (single ? [0] : [-15.7, 15.7])) {
    cushion(a, x + 10, 22, z + offset, 9, 18, 29, paper, .6)
    cushion(a, x + 16, 19, z + offset, 7, 15, 26, single ? 0x9a875b : 0xfffdf4, 1.09)
  }
  // A rumpled linen runner folded over the end of the duvet.
  const runner = new T.PlaneGeometry(1, 1, 16, 48)
  const p = runner.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = -p.getY(i) * (width + 25), u = p.getX(i)
    const drape = Math.max(Math.abs(v) - width / 2, 0)
    const wrinkle = Math.cos(v * .5 + u * 9) * .27 + Math.sin(v * .21 + u * 23) * .47
    p.setXYZ(i, x + 64 + u * 19 + Math.sin(v * .31) * .51,
      21.15 - drape + wrinkle, z + v + Math.sign(v) * (drape ? 1.51 - drape + wrinkle : 0))
  }
  runner.computeVertexNormals()
  a.add(runner, blanket, 'cloth', 2)
  if (!single) {
    box(x + 7.5, 7, 42, 15, 14, 16, paper, 'wood', .32)
    box(x + 15.4, 10, 42, 1, 6, 15.8, 0xe5d9bf, 'wood')
    lantern(a, x + 8, 25, 42, 5.6)
  }
}

function shelf(a: Atelier, x: number, z: number, width: number) {
  a.box(x, a.height / 2, z, .73, a.height, width, 0xcbad85, 'wood')
  for (const end of [z - width / 2, z + width / 2]) a.box(x - 5.5, a.height / 2, end, 11.6, a.height, 1, paper, 'wood')
  for (let y = 1; y < a.height; y += 14) {
    a.box(x - 5.5, y, z, 11.6, 1, width, 0xe2cbb2, 'wood')
    books(a, x - 6, y + .5, z - width / 2 + 1.43, 8 + Math.floor(a.random() * 10), true, true)
    if (y % 3) bowl(a, x - 6, y + .5, z + 6, 3.2, paper)
    else books(a, x - 6, y + .5, z + 6, 3, true)
  }
}

function taskLamp(a: Atelier, x: number, y: number, z: number) {
  a.rod([x,y,z], [x,y + .54,z], 3.6, ink)
  a.rod([x,y,z], [x,y + 14,z], .25, brass)
  a.rod([x,y + 14,z], [x - 4,y + 15,z], .33, brass)
  a.rod([x - 4,y + 12,z], [x - 4,y + 15,z], 3, ink, 1.1, 'plain', 20)
  a.rod([x - 4,y + 11.9,z], [x - 4,y + 12,z], 2.84, 0xffe1ac, 2.84, 'lit')
}

export function bedrooms(a: Atelier) {
  const box = a.box.bind(a)
  bed(a, a.east ? 267 : 258, 85, false)
  box(226, a.height / 2, 71, 23, a.height, 82, 0xb6a383, 'wood')
  for (const z of [40.4, 60.8, 81.2, 101.6]) {
    box(237.8, a.height / 2, z, 1, a.height - .6, 20.1, 0xfff8ec, 'wood', .25)
    a.rod([238.8, 24, z + 7], [238.8, 45, z + 7], .32, ink)
  }
  if (a.east) {
    table(a, 311, 226, 78, 20, 26)
    chair(a, 315, 208, -1)
    books(a, 290, 26, 226, 4, false)
    taskLamp(a, 335, 26, 229)
    foliage(a, 280, 26, 226, 23, true)
    bowl(a, 325, 26, 226, 1.8, paper)
    box(312, 26.12, 225, 15, .23, 10, paper)
    box(312, 26.29, 225, 6, .29, .43, ink, 'plain', 0, [0, .47, 0])
    shelf(a, 351, 185, 42)
    for (const y of [56,72]) {
      box(301, y, 232, 55, 1, 10, 0xe9d5bd, 'wood')
      books(a, 282, y + .55, 233, 14, false, true)
      bowl(a, 301, y + .55, 231, 3.9, taupe)
      books(a, 319, y + .55, 231, 3, false)
    }
  } else {
    bed(a, 266, 213, true)
    table(a, 327, 167, 46, 15, 25)
    chair(a, 325, 177, 1)
    books(a, 339, 25, 167, 3, false)
    taskLamp(a, 311, 25, 166)
    for (const y of [48, 62, 76]) {
      box(326, y, 162, 50, 1.1, 10, paper, 'wood')
      books(a, 305, y + .55, 162, 16, false, true)
      bowl(a, 337, y + .55, 162, 3, taupe)
    }
  }
}

export function bath(a: Atelier) {
  const box = a.box.bind(a)
  for (let x = 204.5; x < 254; x += 9) {
    for (let z = 161.5; z < 238; z += 9) box(x, .26, z, 8.92, .54, 8.92, 0xd0c9bd, 'stone')
  }
  for (let z = 162; z < 238; z += 10) {
    for (let y = 5; y < a.height; y += 10) box(253.85, y, z, .4, 9.95, 9.93, 0xf8f3e7, 'stone')
  }
  box(208.5, 17.5, 195, 16.5, 21, 22, 0xe5dbcf, 'wood')
  box(208.5, 28.5, 195, 17, 1, 22.5, paper, 'stone')
  for (const y of [12.5, 22.9]) box(217, y, 195, 1, 10, 21.7, 0xffefdf, 'wood')
  a.rod([210, 29, 195], [210, 33, 195], 4, 0xfffcf6, 6.6, 'plain', 40)
  a.rod([210, 33, 195], [210, 33.1, 195], 6.1, 0xc7c4b4, 6.1, 'plain', 40)
  a.rod([203, 29, 195], [203, 38, 195], .47, brass)
  a.rod([203, 38, 195], [209, 38, 195], .47, brass)
  a.rod([200, 51, 195], [201, 51, 195], 12, brass, 12, 'plain', 36)
  a.rod([201, 51, 195], [201.5, 51, 195], 11.5, 0x9badae, 11.5, 'plain', 36)
  box(202, 66, 195, 1.6, 1.6, 21, 0xffecae, 'lit')
  box(250, 13.5, 195, 6, 27, 12, 0xfffcf6, 'plain', .8)
  a.ball(242, 10, 195, 8.6, 5.8, 6, 0xfffcf6)
  a.ball(241, 15.5, 195, 8.3, 1.11, 6.25, 0xfffdf7)
  a.rod([242, 1, 195], [242, 9, 195], 5.3, 0xfffcf6)
  box(227, 1.1, 210, 54, 1.2, 1.5, taupe, 'stone')
  a.rod([212, 30, 236], [212, 73, 236], .44, brass)
  a.rod([212, 73, 236], [212, 73, 223], .44, brass)
  a.rod([212, 71, 223], [212, 73, 223], 4.8, ink, 2.4, 'plain', 28)
  box(212, 33, 236, 9, 2, 3, ink)
  box(245, 33, 234, 15, 1, 8, 0xcfbc97, 'stone')
  for (const x of [241, 246, 250]) {
    a.rod([x, 33, 234], [x, 40, 234], 1.35, x === 246 ? 0x79978e : 0xaf8856)
    a.rod([x, 40, 234], [x, 41, 234], .65, ink)
  }
}
