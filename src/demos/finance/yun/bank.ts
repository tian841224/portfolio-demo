import {
  authorize,
  balance,
  defaults,
  entries,
  money,
  options,
  outbound,
  recipients,
  validate,
  type Controls,
  type Channel,
  type Entry,
} from './ledger'

export const today = (day: number) => '2027/04/' + day
export const bankKey = 'yun.personal.actions.2'
export const views = {
  home: '總覽',
  account: '帳戶明細',
  transfer: '轉帳',
  plans: '預約管理',
  card: '金融卡',
}
export type View = keyof typeof views
export type Link = (page: View, params?: Record<string, string>, replace?: boolean) => void
export const shops = {
  store: '北街選物所',
  web: '雲朵線上書店',
  abroad: '霧町百貨',
  atm: '沄行站前分行',
}
export type Pay = { person: number; day: number; amount: number }
type Plan = Pay & {
  id: string
  created: number
  status: '待執行' | '已取消' | '已執行' | '餘額不足'
  ended?: number
  receipt?: string
}
export type Authorization = {
  id: string
  day: number
  channel: Channel
  amount: number
  reason: string
  receipt?: string
  review?: '本人操作' | '已暫停卡片'
}
export type Bank = {
  day: number
  card: Controls
  rows: Entry[]
  plans: Plan[]
  attempts: Authorization[]
  sequence: number
}
export type Action =
  | ({ type: 'send'; sequence: number } & Pay)
  | { type: 'cancel'; id: string }
  | { type: 'advance'; day: number }
  | { type: 'freeze'; value: boolean }
  | { type: 'limit'; spend: number; cash: number }
  | { type: 'allow'; channel: Channel; value: boolean }
  | { type: 'verify'; id: string }
  | { type: 'charge'; channel: Channel; amount: number; sequence: number }
