import { test, expect } from 'vitest'
import {
  budget,
  change,
  initial,
  decode,
  encode,
  earlier,
  schedule,
  validate,
  variant,
} from './itinerary'
test('兩天的車站往返、移動、等候和住宿各計算一次', () => {
  const p = initial()
  for (const d of p.days) {
    const { rows, end, back, conflicts } = schedule(d)
    expect(conflicts).toHaveLength(0)
    expect(end).toBe(
      d.start + back.mins + rows.reduce((s, r) => s + r.move.mins + r.wait + r.v.minutes, 0),
    )
  }
  const v = p.days[0].visits[0]
  const next = change(p, {
    kind: 'visit',
    day: 0,
    index: 0,
    to: 0,
    at: 0,
    v: { ...v, taxi: true, price: 250 },
  })
  expect(budget(next).total).toBe(budget(p).total + 250 + schedule(next.days[0]).rows[0].move.fee)
  expect(schedule(next.days[0]).rows[1].arrive).toBeLessThan(schedule(p.days[0]).rows[1].arrive)
})
test('跨日與雨備只重算尚未走過的停靠點，完成點的時間保留', () => {
  const p = change(initial(), { kind: 'finish', day: 0, id: 0 })
  const first = schedule(p.days[0]).rows[0]
  const wet = change(p, { kind: 'rain', day: 0, wet: true })
  expect(schedule(wet.days[0]).rows[0]).toEqual(first)
  expect(wet.days[0].visits.map(variant)).toEqual([0, 9, 2, 10])
  expect(() => change(wet, { kind: 'visit', day: 0, index: 0, to: 1, at: 0, v: first.v })).toThrow()
  const swap = change(wet, { kind: 'visit', day: 0, index: 2, to: 1, at: 1, v: p.days[0].visits[2] })
  expect(swap.days[1].visits.map(variant)).toEqual([4, 2, 5, 6, 7])
  expect(swap.days[0].visits).toHaveLength(3)
  expect(() => change(swap, { kind: 'finish', day: 0, id: 0 })).toThrow()
})
test('遇早到等候，延遲後避免衝突與過夜，提早建議可解決衝突', () => {
  const p = initial()
  const early = change(p, { kind: 'timing', day: 0, start: 390, taxiBack: false })
  expect(schedule(early.days[0]).rows[0].wait).toBeGreaterThan(0)
  const late = change(p, { kind: 'timing', day: 1, start: 870, taxiBack: false })
  expect(schedule(late.days[1]).rows[0].conflict).toBeTruthy()
  expect(() => change(late, { kind: 'finish', day: 1, id: 4 })).toThrow()
  expect(schedule({ ...late.days[1], start: earlier(late.days[1])! }).conflicts).toHaveLength(0)
  const delay = change(p, { kind: 'delay', day: 0, id: 0 })
  expect(schedule(delay.days[0]).rows[0].arrive).toBe(schedule(p.days[0]).rows[0].arrive + 15)
  expect(() =>
    validate({
      ...p,
      days: p.days.map((d) => ({
        ...d,
        start: 960,
        visits: d.visits.map((v) => ({ ...v, minutes: 180 })),
      })),
    }),
  ).toThrow()
})
test('分享與儲存均驗證行程內容，不接受重複景點或過高費用', () => {
  const p = initial()
  expect(decode(encode(p))).toEqual(p)
  expect(() => decode('not-a-trip')).toThrow()
  expect(() => change(p, { kind: 'room', cost: -100 })).toThrow()
  p.days[1].visits[0].id = 0
  expect(() => decode(encode(p))).toThrow()
})

test('移到備選省下預算，可跨日放回同一站且不得重複、改寫完成紀錄或清空一日', () => {
  const original = initial()
  const v = { ...original.days[0].visits[2], minutes: 75, price: 315, taxi: true }
  const plan = change(original, { kind: 'park', day: 0, index: 2, v })
  expect(plan.spare).toEqual([v])
  expect(budget(plan).total).toBe(budget(original).total - 125)
  const next = change(decode(encode(plan)), { kind: 'restore', day: 1, at: 2, id: v.id })
  expect(next.days[1].visits[2]).toEqual(v)
  expect(next.spare).toHaveLength(0)
  expect(() => change(next, { kind: 'restore', day: 1, at: 2, id: v.id })).toThrow()
  const walked = change(plan, { kind: 'finish', day: 0, id: 0 })
  expect(() =>
    change(walked, { kind: 'park', day: 0, index: 0, v: walked.days[0].visits[0] }),
  ).toThrow()
  expect(() => change(walked, { kind: 'restore', day: 0, at: 0, id: v.id })).toThrow()
  let last = walked
  for (let i = 0; i < 2; i++)
    last = change(last, { kind: 'park', day: 0, index: 1, v: last.days[0].visits[1] })
  expect(() => change(last, { kind: 'park', day: 0, index: 0, v: last.days[0].visits[0] })).toThrow(
    '至少',
  )
})

test('延後出發跟著今天的進度，跨日調整、臨時先不去和放回時不會帶往其他天', () => {
  const p = change(initial(), { kind: 'delay', day: 0, id: 0 })
  const moved = change(p, { kind: 'visit', day: 0, index: 0, v: p.days[0].visits[0], to: 1, at: 0 })
  expect(schedule(moved.days[0]).rows[0].depart).toBe(555)
  expect(schedule(moved.days[1]).rows[0].depart).toBe(510)
  let sent = change(moved, { kind: 'finish', day: 0, id: 1 })
  sent = change(sent, { kind: 'delay', day: 0, id: 2 })
  for (let i = 0; i < 2; i++)
    sent = change(sent, { kind: 'park', day: 0, index: 1, v: sent.days[0].visits[1] })
  const d = schedule(sent.days[0])
  expect(d.end).toBe(d.rows[0].leave + d.back.mins + 15)
  const restored = change(decode(encode(sent)), { kind: 'restore', day: 0, id: 2, at: 1 })
  expect(schedule(restored.days[0]).rows[1].depart).toBe(d.rows[0].leave + 15)
})
