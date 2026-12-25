import { expect, test } from 'vitest'
import { casing, doors, fixtures, furniture, hall, jamb, walls } from './dimensions'
import { localX } from './floorplan'
import { plans, rooms } from './homes'
import { measurements } from './measurements'

for (const layout of ['east', 'west'] as const) {
  const east = layout === 'east'
  const f = fixtures[layout]
  test(`${layout} 主臥、走廊與門寬使用兩側實際邊界，換戶只鏡射一次`, () => {
    const [space, door] = measurements(layout, 2)
    const [passage] = measurements(layout, 5)
    expect(space.from[0]).toBeCloseTo(localX(layout, f.closet[2]))
    expect(space.to[0]).toBeCloseTo(localX(layout, f.master[0]))
    expect(door.from).toEqual([localX(layout, doors.main.left + jamb), doors.main.z])
    expect(door.to).toEqual([localX(layout, doors.main.right - jamb), doors.main.z])
    expect([passage.from[1], passage.to[1]]).toEqual([hall[1], hall[3]])
    expect([space.cm, door.cm, passage.cm]).toEqual(east ? [119, 89, 96] : [163, 99, 107])
  })

  test(`${layout} 十二段淨距皆按室內坪數換算，線段觸邊且不穿過任何實體`, () => {
    const obstacles = [...walls, ...casing, ...furniture(layout)]
    const scale = 100 * Math.sqrt((plans[layout].inside * (400 / 121)) / (309 * 212))
    const lines = rooms(layout).flatMap((_, room) => measurements(layout, room))
    expect(lines).toHaveLength(12)
    for (const { label, from, to, cm } of lines) {
      const [x, z] = [localX(layout, from[0]), from[1]]
      const [u, v] = [localX(layout, to[0]), to[1]]
      expect(cm, label).toBe(Math.round(Math.hypot(x - u, z - v) * scale))
      for (const [px, pz] of [
        [x, z],
        [u, v],
      ]) {
        expect(
          obstacles.some(([l, t, r, b]) => px >= l && px <= r && pz >= t && pz <= b),
          label,
        ).toBe(true)
      }
      // Each segment is horizontal or vertical. Exclude its two endpoints.
      const crosses = obstacles.some(([l, t, r, b]) =>
        x === u ? x >= l && x <= r && z < b && v > t : z >= t && z <= b && x < r && u > l,
      )
      expect(crosses, label).toBe(false)
    }
  })
}
