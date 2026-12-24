import { expect, test } from 'vitest'
import {
  bill,
  dates,
  films,
  findShow,
  holdTime,
  pairs,
  purchase,
  refund,
  screening,
  selection,
  vacant,
  valid,
} from './programming'

test('三片三日共 27 場，座位按場次獨立，連座不能跨走道', () => {
  const ids = new Set()
  for (const f of films)
    for (let d = 0; d < dates.length; d++)
      for (let n = 0; n < 3; n++) {
        const show = screening(f, d, n)
        ids.add(show.id)
        expect(vacant(show, [])).toHaveLength(f.remaining[d][n])
        expect(findShow(show.id)).toEqual(show)
        expect(show.ends > show.time).toBe(true)
        for (const [a, b] of pairs(new Set(vacant(show, [])))) {
          expect(a[0]).toBe(b[0])
          expect(['2', '8']).not.toContain(a.slice(1))
          expect(Number(b.slice(1)) - Number(a.slice(1))).toBe(1)
        }
      }
  expect(ids.size).toBe(27)
})

test('價錢由同一份票種座位與餐點計算，阻止過期、重複訂購與重複退款', () => {
  const show = screening(films[1], 1, 1)
  const draft = { ...selection(show, []), discounts: 1, food: [1, 1, 2], until: holdTime }
  const cart = { tickets: [], draft }
  const charge = bill(show, draft)
  expect(charge.total).toBe(340 + 300 + 95 + 65 + 480)
  expect(charge.items.map((i) => i.seats).slice(0, 2)).toEqual([['E5'], ['E6']])
  expect(() => purchase(cart, show, '示範信用卡', holdTime)).toThrow()
  expect(valid(show, { ...draft, chosen: ['A1', 'A1'] }, [])).toBe(false)
  expect(valid(show, { ...draft, food: [-1, 1, 0] }, [])).toBe(false)
  const paid = purchase(cart, show, '行動支付', 1)
  expect(vacant(show, paid.tickets)).toHaveLength(vacant(show, []).length - 2)
  expect(paid.tickets[0].amount).toBe(charge.total)
  expect(() => purchase(paid, show, '行動支付', 1)).toThrow()
  expect(() => purchase({ ...paid, draft }, show, '行動支付', 1)).toThrow()
  const other = screening(show.film, 2, 1)
  expect(vacant(other, paid.tickets)).toEqual(vacant(other, []))
  const credited = refund(paid, paid.tickets[0].code)
  expect(vacant(show, credited.tickets)).toEqual(vacant(show, []))
  expect(() => refund(credited, credited.tickets[0].code)).toThrow()
})
