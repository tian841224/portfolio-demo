import { BufferAttribute, type BufferGeometry } from 'three'

type Tile = { uv: BufferAttribute; first: number; count: number; w: number; h: number }
export const LIGHT_SIZE = 2048

// Disciplined, deterministic UV packing lets both apartments load their own
// precomputed lighting without shipping a second copy of the geometry.
export class LightAtlas {
  tiles: Tile[] = []
  add(g: BufferGeometry, faces?: number[][]) {
    const uv = (g.getAttribute('uv1') || g.getAttribute('uv').clone()) as BufferAttribute
    g.setAttribute('uv1', uv)
    if (!faces) faces = [[36, 42]]
    for (const [i, [width, height]] of faces.entries()) {
      const { start, count } = faces.length === 1 ? { start: 0, count: uv.count } : g.groups[i]
      this.tiles.push({
        uv,
        first: start,
        count,
        w: Math.max(3, Math.ceil(width * 1.24 - 0.00001)),
        h: Math.max(3, Math.ceil(height * 1.24 - 0.00001)),
      })
    }
  }
  pack() {
    let x = 0,
      y = 0,
      shelf = 0
    for (const { uv, first, count, w, h } of this.tiles.sort((a, b) => b.h - a.h)) {
      if (x + w + 4 > LIGHT_SIZE) {
        y += shelf
        x = shelf = 0
      }
      for (let i = first; i < first + count; i++) {
        uv.setXY(
          i,
          (x + 2.5 + uv.getX(i) * (w - 1)) / LIGHT_SIZE,
          (y + 2.5 + uv.getY(i) * (h - 1)) / LIGHT_SIZE,
        )
      }
      x += w + 4
      shelf = Math.max(shelf, h + 4)
    }
    this.tiles.length = 0
    return y + shelf
  }
}
