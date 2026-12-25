import { expect, test } from 'vitest'
import { automatic, cancel, issue, runs, type Ledger } from './booking'
import { departures, nearDays, searchOn } from './board'
import { at, count, initialSearch, lastDay, plusDay, stops, today, unavailable } from './timetable'

const now = Date.parse('2026-12-25T07:30:00+08:00')
const query = { ...initialSearch(now), from: 4, to: 1, children: 1 }
const start = (q = query): Ledger => ({ history: [], draft: { query: q, legs: [] } })

test('跨年、末日和同一天折返的候選日期都在可售範圍內', () => {
  const min = today(now),
    max = lastDay(now)
  expect(nearDays('2026-12-31', min, max, 3)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  expect(nearDays(min, min, max, 5)).toEqual([0, 1, 2, 3, 4].map((n) => plusDay(min, n)))
  expect(nearDays(max, min, max, 3)).toEqual([-2, -1, 0].map((n) => plusDay(max, n)))
  expect(nearDays(max, max, max, 5)).toEqual([max])
  expect(searchOn(query, max, false)).toMatchObject({ day: max, back: max })
  expect(searchOn(query, max, true)).toMatchObject({ day: query.day, back: max })
})

test('週末鹽津往木川，快車晚出發卻更早抵達，可比較各日的實際餘席', () => {
  const book = start()
  const list = departures(book, now, undefined, 1)
  const times = list.options.map((t) => [t.code, at(t.departure), at(t.arrival), t.total])
  expect(times).toContainEqual(['104', '09:25', '11:03', 255])
  expect(times).toContainEqual(['216', '09:37', '10:47', 390])
  expect(list.options[1].code).toBe('104')
  expect(departures(book, now, undefined, 1, 'arrival').options[1].code).toBe('216')
  expect(departures(book, now, undefined, 1, 'fare').options[0].code).toBe('104')
  expect(list.dates.map((d) => [d.available.length, d.seats])).toEqual([
    [2, 20],
    [3, 31],
    [3, 28],
    [2, 20],
    [2, 20],
  ])
  expect(departures(book, now, undefined, 1, 'time', true).options).toHaveLength(3)
})

test('加班車同日折返、改訂散座再退款，兩段席位和價差都回到原值', () => {
  const q = { ...query, round: true, back: query.day }
  const book = start(q)
  const out = runs(book).find((t) => t.code === '216')!
  const inbound = departures(book, now, out, 1)
  expect(inbound.canWiden).toBe(true)
  expect(inbound.active.available).toHaveLength(0)
  expect(inbound.dates[1].available.length).toBeGreaterThan(0)
  const back = runs(book, out).find((t) => t.code === '213')!
  expect([at(back.departure), at(back.arrival)]).toEqual(['13:40', '14:50'])
  const paid = issue({ ...book, draft: { query: q, legs: [automatic(out, q), automatic(back, q)] } }, now)
  const id = paid.history[0].ticket.id
  const change = { id, revision: 1 }
  const editing = { ...paid, draft: { query: q, legs: [], change } }
  const current = (b: Ledger, first?: typeof out) => departures(b, now, first).active.seats
  expect(current(paid)).toBe(current(book) - 2)
  expect(current(paid, out)).toBe(current(book, out) - 2)
  expect(current(editing)).toBe(current(book))
  const local = runs(editing).find((t) => t.code === '104')!
  const edited = issue(
    { ...editing, draft: { query: q, legs: [automatic(local, q), automatic(back, q)], change } },
    now,
  )
  expect(runs(edited).find((t) => t.code === '216')!.seats).toEqual(out.seats)
  expect(runs(edited).find((t) => t.code === '104')!.seats).toEqual([])
  const refunded = cancel(edited, id, 2, now)
  expect(refunded.history.map((row) => row.amount)).toEqual([-645, -135, 780])
  expect(runs(refunded)).toEqual(runs(book))
  expect(runs(refunded, out)).toEqual(runs(book, out))
})

test('六站正反方向的時段、餘席與抵達順序採實際上車站時間', () => {
  for (const [from] of stops.entries())
    for (const [to] of stops.entries()) {
      if (from === to) continue
      const q = { ...query, from, to, adults: 3 }
      const book = start(q)
      const all = runs(book)
      const expected = all.filter((t) => !unavailable(t, count(q), now))
      expect(new Set(all.map((t) => t.code)).size).toBe(all.length)
      expect(all.every((t, i) => t.departure < t.arrival && (!i || all[i - 1].departure <= t.departure))).toBe(true)
      const legs = [1, 2, 3].map((i) => departures(book, now, undefined, i, 'arrival', true))
      const slices = legs.map((v) => v.options.map((t) => t.code))
      expect(slices.flat().sort()).toEqual(expected.map((t) => t.code).sort())
      expect(legs[0].options.every((t) => t.departure < 720)).toBe(true)
      expect(legs[1].options.every((t) => t.departure >= 720 && t.departure < 1020)).toBe(true)
      expect(legs[2].options.every((t) => t.departure >= 1020)).toBe(true)
      for (const leg of legs) {
        expect(leg.options.every((t, i) => !i || leg.options[i - 1].arrival <= t.arrival)).toBe(true)
        expect(leg.active.seats).toBe(leg.options.reduce((sum, t) => sum + t.seats.length, 0))
      }
    }
})
