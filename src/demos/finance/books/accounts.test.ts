import { test, expect } from 'vitest'
import {
  balance,
  bill,
  change,
  lateFor,
  newAmount,
  open,
  owner,
  remaining,
  suggested,
  total,
  transfers,
  type Books,
  type Command,
} from './accounts'

const party = 'SH'
const receipt = 'B-5021'
const pair: Command = {
  op: 'match',
  party,
  receipt,
  lines: [
    { bill: 'A-104', amount: 63000 },
    { bill: 'A-107', amount: 21000 },
  ],
}
const follow: Command = { op: 'follow', party, channel: '信件提醒', next: 7 }
const credit: Command = { op: 'credit', bill: 'A-107', amount: 3000, reason: '協議折價' }
function check(s: Books) {
  const rows = s.bills.map((b) => balance(s, b))
  expect(
    rows.every((b) => b.due >= 0 && b.credit >= 0 && b.collected + b.credit + b.due === b.full),
  ).toBe(true)
  const cash = transfers.reduce((sum, t) => sum + t.amount - remaining(s, t.id), 0)
  expect(cash).toBe(rows.reduce((sum, b) => sum + b.collected, 0))
  expect(transfers.every((t) => remaining(s, t.id) >= 0)).toBe(true)
  expect(new Set(s.journal.map((j) => j.id)).size).toBe(s.journal.length)
}
function apply(s: Books, c: Command) {
  const result = change(s, c)
  check(result)
  return result
}

test('同一筆匯款跨兩張請款，先結清較早到期，後一筆部分沖抵', () => {
  const s = open()
  expect(suggested(s, receipt, party)).toEqual(pair.lines)
  const posted = apply(s, pair)
  expect(remaining(posted, receipt)).toBe(0)
  expect(balance(posted, bill(s, 'A-104')).due).toBe(0)
  expect(balance(posted, bill(s, 'A-107')).due).toBe(21000)
  expect(lateFor(posted, party)).toEqual([{ bill: 'A-107', amount: 21000 }])
  expect(() => change(posted, pair)).toThrow(/配對完畢/)
  expect(remaining(s, receipt)).toBe(84000)
})

test('禁止跨客戶、重複請款、超過原單或流水，錯誤不改帳', () => {
  const s = open(),
    entry = { op: 'match' as const, receipt, party }
  expect(() => change(s, { ...entry, lines: [] })).toThrow()
  expect(() => change(s, { ...entry, lines: [{ bill: 'A-102', amount: 1 }] })).toThrow(/同一客戶/)
  for (const amount of [0, -10, 1.2, Infinity, NaN, 63001]) {
    expect(() => change(s, { ...entry, lines: [{ bill: 'A-104', amount }] })).toThrow()
  }
  expect(() =>
    change(s, {
      ...entry,
      lines: [
        { bill: 'A-104', amount: 1 },
        { bill: 'A-104', amount: 2 },
      ],
    }),
  ).toThrow(/重複/)
  expect(() =>
    change(s, {
      ...entry,
      lines: [
        { bill: 'A-104', amount: 63000 },
        { bill: 'A-107', amount: 21001 },
      ],
    }),
  ).toThrow(/超出這筆/)
  check(s)
})

test('不明匯款可先部分配對，再撤回更換客戶，歷史仍可回查', () => {
  const receipt = 'B-5020'
  const first: Command = {
    op: 'match',
    party: 'CN',
    receipt,
    lines: [{ bill: 'A-102', amount: 35000 }],
  }
  const next: Command = { ...first, lines: [{ bill: 'A-102', amount: 1000 }] }
  const correct: Command = {
    op: 'match',
    party: 'YT',
    receipt,
    lines: [{ bill: 'A-105', amount: 52500 }],
  }
  let s = apply(apply(open(), first), next)
  expect(owner(s, receipt)).toBe('CN')
  expect(() => change(s, { ...correct, lines: [{ bill: 'A-105', amount: 1 }] })).toThrow(/更換客戶/)
  const undo: Command = { op: 'void', id: 'P-103', reason: '配對客戶有誤' }
  s = apply(s, undo)
  expect(remaining(s, receipt)).toBe(51500)
  expect(owner(s, receipt)).toBe('CN')
  expect(() => change(s, undo)).toThrow()
  s = apply(s, { ...undo, id: 'P-104' })
  expect(owner(s, receipt)).toBeUndefined()
  s = apply(s, correct)
  expect(owner(s, receipt)).toBe('YT')
  expect(s.posts.filter((p) => p.void)).toHaveLength(2)
})

test('折讓不得超過未收款，撤銷與收款沖正各回各的金額；已登記提醒不跟著改寫', () => {
  let s = apply(apply(open(), pair), follow)
  expect(total(s.follows[0].lines)).toBe(21000)
  expect(newAmount(s, party)).toBe(false)
  expect(() => change(s, follow)).toThrow()
  expect(() => change(s, { ...credit, amount: 21001 })).toThrow()
  s = apply(s, credit)
  expect(newAmount(s, party)).toBe(true)
  expect(total(lateFor(s, party))).toBe(18000)
  expect(total(s.follows[0].lines)).toBe(21000)
  s = apply(s, { op: 'void', id: 'P-103', reason: '原單選擇有誤' })
  expect(remaining(s, receipt)).toBe(84000)
  expect(balance(s, bill(s, 'A-107')).due).toBe(39000)
  s = apply(s, { op: 'void', id: 'C-105', reason: '折讓登記有誤' })
  expect(total(lateFor(s, party))).toBe(105000)
})

test('新增請款單採新臺幣整數四捨五入，未到期不可提醒', () => {
  const c: Command = { op: 'issue', party: 'MM', service: '平面配置', base: 10110, days: 15 }
  const s = apply(open(), c)
  expect(s.bills.at(-1)?.id).toBe('A-111')
  expect(balance(s, bill(s, 'A-111')).due).toBe(10616)
  expect(lateFor(s, 'MM')).toHaveLength(0)
  expect(() => change(s, { ...follow, party: 'MM' })).toThrow()
  expect(() => change(s, { ...c, base: -1 })).toThrow()
})
