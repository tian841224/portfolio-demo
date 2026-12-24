import type { Layout } from './homes'

// The plan's 400 × 262 drawing is our common coordinate system. View azimuth
// starts at -Z and increases clockwise. Mirror exactly once for the B unit.
export type Pose = { x: number; z: number; yaw: number; pitch: number; room: number }
export type WalkKey = 'forward' | 'back' | 'left' | 'right' | 'strafeLeft' | 'strafeRight'
export type WalkHandle = {
  move: (key: WalkKey, pressed: boolean) => void
  visit: (room: number) => void
  turn: (radians: number) => void
  reset: () => void
}

export type Rect = readonly [x1: number, z1: number, x2: number, z2: number]
export const walls: Rect[] = [
  [210, 28, 214, 115], [210, 144, 214, 155],
  [198, 153, 213, 157], [240, 153, 264, 157], [294, 153, 354, 157],
  [196, 155, 200, 240], [254, 155, 258, 240],
]

export function furniture(layout: Layout): Rect[] {
  return [
    [50, 43, 78, 129], [78, 39, 88, 47], [91, 66, 121, 116], [188, 54, 210, 127], [157, 38, 184, 58],
    [45, 156, 66, 235], [66, 217, 130, 240], [94, 149, 144, 190],
    [215, 30, 238, 104], [layout === 'east' ? 267 : 262, 34, layout === 'east' ? 282 : 277, 50], [layout === 'east' ? 267 : 262, 52, layout === 'east' ? 350 : 345, 118],
    [201, 164, 217, 186], [233, 186, 252, 203], [200, 209, 219, 211],
    ...layout === 'east' ? [
      [272, 216, 350, 236], [308, 200, 322, 216], [338, 164, 349, 209],
    ] as Rect[] : [
      [266, 192, 349, 234], [304, 159, 350, 174], [318, 172, 335, 185],
    ] as Rect[],
  ]
}

const obstacles = {
  east: [...walls, ...furniture('east')],
  west: [...walls, ...furniture('west')],
}

export const localX = (layout: Layout, x: number) => layout === 'east' ? x : 400 - x
export const units = (layout: Layout) => layout === 'east' ? 35.4 : 31.8

export function roomAt(layout: Layout, x: number, z: number) {
  const u = localX(layout, x)
  if (z >= 155 && u > 198) return u > 256 ? 3 : 4
  if (u > 212) return 2
  return z >= 151 ? 1 : 0
}

export function entrance(layout: Layout, room = 0): Pose {
  const east = layout === 'east'
  const points = [
    [156, 147, -.69, -.21],
    [184, 151, -2.13, -.19],
    [266, 143, -.06, -.33],
    east ? [277, 169, 2.36, -.21] : [271, 174, 1.83, -.2],
    [226, 159, -2.73, -.45],
  ]
  const [x, z, yaw, pitch] = points[room] ?? points[0]
  return { x: localX(layout, x), z, yaw: east ? yaw : -yaw, pitch, room: roomAt(layout, localX(layout, x), z) }
}

export function free(layout: Layout, x: number, z: number) {
  const r = 6.4
  const u = localX(layout, x)
  if (u < 47 + r || u > 352 - r || z < 30 + r || z > 238 - r) return false
  return !obstacles[layout].some(([x1, z1, x2, z2]) => {
    const dx = Math.max(x1 - u, 0, u - x2)
    const dz = Math.max(z1 - z, 0, z - z2)
    return dx * dx + dz * dz < r * r
  })
}

// Small swept steps prevent tunnelling at low frame rates. Resolve each axis
// separately so a glancing collision slides naturally along the wall.
export function step(layout: Layout, pose: Pose, forward: number, sideways: number) {
  const steps = Math.ceil(Math.hypot(forward, sideways) / 2)
  if (steps === 0) return pose
  const dx = (forward * Math.sin(pose.yaw) + sideways * Math.cos(pose.yaw)) / steps
  const dz = (sideways * Math.sin(pose.yaw) - forward * Math.cos(pose.yaw)) / steps
  let { x, z } = pose
  for (let i = 0; i < steps; i++) {
    if (free(layout, x + dx, z)) x += dx
    if (free(layout, x, z + dz)) z += dz
  }
  return { ...pose, x, z, room: roomAt(layout, x, z) }
}

// Integrate at input boundaries as well as frames. A key may be pressed and
// released between two frames, particularly under software WebGL rendering.
export class Walker {
  private held = new Map<WalkKey, number>()
  private last = 0
  private turnTime = 0
  constructor(private layout: Layout, public pose: Pose) {}

  get moving() { return this.held.size > 0 }
  clear() { this.held.clear() }

  private advance(ms: number, only?: WalkKey) {
    const value = (key: WalkKey) => Number(only ? only === key : this.held.has(key))
    const forward = value('forward') - value('back')
    const sideways = value('strafeRight') - value('strafeLeft')
    const turn = value('right') - value('left')
    const n = Math.ceil(ms / 30)
    const seconds = ms / 1000 / n
    const speed = units(this.layout) * 1.48 * seconds / Math.max(1, Math.hypot(forward, sideways))
    for (let i = 0; i < n; i++) {
      this.pose = step(this.layout, { ...this.pose, yaw: this.pose.yaw + turn * seconds * 1.76 }, forward * speed, sideways * speed)
    }
  }

  tick(now: number) {
    if (now <= this.last) return
    if (this.moving) {
      const frame = Math.min(100, now - this.last)
      this.advance(frame)
      this.turnTime += frame
    }
    this.last = now
  }

  input(key: WalkKey, down: boolean, now: number) {
    const began = this.held.get(key)
    if (down && began === undefined) {
      this.tick(now)
      if (!this.moving) this.turnTime = 0
      else this.turnTime = NaN
      this.held.set(key, now)
    } else if (!down && began !== undefined) {
      const duration = Math.max(100, now - began)
      if (Number.isFinite(this.turnTime)) {
        // A queued keyup may have happened before the most recent animation
        // callback. Correct a solitary turn against event time, and never
        // add a long GPU stall to a tap when rendering blocks the event loop.
        if (key === 'left' || key === 'right') {
          const correction = Math.min(105, duration - this.turnTime)
          this.pose = { ...this.pose, yaw: this.pose.yaw + correction * (key === 'left' ? -.00176 : .00176) }
        } else if (duration > this.turnTime) {
          this.advance(Math.min(600, duration - this.turnTime), key)
        }
        this.last = now
      } else {
        this.tick(now)
        if (now - began < 100) this.advance(100 - now + began, key)
      }
      this.held.delete(key)
    }
  }
}
