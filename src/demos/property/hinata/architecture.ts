import { finishing, voile } from './fittings'
import * as T from 'three'
import { Atelier, brass, ink, paper, taupe } from './atelier'
import { doors, jamb, units, walls, windows } from './dimensions'
import { entry, ceiling } from './resident'

function curtain(a: Atelier, wall: number, u: number, length: number, orientation: number, low: number) {
  const h = a.height - 5
  const fabric = new T.PlaneGeometry(length, h - low, 48, 10)
  const p = fabric.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const fall = 0.5 - y / (h - low)
    const fold = (x + Math.cos(x * 0.32 + y * 0.03) * 0.28) * 1.39
    p.setXYZ(
      i,
      x * (1 + 0.12 * fall),
      y + 0.25 * Math.cos(fold * 1.3),
      Math.cos(fold) * (1 + 0.55 * fall) + 0.2 * Math.cos(fold * 2.1) + 0.5 * Math.sin(y / 11),
    )
  }
  fabric.computeVertexNormals()
  fabric.rotateY(orientation)
  fabric.translate(orientation ? wall : u, (h + low) / 2, orientation ? u : wall)
  a.add(fabric, a.east ? 0xfffdf4 : 0xe4cead, 'cloth', 2)
}

export function shell(a: Atelier) {
  const h = a.height,
    box = a.box.bind(a)
  finishing(a)
  const wall = a.east ? 0xfffdfa : 0xf6ece0
  // Offset short boards and vary their grain as a real laid floor would.
  box(199, -2.3, 134, 309, 4, 212, 0x725842)
  for (let x = 45; x < 354; x += 6) {
    let z = 28
    while (z < 240) {
      const length = Math.min(240 - z, z === 28 ? 15 + a.random() * 42 : 47 + a.random() * 18)
      const tint = [0xfffcf6, 0xf6f0ee, 0xf9f8f1, 0xeeeae4][Math.floor(4 * a.random())]
      box(x + 3, -0.22, z + length / 2, 5.985, 0.44, length - 0.015, tint, 'wood')
      z += length
    }
  }

  box(199, h + 2, 134, 318, 4.27, 220, 0xfaf6ee, 'stone')
  function partition(x1: number, z1: number, x2: number, z2: number, low = 0, high = h) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2
    box(x, (low + high) / 2, z, x2 - x1, high - low, z2 - z1, wall, 'stone')
    if (!low) box(x, 1.55, z, x2 - x1 + 0.8, 3.1, z2 - z1 + 0.8, 0xf6f2e8, 'wood')
  }
  for (const wall of walls) partition(...wall)
  const openings = windows(a.east ? 'east' : 'west')
  for (const edge of [28, 45, 354]) {
    let begin = edge === 28 ? 43 : 30
    for (const { start, end } of [
      ...openings.filter((win) => win.wall === edge),
      { start: edge === 28 ? 356 : 238, end: 0 },
    ]) {
      if (edge === 28) partition(begin, 26, start, 30)
      else partition(edge - 2, begin, edge + 2, start)
      begin = end
    }
  }
  partition(43, 238, 356, 242)

  function windowFrame(wall: number, start: number, end: number, orient: number, low: number, shade: number) {
    const width = end - start
    const top = h - 10
    const height = top - low
    const center = (start + end) / 2
    const sign = orient === -Math.PI / 2 ? -1 : 1
    const edge = (
      u: number,
      y: number,
      w: number,
      depth: number,
      height: number,
      color: number,
      offset = 0,
    ) => {
      const x = wall + offset * sign
      box(
        orient ? x : u,
        y,
        orient ? u : x,
        orient ? depth : w,
        height,
        orient ? w : depth,
        color,
        color === wallTint ? 'stone' : 'plain',
      )
    }
    const wallTint = wall === 354 ? 0xfef9ee : 0xfffdf7
    if (low > 0) edge(center, low / 2, width, 4, low, wallTint)
    edge(center, h - 5, width, 4, 10, wallTint)
    for (const u of [start + 0.8, center, end - 0.8]) edge(u, low + height / 2, 1.5, 3, height, ink)
    for (const y of [low + 1, top - 1]) edge(center, y, width, 3, 2, ink)
    edge(center, low, width + 1, 5, 0.7, 0x6c5b47)
    box(
      orient ? wall : center,
      low + height * 0.5,
      orient ? center : wall,
      orient ? 0.06 : width,
      height,
      orient ? width : 0.06,
      0xffffff,
      'glass',
    )
    for (const i of [-1, 1]) {
      edge(center + i * width * 0.25, top - 2.1, width * 0.5, 0.47, 0.47, 0x97938b, i * 1.27)
      edge(center + i * width * 0.25, low + 2.1, width * 0.5, 0.47, 0.47, 0x97938b, i * 1.27)
      edge(center + i * 0.9, low + height * 0.5, 0.55, 0.55, height - 3.1, 0x605c54, i * 0.8)
    }
    edge(center + 1.4, low + height * 0.45, 0.56, 1, 7, brass, 2.1)
    if (!low) {
      for (let u = start; u < end; u += 5.1) edge(u, 17.8, 0.43, 0.43, 35.6, ink, -18)
      edge(center, 36, width + 1, 1.2, 1.25, ink, -18)
      edge(center, -0.9, width, 20, 1.8, taupe, -10)
    }
    if (shade > 0) {
      if (wall === 45 || low > 0) voile(a, wall + sign * 3, start, end, orient, low)
      else voile(a, wall + sign * 3, start, start + width * 0.38, orient, low)
      edge(center, h - 5, width + 9, 3.2, 1.26, 0x967e68, 5)
      const line = wall + sign * 5
      curtain(a, line, start + shade * 0.25, shade, orient, low + 0.7)
      curtain(a, line, end - shade * 0.25, shade, orient, low + 0.7)
    }
  }
  for (const { wall, start, end, low, shade } of openings)
    windowFrame(wall, start, end, wall === 28 ? 0 : wall === 45 ? Math.PI / 2 : -Math.PI / 2, low, shade)
  const opening = 2.12 * units(a.east ? 'east' : 'west')
  for (const { left, right, z, pocket } of Object.values(doors)) {
    const mid = (left + right) / 2,
      width = right - left
    if (pocket) box(mid, (h + opening) / 2, z, width, h - opening, 4, wall, 'stone')
    const timber = a.east ? 0xf2d7b7 : 0xd7bda0
    for (const x of [left, right]) {
      box(x, opening / 2, z, 2 * jamb, opening, 5, timber, 'wood', 0.08)
      if (pocket) box(x, opening / 2, z + 0.95, 1.82, opening, 0.33, 0x755944, 'wood')
    }
    box(mid, opening, z, width + 2, 1.6, 5, timber, 'wood')
    if (pocket) {
      // Recessed pocket doors leave the entire jamb clear in walkthrough mode.
      const edge = pocket > 0 ? right : left
      box(mid, opening - 0.91, z, width - 1.6, 0.28, 1.24, ink, 'metal')
      box(mid, 0.19, z, width, 0.3, 3.9, 0xb59166, 'metal')
      box(edge, opening / 2, z, 1.73, opening - 2.1, 1.93, ink)
      box(edge - 0.13 * pocket, opening / 2, z, 1.61, opening - 2.21, 1.36, timber, 'wood')
      box(edge - 0.31 * pocket, opening * 0.46, z, 1.41, 5.34, 0.79, brass, 'metal', 0.13)
    }
  }
  entry(a, opening)
  ceiling(a)
  for (const x of [81, 172]) {
    box(x, h - 0.48, 85, 1.3, 0.95, 85, ink)
    for (const z of [63, 102]) {
      a.rod([x, h - 4.5, z], [x, h - 0.3, z], 1.15, ink)
      a.rod([x, h - 4.6, z], [x, h - 4.4, z], 0.93, paper, 0.93, 'lit')
    }
  }
}
