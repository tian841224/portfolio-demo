// @vitest-environment node
import { expect, test } from 'vitest'
import {
  summary,
  arrivals,
  balance,
  change,
  clash,
  departures,
  openHotel,
  paid,
  rent,
  segments,
  type Command,
  type Booking,
} from './hotel'

function hotel() {
  let s = openHotel()
  const apply = (c: Command) => {
    s = change(s, c).state
  }
  const reject = (c: Command, text: RegExp) => {
    const before = structuredClone(s)
    expect(() => apply(c)).toThrow(text)
    expect(s).toEqual(before)
  }
  return {
    get s() {
      return s
    },
    apply,
    reject,
    find: (id: number) => s.visits.find((v) => v.id === id)!,
  }
}
test('201 房同日交替，未清餘款、未完成或未通過清潔不可入住，結帳防重複', () => {
  const h = hotel()
  const { apply, reject, find } = h
  const bill = { type: 'pay', id: 3101, amount: 7200, method: '現金' } as const
  const room = 201
  const checkin = { type: 'checkin', id: 3102 } as const
  reject(checkin, /未退房/)
  reject({ type: 'checkout', id: 3101 }, /結清/)
  apply({ type: 'extra', id: 3101, product: 0, qty: 2 })
  apply(bill)
  expect(balance(find(3101))).toBe(760)
  reject(bill, /餘額/)
  apply({ ...bill, amount: 760 })
  apply({ type: 'checkout', id: 3101 })
  reject({ type: 'checkout', id: 3101 }, /結束/)
  reject(checkin, /清潔/)
  apply({ type: 'assign', room, staff: '許靜宜' })
  reject({ type: 'ready', room }, /未完成/)
  const ready = () => {
    for (let index = 0; index < 3; index++) apply({ type: 'tick', room, index })
    apply({ type: 'ready', room })
  }
  ready()
  apply({ type: 'reject', room, reason: '備品不齊' })
  reject(checkin, /清潔/)
  ready()
  apply({ type: 'inspect', room })
  apply(checkin)
  expect(find(3102).state).toBe('in')
  reject(checkin, /今天/)
  reject({ type: 'assign', room, staff: '許靜宜' }, /退房/)
})

test('改期與換房檢查人數、空房及清潔，過去房晚按原價保留，原房轉入待掃', () => {
  const h = hotel()
  const { apply, reject, find } = h
  const id = 3104
  reject({ type: 'move', room: 301, id }, /驗收/)
  reject({ type: 'move', room: 501, id }, /占用/)
  apply({ type: 'cancel', id: 3116 })
  apply({ type: 'move', room: 501, id })
  expect(h.s.service[202].stage).toBe('待清掃')
  expect(segments(find(id))).toEqual([
    { room: 202, from: 5, to: 7 },
    { room: 501, from: 7, to: 8 },
  ])
  expect(rent(find(id))).toBe(3600 * 2 + 7600)
  expect(clash(h.s, 202, 5, 7)?.id).toBe(id)
  expect(clash(h.s, 202, 7, 8)).toBeUndefined()
  expect(clash(h.s, 501, 7, 8)?.id).toBe(id)
  reject({ type: 'move', room: 201, id: 3117 }, /床位/)
})
test('預訂可修改、收訂金及取消退款，追加可沖銷，不出現重複退款及負零', () => {
  const h = hotel()
  const { apply, reject, find } = h
  const data: Booking = { name: '方以樂', room: 301, from: 7, to: 9, guests: 2, note: '' }
  reject({ type: 'reserve', data: { ...data, guests: 4 } }, /人數/)
  reject({ type: 'reserve', data: { ...data, to: 10 } }, /已有訂房/)
  apply({ type: 'reserve', data })
  const id = 3128
  expect(paid(find(id))).toBe(0)
  apply({ type: 'pay', id, amount: 9600, method: '信用卡' })
  apply({ type: 'reserve', id, data: { ...data, to: 8 } })
  expect(balance(find(id))).toBe(-4800)
  apply({ type: 'refund', id, amount: 4800, method: '信用卡' })
  reject({ type: 'refund', id, amount: 1, method: '信用卡' }, /金額/)
  apply({ type: 'extra', id, product: 0, qty: 2 })
  expect(balance(find(id))).toBe(760)
  const reverse = { type: 'reverse', id, row: 2, reason: '數量有誤' } as const
  apply(reverse)
  reject(reverse, /重複/)
  apply({ type: 'cancel', id })
  expect(paid(find(id))).toBe(0)
  expect(balance(find(id))).toBe(0)
  expect(clash(h.s, 301, 7, 9)).toBeUndefined()
  reject({ type: 'cancel', id }, /結束/)
})
test('抵達或退房未處理時不能交班，已辦妥後正確切換隔日清單', () => {
  const h = hotel()
  const { apply, reject } = h
  reject({ type: 'advance' }, /先完成/)
  for (const t of departures(h.s)) {
    apply({ type: 'pay', id: t.id, amount: balance(t), method: '轉帳' })
    apply({ type: 'checkout', id: t.id })
  }
  for (const t of arrivals(h.s)) apply({ type: 'cancel', id: t.id })
  apply({ type: 'advance' })
  expect(h.s.day).toBe(8)
  expect(arrivals(h.s).map((t) => t.name)).toEqual(['蘇柏勳'])
  expect(departures(h.s).map((t) => t.name)).toEqual(['陳奕安'])
})
test('交班日結按實收日和原付款方式拆分退款，保留前日金額', () => {
  const h = hotel()
  const { apply, find } = h
  const id = 3110
  apply({ type: 'pay', method: '信用卡', id, amount: 1200 })
  apply({ type: 'pay', method: '現金', id, amount: 600 })
  expect(summary(h.s).deposits).toBe(1800)
  for (const t of departures(h.s)) {
    apply({ type: 'pay', id: t.id, amount: balance(t), method: '轉帳' })
    apply({ type: 'checkout', id: t.id })
  }
  for (const t of arrivals(h.s)) apply({ type: 'cancel', id: t.id })
  const first = summary(h.s)
  apply({ type: 'advance' })
  apply({ type: 'cancel', id })
  expect(h.s.history[0]).toEqual(first)
  expect(summary(h.s).net).toBe(-1800)
  expect(summary(h.s).byMethod.map((m) => m.net)).toEqual([-600, -1200, 0])
  expect(paid(find(id))).toBe(0)
})

test('全部營業日能交班、歷史日結不重算，最後一天不可再推進', () => {
  const h = hotel()
  const { apply, reject } = h
  while (h.s.day < 26) {
    for (const t of departures(h.s)) {
      apply({ type: 'pay', id: t.id, method: '信用卡', amount: balance(t) })
      apply({ type: 'checkout', id: t.id })
    }
    for (const t of arrivals(h.s)) apply({ type: 'cancel', id: t.id })
    apply({ type: 'advance' })
  }
  expect(h.s.history).toHaveLength(19)
  expect(h.s.history[0].net).toBe(12000)
  expect(h.s.history.at(-1)?.day).toBe(25)
  reject({ type: 'advance' }, /最後一天/)
})
