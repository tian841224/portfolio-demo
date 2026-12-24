import { expect, test } from 'vitest'
import { camera, centre, filmMatrix, halfScreen, screen, screenTop, spectator } from './auditorium.ts'

test('前排銀幕較大、後排視點較高，走道兩側距離大於相鄰座位', () => {
  let previous = Infinity
  for (const row of 'ABCDEFGH') {
    const { project } = camera(row + '5', 1100, 550)
    const width = project(halfScreen, screen.bottom, 0)[0] - project(-halfScreen, screen.bottom, 0)[0]
    expect(width).toBeLessThan(previous)
    previous = width
  }
  expect(spectator('A5').y).toBeLessThan(spectator('H5').y)
  expect(centre(3) - centre(2)).toBeGreaterThan(centre(4) - centre(3))
  expect(centre(9) - centre(8)).toBeGreaterThan(centre(10) - centre(9))
})

test('左右極座的近側銀幕較高，兩邊的透視互為鏡像', () => {
  function edges(seat: string) {
    const { project } = camera(seat, 1000, 500)
    return [-halfScreen, halfScreen].map(x => project(x, screen.bottom, 0)[1] - project(x, screenTop, 0)[1])
  }
  const left = edges('A1'), right = edges('A10')
  expect(left[0]).toBeGreaterThan(left[1])
  expect(left[0]).toBeCloseTo(right[1])
  expect(left[1]).toBeCloseTo(right[0])
})

test('全部 80 席在手機及寬螢幕均保留完整四角，劇照投影與 3D 銀幕對齊', () => {
  for (const ratio of [1.65, 16 / 9, 2, 2.35]) {
    for (const row of 'ABCDEFGH') {
      for (let n = 1; n <= 10; n++) {
        const width = 480 * ratio
        const { project } = camera(row + n, width, 480)
        const m = filmMatrix(project)
        for (const u of [0, 1923]) {
          for (const v of [0, 818]) {
            const w = m[3] * u + m[7] * v + m[15]
            const x = (m[0] * u + m[4] * v + m[12]) / w
            const y = (m[1] * u + m[5] * v + m[13]) / w
            const point = project(u ? halfScreen : -halfScreen, v ? screen.bottom : screenTop, 0)
            expect(x).toBeCloseTo(point[0])
            expect(y).toBeCloseTo(point[1])
            expect(x > 0 && x < width && y > 0 && y < 480).toBe(true)
          }
        }
      }
    }
  }
})
