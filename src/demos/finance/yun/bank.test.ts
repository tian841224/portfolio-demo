import { afterEach, expect, test } from 'vitest'
import { alertNeeded, bankKey, load, openBank, update, type Action, type Bank } from './bank'
import { balance } from './ledger'
const withState = (actions: Action[]) => actions.reduce(update, openBank())
function transfer(bank: Bank, amount: number, day = bank.day) {
  return update(bank, { type: 'send', person: 0, amount, day, sequence: bank.sequence })
}
afterEach(() => sessionStorage.clear())
test('預約不預扣。不同日依日期，同日先到先扣，超額失敗保留餘額，執行後不可送第二次', () => {
  let s = transfer(openBank(), 38000, 25)
  s = transfer(s, 35000, 22)
  s = transfer(s, 40000, 22)
  expect(balance(s.rows)).toBe(111339)
  s = transfer(s, 40000)
  expect(balance(s.rows)).toBe(71339)
  const next = update(s, { type: 'advance', day: 25 })
  expect(next.plans.map((p) => p.status)).toEqual(['餘額不足', '已執行', '餘額不足', '已執行'])
  expect(next.rows.slice(0, 3).map((r) => [r.amount, r.date])).toEqual([
    [-35000, '2027/04/22'],
    [-2300, '2027/04/22'],
    [-40000, '2027/04/19'],
  ])
  expect(next.rows[0].ref).toBe(next.plans[1].receipt)
  expect(balance(next.rows)).toBe(34039)
  expect(() => update(next, { type: 'advance', day: 25 })).toThrow(/未來/)
  expect(() => update(next, { type: 'cancel', id: 'PLAN-001' })).toThrow(/待執行/)
  expect(() => transfer(next, 34040)).toThrow(/餘額不足/)
  expect(() => transfer(next, 10, 24)).toThrow(/更新轉帳日期/)
  expect(s.plans[0].status).toBe('待執行')
})
test('取消後不執行且不重複，交易序號防止同一頁連按，資料須為指定對象、日期和金額', () => {
  const cancel: Action = { type: 'cancel', id: 'PLAN-001' }
  const send: Action = { type: 'send', person: 1, amount: 1550, day: 19, sequence: 1 }
  const next = withState([cancel, send])
  expect(() => update(next, cancel)).toThrow(/待執行/)
  expect(() => update(next, send)).toThrow(/已處理/)
  expect(() => withState([{ ...send, person: -1 }])).toThrow(/收款人/)
  expect(() => withState([{ ...send, day: 31 }])).toThrow(/日期/)
  for (const amount of [0, 1.2, -1, 50001, Infinity]) expect(() => transfer(next, amount)).toThrow()
  expect(balance(update(next, { type: 'advance', day: 30 }).rows)).toBe(109789)
})
test('海外授權需雙重許可。拒絕、暫停、解鎖保留設定，不扣款，解鎖後核准才入帳', () => {
  const charge: Action = { type: 'charge', channel: 'abroad', amount: 6500, sequence: 1 }
  const s = withState([
    { type: 'allow', channel: 'store', value: false },
    { type: 'allow', channel: 'abroad', value: true },
    charge,
  ])
  expect(s.attempts[0].reason).toMatch(/實體/)
  expect(s.attempts.filter(alertNeeded)).toHaveLength(2)
  const frozen = update(s, { type: 'freeze', value: true })
  expect(frozen.attempts.filter(alertNeeded)).toHaveLength(0)
  expect(() => update(frozen, { type: 'allow', channel: 'store', value: true })).toThrow(/恢復/)
  const rejected = update(frozen, { ...charge, sequence: 2 })
  expect(rejected.attempts[0].reason).toMatch(/暫停/)
  expect(balance(rejected.rows)).toBe(111339)
  const sent = transfer(rejected, 1000)
  const unfrozen = update(sent, { type: 'freeze', value: false })
  expect(unfrozen.card.allowed.store).toBe(false)
  const active = update(unfrozen, { type: 'allow', channel: 'store', value: true })
  const done = update(active, { ...charge, sequence: active.sequence })
  expect(done.attempts[0].reason).toBe('')
  expect(done.attempts[0].receipt).toBe(done.rows[0].ref)
  expect(balance(done.rows)).toBe(103839)
})
test('設定與拒絕紀錄保存，損壞的分頁資料回復預設狀態', () => {
  const limit: Action = { type: 'limit', cash: 1000, spend: 2000 }
  for (const cash of [0, 1500, 31000]) expect(() => withState([{ ...limit, cash }])).toThrow(/限額/)
  const actions: Action[] = [
    limit,
    { type: 'charge', channel: 'web', amount: 3000, sequence: 1 },
    { type: 'verify', id: 'CARD-001' },
  ]
  sessionStorage.setItem(bankKey, JSON.stringify(actions))
  expect(load().bank).toEqual(withState(actions))
  expect(load().bank.attempts[0].reason).toMatch(/刷卡上限/)
  expect(load().bank.attempts[1].review).toBe('本人操作')
  for (const invalid of ['{}', 'x', '[null]', '[{"type":"other"}]', '[{"type":"send"}]']) {
    sessionStorage.setItem(bankKey, invalid)
    expect(load().bank).toEqual(openBank())
    expect(load().error).toMatch(/無法讀取/)
  }
})
