// World units are metres. The screen is at z = 0, the audience faces -z.
export type Point = [x: number, y: number, z: number]
export type Project = (x: number, y: number, z: number) => Point

export const screen = { width: 8.4, height: 8.4 * 818 / 1923, bottom: 1.14 }
export const halfScreen = screen.width / 2
export const screenTop = screen.bottom + screen.height
export const rowDepth = (row: number) => 5.96 + row * 1.16
export const level = (row: number) => row * .145
export const centre = (seat: number) => (seat - 5.5) * .78 + (seat < 3 ? -1 : seat > 8 ? 1 : 0)

export function spectator(seat: string) {
  const valid = /^[A-H](10|[1-9])$/.test(seat) ? seat : 'E5'
  const row = valid.charCodeAt(0) - 65
  return { row, x: centre(Number(valid.slice(1))), y: level(row) + 1.2, z: rowDepth(row) }
}

export function camera(seat: string, width: number, height: number) {
  const eye = spectator(seat)
  // Turn the head towards the midpoint of the two visible screen edges.
  const yaw = (Math.atan2(halfScreen - eye.x, eye.z) + Math.atan2(-halfScreen - eye.x, eye.z)) / 2
  const distance = Math.hypot(eye.x, eye.z)
  // Front rows look up towards the upper edge. Farther back, include the
  // staggered foreground at the bottom of the viewer's field of vision.
  const offset = .102 * Math.exp(-.8 * eye.row) - .08
  const pitch = (Math.atan2(screenTop - eye.y, distance) + Math.atan2(screen.bottom - eye.y, distance)) / 2 + offset
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  const focal = Math.min(width * .655, height * 1.33)
  const project: Project = (x, y, z) => {
    const dx = x - eye.x, dy = y - eye.y, dz = eye.z - z
    const forward = sy * dx + cy * dz
    const depth = Math.max(.04, cp * forward + sp * dy)
    return [
      width * .5 + focal * (cy * dx - sy * dz) / depth,
      height * .5 - focal * (cp * dy - sp * forward) / depth,
      depth,
    ]
  }
  return { eye, project }
}

// Compose the projected screen plane in homogeneous coordinates. The browser
// samples the original still with perspective correction even at extreme angles.
export function filmMatrix(project: Project) {
  function corner(x: number, y: number) {
    const [u, v, z] = project(x, y, 0)
    return [u * z, v * z, z]
  }
  const o = corner(-halfScreen, screenTop)
  const a = corner(halfScreen, screenTop)
  const b = corner(-halfScreen, screen.bottom)
  const dx = a.map((v, i) => (v - o[i]) / 1923)
  const dy = b.map((v, i) => (v - o[i]) / 818)
  return [dx[0], dx[1], 0, dx[2], dy[0], dy[1], 0, dy[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]]
}
