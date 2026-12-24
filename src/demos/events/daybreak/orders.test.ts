import { expect, test } from 'vitest'
import {
  begin,
  coach,
  current,
  paid,
  restore,
  seats,
  transact,
  verify,
  type Change,
  type Pick,
  type State,
} from './orders'
import { bibNo, races, timing } from './race'
const half: Pick = { km: 21.1, runner: 0, bus: true, returnAt: '09:10', size: 'M' }
const ten: Pick = { ...half, km: 10, runner: 1, returnAt: '08:10' }
const five: Pick = { km: 5, runner: 2, bus: false, size: 'L' }
const pay = (pick: Pick): Change => ({ action: 'reserve', pick, method: 'card' })
const reserve = (pick: Pick): Change => ({ action: 'reserve', pick, method: 'transfer' })
const first = (...events: Change[]) => events.reduce(transact, begin())
const change = (s: State, pick: Pick, id = 1) => transact(s, { action: 'edit', pick, id })
const id = 1

test('依每公里秒數計時，同站往返時間不同，關門精確到秒', () => {
  const halfSecond = timing(races[0], 330)
  expect(halfSecond.at(0.35)).toBe('05:11:56')
  expect(halfSecond.at(1.15)).toBe('05:16:20')
  const a = timing(races[0], 375)
  expect(a.report).toBe('04:40')
  expect(a.at(2.5)).toBe('05:25:38')
  expect(a.at(18.6)).toBe('07:06:15')
  expect(a.arrival).toBe('07:21:53')
  expect(a.length).toBe('02:11:53')
  expect(a.maxPace).toBe(597)
  expect(timing(races[0], 598).margin).toBeLessThan(0)
  expect(timing(races[1], 720).margin).toBe(0)
  expect(timing(races[1], 721).margin).toBe(-10)
})

test('待繳費也扣組別和接駁名額，逾期退還容量且無法補繳', () => {
  const s = first(reserve(half), pay(ten))
  expect(seats(s, races[0])).toBe(0)
  expect(seats(s, races[1])).toBe(1)
  expect(coach(s)).toBe(0)
  expect(() => transact(s, pay({ ...half, runner: 2 }))).toThrow(/名額已滿/)
  expect(() => transact(s, pay({ ...ten, runner: 2 }))).toThrow(/接駁座位已滿/)
  expect(() => change(s, { ...half, runner: 1 }, 2)).toThrow(/名額已滿/)
  expect(paid(s, 2)).toBe(1100)
  expect(() => transact(s, pay({ ...five, runner: 0 }))).toThrow(/已有報名/)
  const expired = transact(s, { action: 'expire', id })
  expect(seats(expired, races[0])).toBe(1)
  expect(coach(expired)).toBe(1)
  expect(current(expired)).toHaveLength(1)
  expect(() => transact(expired, { action: 'pay', id })).toThrow(/失效/)
  expect(paid(transact(expired, pay(half)), 3)).toBe(1460)
})

test('換組先釋放自己佔用的名額，再依實繳補退，取消後舊號均不能領物', () => {
  const s = first(pay(half), pay(ten))
  const swap = change(s, { ...ten, runner: 0 })
  expect(coach(swap)).toBe(0)
  expect(seats(swap, races[0])).toBe(1)
  expect(paid(swap, 1)).toBe(1100)
  expect(swap.history[0].paid).toBe(-360)
  expect(bibNo(swap.orders[0])).toBe('B1372')
  expect(verify(swap, 'A1372', id, 'collect')).toContain('失效')
  const back = change(swap, half)
  expect(bibNo(back.orders[0])).toBe('A1375')
  expect(paid(back, id)).toBe(1460)
  expect(back.history[0].paid).toBe(360)
  const shirt = change(back, { ...half, size: 'S' })
  expect(bibNo(shirt.orders[0])).toBe('A1375')
  expect(shirt.history[0].paid).toBe(0)
  const cancel = transact(shirt, { action: 'cancel', id })
  expect(paid(cancel, id)).toBe(0)
  expect(cancel.history[0].paid).toBe(-1460)
  const next = transact(cancel, pay(half))
  expect(bibNo(next.orders[0])).toBe('A1378')
  expect(verify(next, 'A1375', 3, 'collect')).toContain('失效')
  expect(() => transact(next, { action: 'cancel', id })).toThrow(/無法取消/)
  expect(() => change(next, { ...half, returnAt: '08:10' }, 3)).toThrow(/關門後/)
  expect(() => change(next, { ...half, runner: 2 }, 3)).toThrow(/更換跑者/)
})

test('轉帳異動前不收費，付款後領物再報到，一張號碼只可辦理一次', () => {
  const pending = change(first(reserve(half)), { ...ten, runner: 0 })
  expect(paid(pending, id)).toBe(0)
  expect(verify(pending, 'B1372', id, 'collect')).toContain('繳費')
  const payment = transact(transact(pending, { action: 'pay', id }), pay(five))
  expect(paid(payment, id)).toBe(1100)
  expect(verify(payment, 'C1374', id, 'collect')).toContain('另一位')
  const collect: Change = { action: 'collect', id, bib: 'b1372' }
  const check: Change = { action: 'check', id, bib: 'B1372' }
  expect(() => transact(payment, check)).toThrow(/先領取/)
  const kit = transact(payment, collect)
  expect(() => transact(kit, collect)).toThrow(/已領取/)
  expect(() => change(kit, half)).toThrow(/無法變更/)
  expect(() => transact(kit, { action: 'cancel', id })).toThrow(/無法取消/)
  const checked = transact(kit, check)
  expect(() => transact(checked, check)).toThrow(/已完成報到/)
  expect(restore(JSON.stringify(checked.changes))).toEqual(checked)
  expect(restore(JSON.stringify([...checked.changes, check]))).toEqual(begin())
})

test('重整只重播有效的異動，無效跑者或組別、重複名額與破損資料一律安全退回', () => {
  for (const v of [
    '[null]',
    '{"orders":null}',
    '[]',
    null,
    '[{"action":"x"}]',
    JSON.stringify([pay({ ...half, km: 42 })]),
    JSON.stringify([pay({ ...half, runner: 9 })]),
    JSON.stringify([pay(half), pay(half)]),
  ])
    expect(restore(v)).toEqual(begin())
})