export type Session = { bank: Bank; go: Link; apply: (c: Action) => Bank | undefined; hidden: boolean }
export const alertNeeded = (a: Authorization) => a.channel === 'abroad' && a.reason && !a.review
export function openBank(): Bank {
  return {
    day: 19,
    sequence: 1,
    rows: entries,
    card: defaults,
    plans: [{ id: 'PLAN-001', created: 18, person: 1, day: 22, amount: 2300, status: '待執行' }],
    attempts: [
      {
        id: 'CARD-001',
        channel: 'abroad',
        amount: 3480,
        day: 19,
        reason: authorize(defaults, 'abroad', 3480, balance(entries)),
      },
    ],
  }
}
function valid(ok: unknown, reason: string): asserts ok {
  if (!ok) throw Error(reason)
}
const validDay = (day: number) => Number.isInteger(day) && day <= 30
function validCharge(s: Bank, c: { amount: number; sequence: number }) {
  valid(c.sequence === s.sequence, '交易已處理，請重新確認紀錄')
  valid(Number.isSafeInteger(c.amount) && c.amount > 0 && c.amount < 1e9, '金額須為正整數，最多九碼')
}
export function update(s: Bank, c: Action): Bank {
  const card = s.card
  switch (c.type) {
    case 'send': {
      validCharge(s, c)
      const issue = validate(String(c.amount), balance(s.rows))
      valid(!issue, issue)
      valid(Number.isInteger(c.person) && recipients[c.person], '請選擇常用收款人')
      valid(validDay(c.day) && c.day >= s.day, '請更新轉帳日期')
      if (c.day === s.day) {
        const row = outbound(recipients[c.person], c.amount, s.sequence, today(s.day))
        return { ...s, rows: [row, ...s.rows], sequence: s.sequence + 1 }
      }
      const plan: Plan = {
        id: 'PLAN-' + String(s.plans.length + 1).padStart(3, '0'),
        created: s.day,
        day: c.day,
        person: c.person,
        amount: c.amount,
        status: '待執行',
      }
      return { ...s, plans: [plan, ...s.plans], sequence: s.sequence + 1 }
    }
    case 'cancel': {
      const booking = s.plans.find((p) => p.id === c.id)
      valid(booking?.status === '待執行', '僅能取消待執行的預約')
      return {
        ...s,
        plans: s.plans.map((p) => (p === booking ? { ...p, status: '已取消', ended: s.day } : p)),
      }
    }
    case 'advance': {
      valid(validDay(c.day) && c.day > s.day, '請選擇未來的展示日期')
      const rows = [...s.rows]
      const plans = s.plans.map((p) => ({ ...p }))
      // Oldest request for a given day goes first, even when several days pass together.
      let sequence = s.sequence
      for (const p of [...plans].reverse().sort((a, b) => a.day - b.day)) {
        if (p.day > c.day || p.status !== '待執行') continue
        p.ended = p.day
        if (balance(rows) < p.amount) {
          p.status = '餘額不足'
          continue
        }
        const payment = outbound(recipients[p.person], p.amount, sequence++, today(p.day))
        p.receipt = payment.ref
        p.status = '已執行'
        rows.unshift({ ...payment, note: '預約' + payment.note })
      }
      return { ...s, plans, rows, sequence, day: c.day }
    }
    case 'freeze':
      valid(typeof c.value === 'boolean' && c.value !== card.frozen, '卡片狀態已變更')
      return {
        ...s,
        card: { ...card, frozen: c.value },
        attempts: s.attempts.map((a) =>
          c.value && alertNeeded(a) ? { ...a, review: '已暫停卡片' } : a,
        ),
      }
    case 'verify': {
      const a = s.attempts.find((a) => a.id === c.id)
      valid(a && alertNeeded(a), '該授權已核對')
      return {
        ...s,
        attempts: s.attempts.map((item) => (item === a ? { ...a, review: '本人操作' } : item)),
      }
    }
    case 'allow':
      valid(
        !card.frozen && options.includes(c.channel) && typeof c.value === 'boolean',
        '請先恢復用卡再設定',
      )
      return { ...s, card: { ...card, allowed: { ...card.allowed, [c.channel]: c.value } } }
    case 'limit':
      for (const [n, max] of [
        [c.cash, 30000],
        [c.spend, 100000],
      ]) {
        valid(
          Number.isInteger(n) && n % 1000 === 0 && n >= 1000 && n <= max,
          '限額需在 ' + money(1000) + ' 至 ' + money(max) + ' 間，以千元為單位',
        )
      }
      return { ...s, card: { ...card, cash: c.cash, spend: c.spend } }
    case 'charge': {
      validCharge(s, c)
      valid(options.includes(c.channel), '情境無效')
      const reason = authorize(card, c.channel, c.amount, balance(s.rows))
      const a: Authorization = {
        id: 'CARD-' + String(s.attempts.length + 1).padStart(3, '0'),
        channel: c.channel,
        amount: c.amount,
        day: s.day,
        reason,
      }
      const next = { ...s, attempts: [a, ...s.attempts], sequence: s.sequence + 1 }
      if (reason) return next
      a.receipt = 'YUN-DEMO-' + String(s.sequence).padStart(3, '0')
      const row: Entry = {
        ref: a.receipt,
        kind: c.channel === 'atm' ? '提款' : '購物',
        date: today(s.day),
        name: shops[c.channel],
        amount: -c.amount,
        note: '山海金融卡　' + a.id,
      }
      return { ...next, rows: [row, ...s.rows] }
    }
    default:
      throw Error('無法讀取記錄')
  }
}
export function load() {
  try {
    const actions: Action[] = JSON.parse(sessionStorage.getItem(bankKey) ?? '[]')
    if (!Array.isArray(actions)) throw Error()
    return { actions, bank: actions.reduce(update, openBank()), error: '' }
  } catch {
    return { actions: [] as Action[], bank: openBank(), error: '展示紀錄無法讀取，已載入初始帳務。' }
  }
}
