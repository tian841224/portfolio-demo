import {
  carton,
  cross,
  dot,
  locate,
  rotate,
  type Vec,
  type Frame,
  type Point,
  type Panel,
  type Size,
} from './carton'

export type Camera = { yaw: number; pitch: number }
export const home: Camera = { yaw: -31, pitch: -18 }
export type Surface = { frame: Frame; panel: Panel; points: Vec[]; normal: Vec; depth: number }
type PlanePoint = [number, number]
const side = (a: PlanePoint, b: PlanePoint, q: PlanePoint) =>
  (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
const footprint = (p: Surface) => p.points.map(([x, y]): Point => [x, y])
function overlap(a: Surface, b: Surface) {
  let poly = footprint(a)
  const bounds = footprint(b)
  const sign = Math.sign(
    bounds.reduce((s, [x, y], i) => {
      const [u, v] = bounds[(i + 1) % bounds.length]
      return s + x * v - u * y
    }, 0),
  )
  for (let i = 0; i < bounds.length; i++) {
    const left = bounds[i],
      right = bounds[(i + 1) % bounds.length]
    const next: Point[] = []
    for (let j = 0; j < poly.length; j++) {
      const p = poly[j],
        q = poly[(j + 1) % poly.length]
      const d = side(left, right, p) * sign,
        t = side(left, right, q) * sign
      if (d >= 0) next.push(p)
      if (d < 0 !== t < 0) {
        const f = d / (d - t)
        next.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f])
      }
    }
    poly = next
    if (!poly.length) return
  }
  if (poly.length < 3) return
  let area = 0
  for (let i = 1; i < poly.length - 1; i++) area += Math.abs(side(poly[0], poly[i], poly[i + 1]))
  if (area < 0.005) return
  return poly.reduce(([a, b], [x, y]): Point => [a + x / poly.length, b + y / poly.length], [0, 0] as Point)
}
export function depthAt(p: Surface, [x, y]: Point) {
  const [u, v, w] = p.normal
  const [cx, cy, cz] = p.frame.o
  return cz - ((x - cx) * u + (y - cy) * v) / w
}
// Resolve occlusion by comparing the plane equations only where projected
// polygons actually overlap. Sorting centroids alone fails near the hinges.
function visibleOrder(input: Surface[]) {
  const faces = input.filter((p) => Math.abs(p.normal[2]) > 1e-5).sort((a, b) => a.depth - b.depth)
  const before = faces.map(() => new Set<number>())
  faces.forEach((a, i) =>
    faces.slice(i + 1).forEach((b, k) => {
      const j = i + 1 + k
      const point = overlap(a, b)
      if (!point) return
      if (depthAt(a, point) < depthAt(b, point)) before[j].add(i)
      else before[i].add(j)
    }),
  )
  const result: Surface[] = []
  const remaining = new Set(faces.map((_, i) => i))
  while (remaining.size) {
    const ids = [...remaining]
    const id = ids.find((i) => !before[i].size) ?? ids[0]
    result.push(faces[id])
    remaining.delete(id)
    before.forEach((set) => set.delete(id))
  }
  return result
}
export function view(s: Size, fold: number, cam: Camera, width: number, height: number) {
  const panels = carton(s, fold)
  const spin = (v: Vec) => rotate(v, cam.yaw, cam.pitch)
  const world = panels.flatMap((p) => p.shape.map((q) => locate(p.frame, q)))
  const points = world.map(spin)
  const min = (i: number) => Math.min(...points.map((e) => e[i]))
  const max = (i: number) => Math.max(...points.map((e) => e[i]))
  const x0 = min(0),
    x1 = max(0),
    y0 = min(1),
    y1 = max(1)
  const fit = Math.min(width / Math.max(x1 - x0, 1), height / Math.max(y1 - y0, 1))
  // Use the complete carton diagonal as the lower bound for camera distance.
  const diagonal = Math.hypot(s.w, s.h, s.d)
  const scale = Math.min(fit * 0.82, (Math.min(width, height) * 0.92) / diagonal)
  const tx = width * 0.5 - (scale * (x1 + x0)) / 2,
    ty = height * 0.49 - (scale * (y1 + y0)) / 2
  const surfaces = visibleOrder(
    panels.map((panel) => {
      const { frame: f } = panel
      const frame = { u: spin(f.u), v: spin(f.v), o: spin(f.o) }
      const points = panel.shape.map((p) => locate(frame, p))
      const normal = cross(frame.u, frame.v)
      const depth = points.reduce((z, v) => z + v[2], 0) / points.length
      return { panel, frame, points, normal, depth }
    }),
  )
  const floor = Math.max(...world.map((p) => p[1]))
  const shade = world.map(([x, y, z]) => spin([x + (floor - y) * 0.29, floor, z - (floor - y) * 0.23]))
  const contact = world.filter((v) => floor - v[1] < 0.001).map(spin)
  const cameraDown = cam.pitch >= -1
  return { surfaces, scale, tx, ty, y1, shade: cameraDown ? [] : shade, contact, span: x1 - x0 }
}
// Monotone-chain hull for the silhouette projected onto the studio floor.
export function hull(points: Vec[]): Point[] {
  const p = points.map(([x, y]): Point => [x, y]).sort(([x, y], [a, b]) => x - a || y - b)
  function half(values: Point[]) {
    const stack: Point[] = []
    for (const v of values) {
      while (stack.length >= 2 && side(stack[stack.length - 2], stack[stack.length - 1], v) <= 0) stack.pop()
      stack.push(v)
    }
    return stack.slice(0, -1)
  }
  return [...half(p), ...half(p.reverse())]
}

export const light = (n: Vec) => Math.max(0, dot(n, [-0.44, -0.69, 0.576]))
