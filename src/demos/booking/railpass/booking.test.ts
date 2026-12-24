import { afterEach, expect, test } from 'vitest'
import {
  allocated,
  automatic,
  cancel,
  issue,
  loadBook,
  newBook,
  runs,
  storageKey,
  type Ledger,
} from './booking'
import {
  at,
  count,
  departed,
  initialSearch,
  lastDay,
  plusDay,
  timetable,
  today,
  together,
  unavailable,
  validSearch,
} from './timetable'

afterEach(() => sessionStorage.clear())
const now = Date.parse('2027-03-31T08:00:00+08:00')
const request = (): Ledger => {
  const query = { ...initialSearch(now), children: 1 }
  const [train] = timetable(query, [])
  return { history: [], draft: { query, legs: [automatic(train, query)] } }
}

test('台灣跨日發車確認，已過時及回程可搭條件以實際上車站計', () => {
  const q = { ...initialSearch(now), day: today(now), back: today(now), round: true }
  const [first, second] = timetable(q, [])
  expect(departed(first, now)).toBe(true)
  expect(departed(second, now)).toBe(false)
  const [later] = timetable({ ...q, from: 3 }, [])
  expect(at(later.departure)).toBe('08:15')
  expect(departed(later, now)).toBe(false)
  expect(unavailable({ ...later, departure: first.arrival + 9 }, 1, now, first)).toBe('趕不上')
  expect(unavailable({ ...later, departure: first.arrival + 10 }, 1, now, first)).toBe('')
  expect(today(Date.parse('2027-04-01T16:01Z'))).toBe('2027-04-02')
  expect(validSearch({ ...q, back: plusDay(lastDay(now), 1) }, now)).toBe(false)
  expect(validSearch({ ...q, day: '2027-02-30' }, now)).toBe(false)
  expect(validSearch({ ...q, adults: 0 }, now)).toBe(false)
  expect(validSearch({ ...q, to: q.from }, now)).toBe(false)
})

test('連座不得跨走道或跨排，座位數和偏好不足時有可選散座', () => {
  expect(together(['01B', '01C'])).toBe(false)
  expect(together(['01D', '02A'])).toBe(false)
  expect(together(['01A', '01B'])).toBe(true)
  expect(together(['01B', '01C', '01D'])).toBe(true)
  const book = request()
  const second = runs(book)[1]
  expect(second.seats).toHaveLength(count(book.draft.query))
  expect(together(automatic(second, book.draft.query).seats)).toBe(false)
})

test('開票前重算剩餘、避免座位重複、避免舊版訂單重複操作，退款後還原', () => {
  const book = request()
  const invalid = request()
  invalid.draft.legs[0].seats = ['01A', '01A']
  expect(allocated(invalid, now)).toBeUndefined()
  expect(() => issue(invalid, now)).toThrow()
  const paid = issue(book, now)
  expect(() => issue(paid, now)).toThrow()
  expect(() => issue({ ...paid, draft: book.draft }, now)).toThrow()
  const change = { ...book.draft, change: { id: 3187, revision: 1 } }
  expect(() => issue({ ...paid, draft: change }, now)).toThrow(/相同/)
  const updated = issue(
    { ...paid, draft: { ...change, legs: [{ ...change.legs[0], seats: ['01A', '01C'] }] } },
    now,
  )
  expect(() => cancel(updated, 3187, 1, now)).toThrow()
  expect(() => cancel(updated, 3187, 2, now + 86400000)).toThrow()
  const refunded = cancel(updated, 3187, 2, now)
  expect(() => cancel(refunded, 3187, 2, now)).toThrow()
  expect(runs(refunded)[0].seats).toEqual(runs(book)[0].seats)
  expect(refunded.history.map((e) => e.amount)).toEqual([-570, 0, 570])
  sessionStorage.setItem(storageKey, JSON.stringify(refunded))
  expect(loadBook().history).toEqual(refunded.history)
  sessionStorage.setItem(storageKey, '{"history":[null]}')
  expect(loadBook()).toEqual(newBook())
})
