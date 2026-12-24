import { expect, test } from 'vitest'
import { line, ticket, totals } from '../../../features/pos'
import { dishes } from './menu'
import {
  all,
  edit,
  fire,
  move,
  place,
  split,
  startOrders,
  stationJobs,
  status,
  type Check,
} from './service'
test('批號不重複，廚房只收到未出的菜，加點同品項不會喚回舊出單', () => {
  const a = fire(startOrders.A03, [], '前菜')
  const jobs = stationJobs(a.batches)
  expect(jobs).toHaveLength(1)
  expect(jobs[0].name).toBe('冷台')
  const prepared = { [jobs[0].key]: jobs[0].batch }
  const b = fire(a.order, a.batches, '前菜')
  expect(b.batches).toHaveLength(1)
  expect(status(b.order.lines[0], b.batches, prepared)).toBe('已出餐')
  expect(() => edit(b.order, b.order.lines[0], 0)).toThrow(/送出/)
  const c = fire(edit(b.order, place(line(dishes[1]), 1)), b.batches, '前菜')
  expect(c.batches).toHaveLength(2)
  expect(status(c.order.lines.at(-1)!, c.batches, prepared)).toBe('製作中')
  const moved = move({ A03: c.order }, c.batches, 'A03', 'D04')
  expect(moved.orders.D04.number).toBe('A046')
  expect(moved.batches[1].service).toBe('D04')
  expect(status(moved.orders.D04.lines[0], moved.batches, prepared)).toBe('已出餐')
  expect(() => move(startOrders, c.batches, 'A03', 'A02')).toThrow(/人數/)
  expect(() => move(startOrders, c.batches, 'A03', 'D02')).toThrow(/空桌/)
})
test('各折扣與逐件、逐席收款加總守恆，尾差不帶入餘額，分帳後仍可加點', () => {
  for (const discount of [0, 5, 10, 20]) {
    for (let qty = 2; qty < 20; qty++) {
      const order: Check = {
        ...ticket('A090', 'A02', [], 2),
        discount,
        lines: [place(line(dishes[5], qty), 1), place(line(dishes[0]), 2)],
      }
      const due = totals(order).total
      const first = split(order, [1, 0])
      const second = split(first.remaining!, [qty - 1, 0])
      const last = split(second.remaining!, [1])
      expect(first.remaining?.rounding).toBeUndefined()
      expect(last.remaining).toBeUndefined()
      expect([first, second, last].reduce((sum, b) => sum + totals(b.due).total, 0)).toBe(due)
      const added = edit(first.remaining!, place(line(dishes[2]), 2))
      expect(split(added, all(added)).due.rounding).toBeUndefined()
    }
  }
})
test('未收份數不能為負數、空單、非整數或溢領，也不能把餐點放到不存在的座位', () => {
  const t = startOrders.A03
  for (const qty of [[0, 0, 0], [-1, 0, 1], [2, 0, 0], [0, 1.5, 0], [0], [0, 3, 0]])
    expect(() => split(t, qty)).toThrow()
  expect(() => edit(t, place(line(dishes[4]), 4))).toThrow(/席位/)
})
