import { expect, test } from 'vitest'
import { line, ticket, totals, type Receipt, type Ticket } from '../../../features/pos'
import {
  finish,
  inventory,
  items,
  memo,
  remaining,
  request,
  settlement,
  type Transfer,
} from './inventory'
import { members, profile } from '../admin/business'

function receipt(ticket: Ticket): Receipt {
  return {
    ticket,
    method: '信用卡',
    member: 'M0128',
    paid: totals(ticket).total,
    time: '2026/12/04 19:15:01',
  }
}
const flow = (history: Receipt[]) => inventory({}, history, [], [])
test('95 折部分退貨逐次退回尾差與會員點數，作廢與過量退款皆被阻擋', () => {
  const sale = receipt({ ...ticket('S108', '門市', [line(items[1], 4, 1)]), discount: 5 })
  const history = [sale]
  const credits: number[] = []
  for (let i = 0; i < 4; i++) {
    const draft = settlement(sale, history, flow(history), '退貨', '尺寸不合', { '470022': 1 })
    history.unshift(receipt(draft.result))
    credits.push(-draft.total)
    expect(remaining(sale, history).lines[0].max).toBe(3 - i)
    expect(flow(history).index['470022'].count).toBe(9 + i)
    expect(() => settlement(sale, history, flow(history), '銷售作廢', '重複結帳', {})).toThrow(
      /已有退換/,
    )
    expect(profile(members[0], history).points).toBe(
      86 + Math.floor((sale.paid - credits.reduce((n, s) => n + s, 0)) / 100),
    )
  }
  expect(credits).toEqual([845, 846, 845, 846])
  expect(profile(members[0], history).spend).toBe(members[0].spend)
  expect(() => settlement(sale, history, flow(history), '退貨', '尺寸不合', { '470022': 1 })).toThrow(
    /超過/,
  )
})
test('換貨補差、換入商品再次退回、保留量和庫存同步反映', () => {
  const sale = receipt({ ...ticket('S115', '門市', [line(items[1], 1, 1)]), discount: 5 })
  const history = [sale]
  const exchange = (code: string) =>
    settlement(sale, history, flow(history), '換貨', '改選', { '470022': 1 }, code)
  expect(() => exchange('470013')).toThrow(/可售/)
  expect(() => exchange('470022')).toThrow(/不同/)
  const next = exchange('470032')
  expect(next.total).toBe(1134)
  expect(next.pointChange).toBe(11)
  const replacement = receipt(next.result)
  history.unshift(replacement)
  expect(memo(replacement.ticket)?.original).toBe('S115')
  expect(flow(history).index['470022'].count).toBe(12)
  expect(flow(history).index['470032'].count).toBe(1)
  const back = settlement(replacement, history, flow(history), '退貨', '尺寸不合', { '470032': 1 })
  history.unshift(receipt(back.result))
  expect(back.total).toBe(-1980)
  expect(flow(history).index['470032'].count).toBe(2)
  expect(profile(members[0], history).points).toBe(members[0].points)
  expect(history.reduce((sum, r) => sum + r.paid, 0)).toBe(0)
})
test('作廢沖銷全單、折讓和點數，不影響尚未出售的保留商品', () => {
  const sale = receipt({
    ...ticket('S115', '門市', [line(items[2], 1, 1), line(items[1], 2, 1)]),
    discount: 10,
  })
  const history = [sale]
  const held = ticket('S117', '門市', [line(items[2], 1, 1)])
  const desk = () => inventory({ S117: held }, history, [], [])
  expect(desk().left(items[2], 1)).toBe(0)
  expect(desk().left(items[2], 1, held.lines[0])).toBe(1)
  const result = settlement(sale, history, desk(), '銷售作廢', '掃描錯誤', {})
  expect(result.total).toBe(-sale.paid)
  history.unshift(receipt(result.result))
  expect(profile(members[0], history).points).toBe(86)
  expect(remaining(sale, history).lines.every((s) => s.max === 0)).toBe(true)
  expect(desk().left(items[2], 1)).toBe(1)
})
test('調貨在途不可銷售，撤回返庫，點收僅入庫一次', () => {
  let rows: Transfer[] = []
  const desk = () => inventory({}, [], rows, [])
  const code = '470013'
  const original = desk().index[code].warehouse
  expect(() => request(desk(), rows, code, original + 1, '周店長')).toThrow(/調撥/)
  rows = request(desk(), rows, code, 2, '周店長')
  expect(desk().index[code].warehouse).toBe(original - 2)
  expect(desk().left(items[0], 2)).toBe(0)
  rows = finish(rows, 'T601', '已撤回', '許領班')
  expect(desk().index[code].warehouse).toBe(original)
  expect(() => finish(rows, 'T601', '已點收', '周店長')).toThrow()
  rows = request(desk(), rows, code, 3, '周店長')
  rows = finish(rows, 'T602', '已點收', '許領班')
  expect(() => finish(rows, 'T602', '已點收', '周店長')).toThrow()
  expect(desk().left(items[0], 2)).toBe(3)
  expect(desk().moves).toHaveLength(1)
})
test('同款換碼再換色保留折後實付及分攤點數，換貨單只能退換，不得整筆作廢', () => {
  // 兩件分開退會分別扣 8、9 點，後售憑證要保留每次原來分攤的部分。
  const sale = receipt({ ...ticket('S118', '門市', [line(items[1], 4, 1)]), discount: 5 })
  const history = [sale]
  const step = (from: Receipt, old: string, replacement?: string) => {
    const next = settlement(
      from,
      history,
      flow(history),
      replacement ? '換貨' : '退貨',
      '尺寸不合',
      { [old]: 1 },
      replacement,
    )
    const row = receipt(next.result)
    history.unshift(row)
    return row
  }
  expect(step(sale, '470022').paid).toBe(-845)
  const initial = profile(members[0], history).points
  const exchange = step(sale, '470022', '470021')
  expect(exchange.paid).toBe(0)
  expect(exchange.ticket.lines[1].item.price).toBe(846)
  expect(profile(members[0], history).points).toBe(initial)
  expect(() => settlement(exchange, history, flow(history), '銷售作廢', '掃描錯誤', {})).toThrow(/作廢/)
  const next = step(exchange, '470021', '470023')
  expect(next.paid).toBe(0)
  expect(step(next, '470023').paid).toBe(-846)
  step(sale, '470022')
  step(sale, '470022')
  expect(profile(members[0], history).points).toBe(members[0].points)
  expect(history.reduce((sum, r) => sum + r.paid, 0)).toBe(0)
  const jacket = receipt({ ...ticket('S119', '門市', [line(items[0], 1, 1)]), discount: 10 })
  history.unshift(jacket)
  const swap = step(jacket, '470012', '470101')
  expect(swap.paid).toBe(0)
  expect(step(swap, '470101').paid).toBe(-2952)
  expect(profile(members[0], history).points).toBe(members[0].points)
})
