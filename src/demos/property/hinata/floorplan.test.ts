import {
  casing,
  centre,
  chairFoot,
  dining,
  doors,
  fixtures,
  footprint,
  furniture,
  hall,
  jamb,
  ping,
  units,
  walls,
  windows,
  type Rect,
} from './dimensions'
import { plans } from './homes'
import { describe, expect, test } from 'vitest'
import { entrance, free, localX, step, Walker } from './floorplan'

for (const layout of ['east', 'west'] as const) {
  describe(layout, () => {
    const at = (x: number, z: number) => ({ ...entrance(layout), x: localX(layout, x), z, yaw: 0 })
    const sign = layout === 'east' ? 1 : -1

    test('六個導覽起點皆位於無碰撞的正確房間', () => {
      for (let room = 0; room < 6; room++) {
        const p = entrance(layout, room)
        expect(p.room).toBe(room)
        expect(free(layout, p.x, p.z)).toBe(true)
      }
    })

    const u = units(layout)
    const f = fixtures[layout]
    const overlaps = (a: Rect, b: Rect) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

    test('房間出入共用走道，去浴廁、書房或次臥不必穿過主臥', () => {
      const junction = step(layout, at(156, 140), 0, sign * 74)
      expect(junction.room).toBe(5)
      expect(junction.x).toBeCloseTo(localX(layout, 230))
      const main = step(layout, step(layout, junction, 0, sign * 24), 70, 0)
      expect(main.room).toBe(2)
      expect(main.z).toBeCloseTo(70)
      const bath = step(layout, step(layout, junction, 0, sign * 5), -85, 0)
      expect(bath.room).toBe(4)
      expect(bath.z).toBeCloseTo(225)
      const next = step(layout, step(layout, junction, 0, sign * 51), -36, 0)
      expect(next.room).toBe(3)
      expect(next.z).toBeCloseTo(176)
    })

    test('主建物坪數定比例，雙人床與次臥床頭靠牆，床腳不對窗', () => {
      const building = centre(footprint)
      expect((building.w * building.d) / (u * u * ping)).toBeCloseTo(plans[layout].inside)
      const beds = layout === 'east' ? [f.master] : [f.master, f.secondary]
      for (const bed of beds) {
        expect(352 - bed[2]).toBeLessThan(u * 0.05)
        expect(centre(bed).w / u).toBeCloseTo(2.06)
        expect(windows(layout).some((w) => w.wall === 354 && w.start < bed[3] && w.end > bed[1])).toBe(false)
      }
      expect((f.master[0] - f.closet[2]) / u).toBeGreaterThan(1.1)
      expect((f.master[1] - 30) / u).toBeGreaterThan(0.49)
      expect((119 - f.master[3]) / u).toBeGreaterThan(0.46)
    })

    test('走廊、門框與玄關開啟範圍沒有櫃子或桌椅', () => {
      expect(centre(hall).d / u).toBeGreaterThan(0.94)
      const pieces = furniture(layout)
      expect(pieces.some((rect) => overlaps(rect, hall))).toBe(false)
      for (const door of Object.values(doors)) {
        const { left, right, z, pocket } = door
        expect((right - left - 2 * jamb) / u).toBeGreaterThan(0.79)
        const reach = pocket ? 7 : right - left
        const opening: Rect = [left, z - reach, right, z + 7]
        expect(pieces.filter((rect) => overlaps(rect, opening))).toEqual([])
      }
      expect(f.media[3]).toBeLessThan(hall[1])
    })

    test('直徑 75 公分可沿玄關與走道連續抵達十五個日常使用位置', () => {
      // Each route starts at the entrance or a point on the shared spine.
      // The shortest distance from an axis-aligned segment to a box checks
      // the entire swept disc, including bends, without sampling a grid.
      type Point = readonly [x: number, z: number]
      const spine: Point[] = [[155,217],[155,213],[155,201],[155,169],[155,140],[201,140],[328,140]]
      const routes: Record<string, Point[]> = {
        玄關餐區走道: spine,
        開放廚房與檯前: [[155,201],[120,201],[83,201],[83,198]],
        客廳與茶几: [[155,140],[153,140],[153,88],[153,92],[139,92]],
        主臥床尾與拉門衣櫃: [[258,140],[258,84],[258,75],[261,75],[250,75],[250,69]],
        衛浴與淋浴: [[234,140],[234,181],[237,181],[237,224],[235,224]],
        書房或次臥與書桌: [[281,140],[281,184],[277,184],[286,184],[286,190]],
      }
      const obstacles = [...walls, ...casing, ...furniture(layout)]
      for (const [label, path] of Object.entries(routes)) {
        for (let i = 1; i < path.length; i++) {
          const [x, z] = path[i - 1]
          const [xx, zz] = path[i]
          expect(x === xx || z === zz).toBe(true)
          const left = Math.min(x, xx), right = Math.max(x, xx)
          const top = Math.min(z, zz), bottom = Math.max(z, zz)
          let clearance = Math.min(left - 47, 352 - right, top - 30, 238 - bottom)
          for (const [a, b, c, e] of obstacles) {
            const dx = Math.max(a - right, left - c, 0)
            const dz = Math.max(b - bottom, top - e, 0)
            clearance = Math.min(clearance, Math.hypot(dx, dz))
          }
          expect((2 * clearance) / u, label + ' 第 ' + i + ' 段').toBeGreaterThanOrEqual(0.75)
        }
      }
    })

    test('餐椅後方與冰箱、爐台、茶几間保留至少 75 公分', () => {
      expect((dining.top[0] - f.galley[2]) / u).toBeGreaterThan(0.8)
      for (const c of dining.chairs) {
        const area = chairFoot(c.x, c.z, c.back)
        expect((f.stove[1] - area[3]) / u).toBeGreaterThan(0.75)
        expect((area[1] - f.coffee[3]) / u).toBeGreaterThan(0.75)
      }
    })

    test('廚房能穿越桌椅與料理檯，衛浴繞過玻璃進淋浴區', () => {
      const atPoint = (x: number, z: number) => free(layout, localX(layout, x), z)
      expect(atPoint(215, 210)).toBe(false)
      expect(atPoint(226, 210)).toBe(false)
      expect(atPoint(230, 210)).toBe(true)
      expect(atPoint(218, 197)).toBe(false)
      for (let z = 151; z <= 223; z++) expect(atPoint(235, z)).toBe(true)
      expect((254 - f.toilet[2]) / u).toBeGreaterThan(0.85)
      if (layout === 'west')
        expect((f.secondary[1] - chairFoot(f.chair.x, f.chair.z, f.chair.back)[3]) / u).toBeGreaterThan(0.55)
      for (let z = 160; z <= 202; z++) expect(atPoint(81, z)).toBe(true)
      for (let x = 81; x <= 152; x++) expect(atPoint(x, 203)).toBe(true)
      for (let z = 52; z <= 135; z++) expect(atPoint(250, z)).toBe(true)
    })

    test('長距離移動不穿過隔牆、家具及外牆', () => {
      const wall = step(layout, at(160, 100), 0, sign * 900)
      const desk = step(layout, at(156, 100), 0, -sign * 900)
      const window = step(layout, at(139, 78), 1000, 0)
      expect(localX(layout, wall.x)).toBeLessThan(193)
      expect(localX(layout, desk.x)).toBeGreaterThan(121)
      expect(window.z).toBeGreaterThan(35)
      for (const p of [wall, desk, window]) expect(free(layout, p.x, p.z)).toBe(true)
    })

    test('無動畫幀的按壓與連續更新的移動距離相同，短按仍能轉向', () => {
      function run(interval: number) {
        const walker = new Walker(layout, entrance(layout))
        walker.input('back', true, 100)
        for (let t = 100; t < 660; t += interval) walker.tick(t)
        walker.input('back', false, 660)
        return walker
      }
      const slow = run(900)
      const fast = run(16)
      expect(slow.pose.z).toBeCloseTo(fast.pose.z)
      expect(slow.pose.room).toBe(1)
      const before = slow.pose.yaw
      slow.input('right', true, 700)
      slow.input('right', false, 702)
      expect(slow.pose.yaw - before).toBeCloseTo(0.176)
      expect(slow.moving).toBe(false)
    })
  })
}

test('低幀率時以按鍵事件時間修正延遲送達的放開事件', () => {
  const start = entrance('east')
  const w = new Walker('east', start)
  w.input('left', true, 20)
  w.tick(850)
  w.tick(1650)
  w.input('left', false, 28)
  expect(w.pose.yaw).toBeCloseTo(start.yaw - 0.176)
  w.input('right', true, 1700)
  w.input('right', false, 2950)
  expect(w.pose.yaw).toBeCloseTo(start.yaw, 1)
})
