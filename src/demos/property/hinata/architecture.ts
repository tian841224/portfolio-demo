import { finishing, voile } from './fittings'
import * as T from 'three'
import { Atelier, brass, ink, paper, taupe } from './atelier'
import { walls } from './floorplan'

function curtain(a: Atelier, wall: number, u: number, length: number, orientation: number, low: number) {
  const h = a.height - 5
  const fabric = new T.PlaneGeometry(length, h - low, 48, 10)
  const p = fabric.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const fall = .5 - y / (h - low)
    const fold = (x + Math.cos(x * .32 + y * .03) * .28) * 1.39
    p.setXYZ(i, x * (1 + .12 * fall), y + .25 * Math.cos(fold * 1.3),
      Math.cos(fold) * (1 + .55 * fall) + .2 * Math.cos(fold * 2.1) + .5 * Math.sin(y / 11))
  }
  fabric.computeVertexNormals()
  fabric.rotateY(orientation)
  fabric.translate(orientation ? wall : u, (h + low) / 2, orientation ? u : wall)
  a.add(fabric, a.east ? 0xfffdf4 : 0xe4cead, 'cloth', 2)
}

export function shell(a: Atelier) {
  const h = a.height, box = a.box.bind(a)
  finishing(a)
  const wall = a.east ? 0xfffdfa : 0xf6ece0
  // Offset short boards and vary their grain as a real laid floor would.
  box(199, -2.3, 134, 309, 4, 212, 0x725842)
  for (let x = 45; x < 354; x += 6) {
    let z = 28
    while (z < 240) {
      const length = Math.min(240 - z, z === 28 ? 15 + a.random() * 42 : 47 + a.random() * 18)
      const tint = [0xfffcf6, 0xf6f0ee, 0xf9f8f1, 0xeeeae4][Math.floor(4 * a.random())]
      box(x + 3, -.22, z + length / 2, 5.95, .44, length - .045, tint, 'wood')
      z += length
    }
  }

  box(199, h + 2, 134, 318, 4.27, 220, 0xfaf6ee, 'stone')
  function partition(x1: number, z1: number, x2: number, z2: number, low = 0, high = h) {
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2
    box(x, (low + high) / 2, z, x2 - x1, high - low, z2 - z1, wall, 'stone')
    if (!low) box(x, 1.55, z, x2 - x1 + .8, 3.1, z2 - z1 + .8, 0xf6f2e8, 'wood')
  }
  for (const wall of walls) partition(...wall)
  partition(43, 26, 92, 30)
  partition(164, 26, 263, 30)
  partition(331, 26, 356, 30)
  partition(43, 30, 47, 47)
  partition(43, 132, 47, 238)
  partition(352, 30, 356, 48)
  partition(352, 110, 356, 168)
  partition(352, 226, 356, 238)
  partition(43, 238, 356, 242)

  function windowFrame(wall: number, start: number, end: number, orient: number, low: number, shade: number) {
    const width = end - start
    const top = h - 10
    const height = top - low
    const center = (start + end) / 2
    const sign = orient === -Math.PI / 2 ? -1 : 1
    const edge = (u: number, y: number, w: number, depth: number, height: number, color: number, offset = 0) => {
      const x = wall + offset * sign
      box(orient ? x : u, y, orient ? u : x, orient ? depth : w, height, orient ? w : depth, color, color === wallTint ? 'stone' : 'plain')
    }
    const wallTint = wall === 354 ? 0xfef9ee : 0xfffdf7
    if (low > 0) edge(center, low / 2, width, 4, low, wallTint)
    edge(center, h - 5, width, 4, 10, wallTint)
    for (const u of [start + .8, center, end - .8]) edge(u, low + height / 2, 1.5, 3, height, ink)
    for (const y of [low + 1, top - 1]) edge(center, y, width, 3, 2, ink)
    edge(center, low, width + 1, 5, .7, 0x6c5b47)
    box(orient?wall:center,low+height*.5,orient?center:wall,orient?.06:width,height,orient?width:.06,0xffffff,'glass')
    for(const i of [-1,1]) {
      edge(center+i*width*.25,top-2.1,width*.5,.47,.47,0x97938b,i*1.27)
      edge(center+i*width*.25,low+2.1,width*.5,.47,.47,0x97938b,i*1.27)
      edge(center+i*.9,low+height*.5,.55,.55,height-3.1,0x605c54,i*.8)
    }
    edge(center + 1.4, low + height * .45, .56, 1, 7, brass, 2.1)
    if (!low) {
      for (let u = start; u < end; u += 5.1) edge(u, 17.8, .43, .43, 35.6, ink, -18)
      edge(center, 36, width + 1, 1.2, 1.25, ink, -18)
      edge(center, -.9, width, 20, 1.8, taupe, -10)
    }
    if (shade > 0) {
      if(wall===45 || low>0) voile(a,wall+sign*3,start,end,orient,low)
      else voile(a,wall+sign*3,start,start+width*.38,orient,low)
      edge(center, h - 5, width + 9, 3.2, 1.26, 0x967e68, 5)
      const line = wall + sign * 5
      curtain(a, line, start + shade * .25, shade, orient, low + .7)
      curtain(a, line, end - shade * .25, shade, orient, low + .7)
    }
  }
  windowFrame(28, 92, 164, 0, 0, 14)
  windowFrame(28, 263, 331, 0, 19, 12)
  windowFrame(45, 47, 132, Math.PI / 2, 0, 11)
  windowFrame(354, 48, 110, -Math.PI / 2, 21, 9)
  windowFrame(354, 168, 226, -Math.PI / 2, 32, 0)
  // Door reveals and overhead lintels leave each walkable gap open.
  const opening = h * .795
  for (const [w, u1, u2, side] of [[212, 115, 144, true], [155, 213, 240, false], [155, 264, 294, false]] as const) {
    const mid = (u1 + u2) / 2, d = u2 - u1
    box(side ? w : mid, (h + opening) / 2, side ? mid : w, side ? 4 : d, h - opening, side ? d : 4, wall, 'stone')
    for (const u of [u1, u2]) box(side ? w : u, opening / 2, side ? u : w, side ? 5 : 1.7, opening, side ? 1.7 : 5, 0xffeece, 'wood')
    box(side ? w : mid, opening, side ? mid : w, side ? 5 : d + 2, 1.6, side ? d + 2 : 5, 0xfff5de, 'wood')
  }
  box(155, opening / 2, 237.5, 36, opening, 1.8, 0xeee3d9, 'wood')
  for (const x of [136, 174]) box(x, opening / 2, 237.5, 2, opening, 2.4, 0xccbda4, 'wood')
  box(155, opening, 237.5, 40, 2, 2.4, 0xccbda4, 'wood')
  box(167, opening * .44, 235.9, 5, .75, 1.4, brass)
  for (const x of [81, 172, 247]) {
    box(x, h - .48, 85, 1.3, .95, 85, ink)
    for (const z of [63, 102]) {
      a.rod([x, h - 4.5, z], [x, h - .3, z], 1.15, ink)
      a.rod([x, h - 4.6, z], [x, h - 4.4, z], .93, paper, .93, 'lit')
    }
  }
}
