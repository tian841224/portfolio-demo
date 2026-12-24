import { expect, test } from 'vitest'
import {
  initial,
  processOrder,
  available,
  held,
  tags,
  balance,
  apply,
  inHand,
  countsOf,
  search,
  reasons,
  net,
  stores,
  whole,
  type Order,
  type Action,
} from './fulfillment'
test('現貨分次交寄、預購到貨後才能出貨，狀態和地址只取自當前訂單', () => {
  const o = initial()[0]
  const counts = countsOf(o, available(o))
  expect(counts).toEqual([0, 2, 1, 2])
  for (const bad of [
    [1, 0, 0, 0],
    [0, -1, 1, 2],
    [0, 0, 0, 0],
    [0, 1, 1, 3],
    [0, 0.5, 0, 0],
    [0, 1],
  ]) {
    expect(() => processOrder(o, { type: 'ship', counts: bad })).toThrow()
  }
  const first = processOrder(o, { type: 'ship', counts: [0, 1, 1, 1] })
  expect(tags(first)).toEqual(['待出貨', '預購中', '配送中'])
  expect(held(first)).toHaveLength(1)
  const second = processOrder(first, { type: 'receive', qty: 1 })
  expect(() => processOrder(second, { type: 'receive', qty: 1 })).toThrow()
  const third = processOrder(second, { type: 'ship', counts: countsOf(second, available(second)) })
  expect(tags(third)).toEqual(['配送中'])
  expect(third.parcels.map((p) => p.ids.length)).toEqual([3, 3])
  expect(new Set(third.parcels.flatMap((p) => p.ids))).toHaveLength(6)
  expect(balance(third)).toEqual(balance(o))
})
test('退回超商可改門市免運重寄，保留原單，不得多寄或過早取件', () => {
  const o = initial()[1]
  const p = o.parcels[0]
  const resend = { type: 'resend', parcel: p.id, dest: stores[3] } as const
  const next = processOrder(o, resend)
  expect(next.parcels[1]).toMatchObject({ dest: stores[3], origin: p.id, ids: p.ids })
  expect(() => processOrder(next, resend)).toThrow()
  expect(() => processOrder(next, { type: 'step', parcel: next.parcels[1].id, to: 'done' })).toThrow()
  expect(() => processOrder(next, { type: 'void', parcel: p.id })).toThrow()
  expect(balance(next)).toEqual(balance(o))
  const refund = processOrder(o, { type: 'void', parcel: p.id })
  expect(balance(refund).due).toBe(balance(o).paid)
  expect(() => processOrder(refund, resend)).toThrow()
})
test('折扣分攤至單件，多次部分退貨、取消、未取及失敗重試合計只退一次運費', () => {
  let o = initial()[0]
  const paid = balance(o).paid
  expect(net(o, whole(o))).toBe(paid - 60)
  o = processOrder(o, { type: 'cancel', counts: [1, 0, 0, 0] })
  o = processOrder(o, { type: 'ship', counts: [0, 2, 1, 2] })
  const parcel = o.parcels[0].id
  for (const to of ['store', 'done'] as const) o = processOrder(o, { type: 'step', parcel, to })
  for (const sku of [1, 3, 2, 3, 1]) {
    o = processOrder(o, { type: 'claim', parcel, sku, qty: 1, reason: reasons[1], kind: '退貨' })
    const ticket = o.tickets.at(-1)!.id
    o = processOrder(o, { type: 'accept', ticket })
    o = processOrder(o, { type: 'inspect', ticket })
    expect(() => processOrder(o, { type: 'inspect', ticket })).toThrow()
  }
  expect(balance(o).due).toBe(paid)
  expect(o.grants.map((g) => g.freight)).toEqual([0, 0, 0, 0, 0, 60])
  for (const g of o.grants.slice().reverse()) {
    const refund = { type: 'refund', grant: g.id, fail: false } as const
    const prev = balance(o)
    o = processOrder(o, { ...refund, fail: true })
    expect(balance(o)).toEqual(prev)
    o = processOrder(o, refund)
    expect(() => processOrder(o, refund)).toThrow()
    expect(balance(o).retained).toBe(prev.retained - g.value)
  }
  expect(balance(o)).toMatchObject({ due: 0, refunded: paid, retained: 0 })
  expect(tags(o)).toEqual(['結案'])
})
test('換同款沿用原價款，可退新件，不可重複申請原件', () => {
  let o: Order = initial()[2]
  const expected = balance(o)
  const ticket = o.tickets[0].id
  expect(inHand(o, o.parcels[0])).toHaveLength(1)
  expect(() => processOrder(o, { type: 'replace', ticket })).toThrow()
  o = processOrder(o, { type: 'accept', ticket })
  o = processOrder(o, { type: 'inspect', ticket })
  o = processOrder(o, { type: 'replace', ticket })
  expect(balance(o)).toEqual(expected)
  expect(inHand(o, o.parcels[0])).toHaveLength(1)
  const parcel = o.parcels[1].id
  expect(() => processOrder(o, { type: 'step', parcel, to: 'store' })).toThrow()
  o = processOrder(o, { type: 'step', parcel, to: 'done' })
  const claim = { type: 'claim', parcel, sku: 2, qty: 1, reason: reasons[0], kind: '退貨' } as const
  o = processOrder(o, claim)
  expect(() => processOrder(o, claim)).toThrow()
  o = processOrder(o, { type: 'withdraw', ticket: o.tickets[1].id })
  expect(inHand(o, o.parcels[1])).toEqual([0])
})
test('搜尋物流編號與全形單號、失效操作不會重複扣減', () => {
  const list = initial()
  expect(search(list, '全部', 'ｐ　１０８６')).toHaveLength(1)
  expect(search(list, '未取退回', 'pk1085')).toHaveLength(1)
  const action: Action = { id: 'P-1086', revision: 1, cmd: { type: 'ship', counts: [0, 1, 0, 0] } }
  const next = apply(list, action)
  expect(() => apply(next, action)).toThrow()
})
