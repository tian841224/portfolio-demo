import { describe, expect, test } from 'vitest'
import { entrance, free, localX, step, Walker } from './floorplan'

for (const layout of ['east', 'west'] as const) {
  describe(layout, () => {
    const at = (x: number, z: number) => ({ ...entrance(layout), x: localX(layout, x), z, yaw: 0 })
    const sign = layout === 'east' ? 1 : -1

    test('五個導覽起點皆位於無碰撞的正確房間', () => {
      for (let room = 0; room < 5; room++) {
        const p = entrance(layout, room)
        expect(p.room).toBe(room)
        expect(free(layout, p.x, p.z)).toBe(true)
      }
    })

    test('主臥門口與衛浴、書房或次臥相通，走廊可通行', () => {
      const start = at(156, 147)
      const hall = step(layout, start, 12, 0)
      const main = step(layout, hall, 0, sign * 70)
      expect(main.room).toBe(2)
      expect(main.x).toBeCloseTo(localX(layout, 226))
      const bathroom = step(layout, main, -90, 0)
      expect(bathroom.room).toBe(4)
      expect(bathroom.z).toBeCloseTo(225)
      const next = step(layout, step(layout, main, 0, sign * 53), -40, 0)
      expect(next.room).toBe(3)
      expect(next.z).toBeCloseTo(175)
    })

    test("廚房能穿越桌椅與料理檯，衛浴繞過玻璃進淋浴區", () => {
      const atPoint=(x:number,z:number)=>free(layout,localX(layout,x),z)
      expect(atPoint(215,210)).toBe(false)
      expect(atPoint(226,210)).toBe(true)
      expect(atPoint(226,197)).toBe(true)
      for(let z=160;z<=202;z++)expect(atPoint(81,z)).toBe(true)
      for(let x=81;x<=152;x++)expect(atPoint(x,203)).toBe(true)
      for(let z=52;z<=120;z++)expect(atPoint(250,z)).toBe(true)
    })

    test('長距離移動不穿過隔牆、家具及外牆', () => {
      const wall = step(layout, at(160, 100), 0, sign * 900)
      const desk = step(layout, at(156, 100), 0, -sign * 900)
      const window = step(layout, at(139, 78), 1000, 0)
      expect(localX(layout, wall.x)).toBeLessThan(189)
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
      expect(slow.pose.yaw - before).toBeCloseTo(.176)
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
  expect(w.pose.yaw).toBeCloseTo(start.yaw - .176)
  w.input('right', true, 1700)
  w.input('right', false, 2950)
  expect(w.pose.yaw).toBeCloseTo(start.yaw, 1)
})
