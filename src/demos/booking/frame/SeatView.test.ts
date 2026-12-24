import { expect, test } from 'vitest'
import { advance, still, rowDepth, level, camera, centre, filmMatrix, halfScreen, screen, screenTop, spectator } from './auditorium.ts'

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

test('相機從現有位置移動，切換目的地保留連續速度且沿階梯上升', () => {
  const origin = spectator('A1')
  const back = spectator('H10')
  const front = spectator('A5')
  let motion = still(origin)
  for (let i=0;i<9;i++) motion = advance(motion, back, 1/60, 14)
  expect(motion.eye.x).toBeGreaterThan(origin.x)
  expect(motion.eye.x).toBeLessThan(back.x)
  expect(motion.eye.z).toBeCloseTo(rowDepth(motion.eye.row))
  expect(motion.eye.y).toBeCloseTo(level(motion.eye.row)+1.2)
  const reverse = advance(motion,front,0,14)
  expect(reverse.eye.x).toBeCloseTo(motion.eye.x)
  expect(reverse.vr).toBeCloseTo(motion.vr)
  expect(reverse.vx).toBeCloseTo(motion.vx)
  for (let i=0;i<65;i++) motion = advance(motion,front,1/60,14)
  expect(motion.eye).toBe(front)
})

test('同時間下，60 與 120 Hz 的銀幕位置及前排座椅視差一致', () => {
  function sample(rate:number) {
    let motion = still(spectator('E4'))
    for (let i=0;i<rate/10;i++) motion = advance(motion,spectator('E9'),1/rate,16)
    const {project}=camera(motion.eye,1100,590)
    return [project(0,screenTop,0)[0],project(centre(6),1.34,rowDepth(2))[0]]
  }
  const [screen60, seat60]=sample(60), [screen120, seat120]=sample(120)
  expect(screen60).toBeCloseTo(screen120)
  expect(seat60).toBeCloseTo(seat120)
  const {project}=camera('E4',1100,590)
  expect(Math.abs(project(centre(6),1.34,rowDepth(2))[0]-seat60)).toBeGreaterThan(Math.abs(project(0,screenTop,0)[0]-screen60))
})
