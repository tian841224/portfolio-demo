import * as T from 'three'
import { Atelier, brass, ink, paper, type Point } from './atelier'

const greens = [0xa9ad5f, 0x687435, 0x839948, 0x485624]
const bindings = [0xb87442, 0xa29374, 0xffeed8, 0x989d82, 0x303030, 0xd4ccb1]
export function books(a: Atelier, x: number, y: number, z: number, count: number, side: boolean, upright = false) {
  for (let i = 0; i < count; i++) {
    const c = bindings[Math.floor(a.random() * bindings.length)]
    const width = 4 + a.random() * 2.7, height = 6 + a.random() * 3
    const shift = i * .82
    const dx = x + (side ? 0 : shift), dz = z + (side ? shift : 0)
    if (upright) {
      a.box(dx, y + height / 2, dz, side ? width : .78, height, side ? .78 : width, c)
      for (const j of [height - .85, 1.2]) a.box(dx, y + j, dz, side ? width + .04 : .79, .16, side ? .79 : width + .04, brass)
    } else {
      const tilt: Point = [0, .2 - a.random() * .43, 0]
      a.box(x, y + shift + .38, z, height, .72, width, paper, 'plain', .05, tilt)
      a.box(x, y + shift + .77, z, height + .14, .1, width + .1, c, 'plain', 0, tilt)
    }
  }
}

export function bowl(a: Atelier, x: number, y: number, z: number, r: number, color: number) {
  a.rod([x, y, z], [x, y + r * .73, z], r * .59, color, r, 'stone', 24)
  a.rod([x, y + r * .72, z], [x, y + r * .75, z], r * .9, 0x775443, r * .9, 'plain', 24)
}

export function foliage(a: Atelier, x: number, y: number, z: number, size: number, flowers = false) {
  const r = size * .145
  const pot = flowers ? 0xd5a578 : 0xe0d4bc
  a.rod([x, y, z], [x, y + r * 1.71, z], r * .78, pot, r, 'stone', 18)
  if (flowers) a.ball(x, y + r, z, r, r, r, pot, 'stone')
  a.rod([x, y + r * 1.71, z], [x, y + r * 1.74, z], r * .94, 0x564034, r * .94)
  for (let i = 0; i < 9; i++) {
    const theta = 2.4 * i
    const s = Math.sin(theta), c = Math.cos(theta)
    const height = size * (.5 + a.random() * .57)
    const spread = size * (.17 + a.random() * .22)
    const b: Point = [x + s * r * .6, y + height * .57, z + c * r * .6]
    const t: Point = [x + s * spread, y + height, z + c * spread]
    a.rod([x, y + r, z], b, .008 * size, 0x655432, .005 * size, 'plain', 5)
    a.rod(b, t, size * .006, 0x655432, .002 * size, 'plain', 5)
    const m = size * (flowers ? .022 : .068)
    for (let j = 0; j < 5; j++) {
      const f = 1 - j * .18
      const leaf = greens[Math.floor(a.random() * 4)]
      const dx = x + s * (spread * f + r * .6 * (1 - f)) + (j % 2 ? m * .6 : -m * .6)
      const dz = z + c * (spread * f + r * .6 * (1 - f))
      const dy = y + height * (.57 + f * .43)
      a.ball(dx, dy, dz, m * .47, m * 1.56, m * .65, leaf, 'plain', (j % 2 ? -.9 : .9) + a.random() * .3)
      if (flowers && j < 3) {
        a.ball(dx, dy + m, dz, m, m * .9, m, paper)
        a.ball(dx + m, dy + m, dz, m, m * .74, m, 0xfdf8cd)
      }
    }
  }
}

export function lantern(a: Atelier, x: number, y: number, z: number, radius: number, pendant = false) {
  if (pendant) a.rod([x, y, z], [x, a.height, z], .16, ink)
  else {
    const base = y < 45 ? 14 : 0
    a.rod([x, base, z], [x, base + .85, z], radius * .69, ink, radius * .69, 'plain', 28)
    a.rod([x, base, z], [x, y, z], .36, brass)
  }
  const flat = pendant ? .92 : .7
  a.ball(x, y, z, radius, flat * radius, radius, 0xffdc98, 'lit')
  for (let i = -6; i <= 6; i++) {
    const r = Math.sqrt(1 - (i / 7) ** 2) * radius
    const hoop = new T.TorusGeometry(r, .068, 4, 26)
    a.add(hoop.rotateX(Math.PI / 2).translate(x, y + radius * flat * i / 7, z), 0xdaab66, 'lit')
  }
  a.rod([x, y + radius * flat - .2, z], [x, y + radius * flat + .25, z], radius * .22, brass)
}

export function chair(a: Atelier, x: number, z: number, back: number) {
  const wood = a.east ? 0xad9276 : 0xac8f78
  const bz = z + back * 4.65
  for (const dx of [-5.4, 5.4]) {
    for (const dz of [-4.25, 4.25]) a.rod([x + dx * 1.15, .1, z + dz * 1.25], [x + dx, 15, z + dz], .57, wood, .91, 'wood')
    a.rod([x + dx, 14.7, bz], [x + dx, 29, bz + back * 2.8], .74, wood, .58, 'wood')
  }
  a.box(x, 14.7, z, 13.1, 1.85, 11.9, wood, 'wood', .8)
  a.box(x, 15.65, z, 11.8, .88, 10.7, 0xd4b58e, 'cloth', .4)
  for (const dx of [-3, -1.5, 0, 1.5, 3]) a.rod([x + dx, 15.2, bz], [x + dx * 1.1, 28.9, bz + back * 3.7], .28, wood)
  for (let i = -4; i <= 4; i++) {
    const end = (j: number): Point => [x + j * 1.35, 29 - j * j * .09, bz + back * (3.75 - .09 * j * j)]
    a.rod(end(i - .5), end(i + .5), .86, wood, .86, 'wood')
  }
}
