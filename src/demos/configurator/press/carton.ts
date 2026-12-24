// All coordinates in millimetres on the printed side of one sheet.
// x points right, y points down, z points toward the viewer.
export type Size = { w: number; d: number; h: number }
export type Point = [number, number]
export type Vec = [number, number, number]
export type Frame = { o: Vec; u: Vec; v: Vec }
export type Joint = { parent: string; axis: 'x' | 'y'; at: number; from: number; to: number }
export type Panel = { id: string; shape: Point[]; frame: Frame; joint?: Joint }
export type Segment = [Point, Point]
const base: Frame = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0] }
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const mul = (a: Vec, t: number): Vec => [a[0] * t, a[1] * t, a[2] * t]
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const locate = (f: Frame, [x, y]: Point) => add(f.o, add(mul(f.u, x), mul(f.v, y)))
export const rect = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]
const rad = Math.PI / 180
function progress(p: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Rotating a child about the parent's transformed hinge leaves BOTH endpoints
// invariant. Downstream panels inherit that same rigid motion.
function fold(frame: Frame, axis: Joint['axis'], at: number, degrees: number): Frame {
  const { o, u, v } = frame
  const n = cross(u, v)
  const alongX = axis === 'x'
  const basis = alongX ? v : u
  const turned = add(mul(basis, Math.cos(degrees * rad)), mul(n, Math.sin(degrees * rad) * (alongX ? 1 : -1)))
  const offset = mul(add(basis, mul(turned, -1)), at)
  return { o: add(o, offset), u: alongX ? u : turned, v: alongX ? turned : v }
}
export const glue = 14
export const tuck = 13
export const bleed = 3
export const safe = 4
export const trim = ({ w, d, h }: Size) => ({
  x: -glue,
  y: -d - tuck,
  w: 2 * (w + d) + glue,
  h: h + 2 * (d + tuck),
})
export function hinge(j: Joint): Segment {
  return j.axis === 'x'
    ? [
        [j.from, j.at],
        [j.to, j.at],
      ]
    : [
        [j.at, j.from],
        [j.at, j.to],
      ]
}
export function carton({ w, d, h }: Size, p: number): Panel[] {
  const panels: Panel[] = [{ id: 'front', shape: rect(0, 0, w, h), frame: base }]
  function attach(
    id: string,
    shape: Point[],
    parent: string,
    axis: Joint['axis'],
    at: number,
    from: number,
    to: number,
    degrees: number,
  ) {
    const panel = panels.find((x) => x.id === parent)!
    panels.push({
      id,
      shape,
      joint: { parent, axis, at, from, to },
      frame: fold(panel.frame, axis, at, degrees),
    })
  }
  const wrap = 90 * progress(p, 4, 48)
  attach('right', rect(w, 0, d, h), 'front', 'y', w, 0, h, wrap)
  attach('back', rect(w + d, 0, w, h), 'right', 'y', w + d, 0, h, wrap)
  attach('left', rect(2 * w + d, 0, d, h), 'back', 'y', 2 * w + d, 0, h, wrap)
  // A small overfold seats the glue tab inside the left panel.
  attach(
    'glue',
    [
      [0, 0],
      [0, h],
      [-glue, h - 5],
      [-glue, 5],
    ],
    'front',
    'y',
    0,
    0,
    h,
    -92 * progress(p, 0, 23),
  )
  const dust = Math.min(w * 0.45, d * 0.78)
  for (const top of [true, false]) {
    const y = top ? 0 : h,
      side = top ? 1 : -1
    const edge = top ? 'top' : 'bottom'
    const offset = (v: number) => y - v * side
    for (const right of [true, false]) {
      const a = right ? w : 2 * w + d,
        b = a + d
      // Leave a shoulder along the opening where the tongue enters.
      const slope = top === right
      const shape: Point[] = [
        [a, y],
        [b, y],
        [b - (slope ? 2 : 5), offset(5)],
        [b - (slope ? 4 : 10), offset(dust)],
        [a + (slope ? 10 : 4), offset(dust)],
        [a + (slope ? 5 : 2), offset(5)],
      ]
      attach(
        edge + (right ? 'R' : 'L'),
        shape,
        right ? 'right' : 'left',
        'x',
        y,
        a,
        b,
        side * 92 * progress(p, 47, 67),
      )
    }
    const a = top ? w + d : 0,
      b = a + w,
      z = offset(d)
    const lid = progress(p, 68, 100)
    attach(
      edge,
      [
        [a, y],
        [b, y],
        [b, z],
        [a, z],
      ],
      top ? 'back' : 'front',
      'x',
      y,
      a,
      b,
      side * 90 * lid,
    )
    // The tongue is bent before its lid closes. Its extra bend gently relaxes
    // as the tip enters the tube rather than crossing the opposite face.
    const insert = progress(p, 58, 78) * (92 + Math.min(23, 78 * (1 - lid)))
    const shape: Point[] = [
      [a + 1, z],
      [b - 1, z],
      [b - 1, offset(d + 7)],
      [b - 2, offset(d + 10)],
      [b - 5, offset(d + tuck)],
      [a + 5, offset(d + tuck)],
      [a + 2, offset(d + 10)],
      [a + 1, offset(d + 7)],
    ]
    attach(edge + 'Tab', shape, edge, 'x', z, a + 1, b - 1, side * insert)
  }
  return panels
}
export function segments(panels: Panel[]) {
  const folds = panels.flatMap((p) => (p.joint ? [hinge(p.joint)] : []))
  const cuts: Segment[] = []
  for (const p of panels)
    p.shape.forEach((a, i) => {
      const b = p.shape[(i + 1) % p.shape.length]
      if (b[0] !== a[0] && b[1] !== a[1]) {
        cuts.push([a, b])
        return
      }
      const u = a[0] === b[0] ? 1 : 0,
        v = 1 - u
      const lo = Math.min(a[u], b[u]),
        hi = Math.max(a[u], b[u])
      const at = (t: number): Point => (u ? [a[0], t] : [t, a[1]])
      let start = lo
      // Cut the uncreased parts of edges, such as the 1 mm shoulders
      // beside both tuck flaps, once and only once.
      for (const [c, d] of folds
        .filter(([c, d]) => a[v] === c[v] && c[v] === d[v])
        .sort(([c], [d]) => c[u] - d[u])) {
        if (d[u] <= start || c[u] >= hi) continue
        if (c[u] > start) cuts.push([at(start), c])
        start = Math.max(start, d[u])
      }
      if (start < hi) cuts.push([at(start), at(hi)])
    })
  return { cuts, folds }
}
export const arrow = (p: number) =>
  p === 0
    ? '平張'
    : p < 48
      ? '盒身成筒'
      : p < 68
        ? '收防塵翼'
        : p < 90
          ? '預折插舌'
          : p === 100
            ? '成盒'
            : '闔上端蓋'
export function rotate(v: Vec, yaw: number, pitch: number): Vec {
  const [x, y, z] = v
  const a = yaw * rad,
    b = pitch * rad
  const t = z * Math.cos(a) - x * Math.sin(a)
  return [
    x * Math.cos(a) + z * Math.sin(a),
    y * Math.cos(b) - t * Math.sin(b),
    y * Math.sin(b) + t * Math.cos(b),
  ]
}
