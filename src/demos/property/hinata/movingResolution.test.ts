import { expect, test } from 'vitest'
import { MovingResolution } from './movingResolution'

function profile(software = false) {
  const budget = new MovingResolution(software)
  let stamp = 1
  return (duration: number, idle = 0) => {
    stamp += idle
    const limit = budget.begin(stamp)
    budget.complete(stamp, stamp + duration)
    stamp += duration
    return limit
  }
}

test('拖曳每隔 100 ms 移動，輸入間隔與分散的長幀不會合計成持續卡頓', () => {
  const frame = profile()
  for (let i = 0; i < 12; i++) expect(frame(16, 84)).toBe(Infinity)
  for (let i = 0; i < 12; i++) expect(frame(52, 48)).toBe(Infinity)
  for (let i = 0; i < 12; i++) expect(frame(i % 3 ? 52 : 16)).toBe(Infinity)
})
test('只有相連長幀降低移動解析，持續順暢或中斷手勢可回升', () => {
  const frame = profile()
  for (let i = 0; i < 3; i++) expect(frame(50)).toBe(Infinity)
  for (let i = 0; i < 12; i++) expect(frame(16)).toBe(760)
  expect(frame(16)).toBe(Infinity)
  for (let i = 0; i < 3; i++) frame(101)
  expect(frame(16)).toBe(580)
  expect(frame(16, 300)).toBe(Infinity)
  for (let i = 0; i < 3; i++) frame(101)
  expect(frame(16, 84)).toBe(760)
  expect(frame(16, 84)).toBe(Infinity)
})
test('軟體繪圖起步留有餘裕，連續卡頓時降至寬 360，順暢後可回升', () => {
  const frame = profile(true)
  for (let i = 0; i < 3; i++) expect(frame(150)).toBe(460)
  for (let i = 0; i < 12; i++) expect(frame(16)).toBe(360)
  expect(frame(16)).toBe(460)
})
