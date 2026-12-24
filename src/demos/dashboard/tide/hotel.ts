import {
  currency,
  initial,
  lastNight,
  occupant,
  roomByNo,
  rooms,
  shortDate,
  today,
  type Visit,
} from './desk'

export const staff = ['吳秀蘭', '許靜宜', '江文麗']
export const checklist = ['更換床單與枕套', '清潔浴室與補充備品', '檢查門鎖、空調及遺留物']
export const failures = ['備品不齊', '寢具需更換', '浴室需重新清潔']
export const guests = [
  '方以樂',
  '林子謙',
  '江芷瑜',
  '陳彥辰',
  '連書羽',
  '程致安',
  '張雅筑',
  '郭佳昕',
  '詹學謙',
]
export const notes = ['', '提早寄放行李', '安排素食早餐', '準備嬰兒床', '加備兒童澡盆']
export const extras = [
  { name: '早餐', rate: 380 },
  { name: '機場接送', rate: 1300 },
  { name: '洗衣', rate: 220 },
  { name: '迎賓花束', rate: 680 },
]
export const methods = ['現金', '信用卡', '轉帳']
export const reasons = ['重複入帳', '數量有誤', '旅客取消加購']

export type Cleaning = {
  stage: '待清掃' | '清掃中' | '待驗收' | '已就緒'
  staff: string
  done: number[]
  failed?: string
}
export type Segment = Pick<Visit, 'room' | 'from' | 'to'>
export type Booking = Omit<Visit, 'state' | 'id'>
type Charge = { day: number; label: string; amount: number; method?: string; reversal?: number }
export type Stay = Visit & { direct?: boolean; prior: Segment[]; entries: Charge[] }
type Log = { room: number; day: number; stay?: number; detail: string }
export type Hotel = {
  day: number
  history: Shift[]
  visits: Stay[]
  service: Record<number, Cleaning>
  log: Log[]
}
export type Command =
  | { type: 'reserve'; data: Booking; id?: number; direct?: boolean }
  | { type: 'move'; id: number; room: number }
  | { type: 'checkin' | 'checkout' | 'cancel'; id: number }
  | { type: 'extra'; id: number; product: number; qty: number }
  | { type: 'reverse'; id: number; row: number; reason: string }
  | { type: 'pay' | 'refund'; id: number; amount: number; method: string }
  | { type: 'assign'; room: number; staff: string }
  | { type: 'tick'; room: number; index: number }
  | { type: 'ready' | 'inspect'; room: number }
  | { type: 'reject'; room: number; reason: string }
  | { type: 'advance' }

export const current = (stay: Stay, day: number) =>
  stay.state === 'booked' && day === stay.from ? 'arriving' : stay.state
export const arriving = (s: Hotel, no: number) =>
  s.visits.find((t) => t.room === no && current(t, s.day) === 'arriving')
export function segments(t: Stay): Segment[] {
  return [...t.prior, { room: t.room, from: t.prior.at(-1)?.to ?? t.from, to: t.to }]
}
export function rent(t: Stay) {
  return segments(t).reduce((sum, p) => sum + (p.to - p.from) * roomByNo(p.room).rate, 0)
}
export const total = (t: Stay) =>
  t.state === 'cancelled'
    ? 0
    : rent(t) + t.entries.reduce((sum, row) => sum + (row.method ? 0 : row.amount), 0)
export const paid = (t: Stay) => t.entries.reduce((sum, row) => sum - (row.method ? row.amount : 0), 0)
export const balance = (t: Stay) => total(t) - paid(t)
export function clash(s: Hotel, room: number, from: number, to: number, skip?: number) {
  return s.visits.find(
    (t) =>
      t.id !== skip &&
      t.state !== 'cancelled' &&
      segments(t).some((p) => p.room === room && p.from < to && from < p.to),
  )
}
export function blocked(s: Hotel, t: Stay) {
  if (occupant(s.visits, t.room)) return '前一組旅客尚未退房'
  if (s.service[t.room].stage !== '已就緒') return '此房尚未清潔驗收'
  return ''
}
export const departures = (s: Hotel) => s.visits.filter((t) => t.state === 'in' && t.to === s.day)
export const arrivals = (s: Hotel) => s.visits.filter((t) => current(t, s.day) === 'arriving')
export const initialCleaning = (dirty = false): Cleaning => ({
  stage: dirty ? '待清掃' : '已就緒',
  staff: '',
  done: [],
})

export function openHotel(): Hotel {
  const visits = initial.map((t) => {
    const stay: Stay = { ...t, prior: [], entries: [] }
    if (t.state === 'out' || t.state === 'in') {
      const amount = t.state === 'out' ? rent(stay) : Math.round(rent(stay) / 2)
      stay.entries.push({
        label: t.state === 'out' ? '已收房款' : '訂金',
        amount: -amount,
        method: '信用卡',
        day: t.from,
      })
    }
    return stay
  })
  return {
    day: today,
    history: [],
    visits,
    service: Object.fromEntries(rooms.map((r) => [r.no, initialCleaning(r.no === 301)])),
    log: [],
  }
}
function valid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
export function bookingIssue(s: Hotel, b: Booking, t?: Stay) {
  const r = roomByNo(b.room)
  if (!r || !Number.isInteger(b.guests) || b.guests < 1 || b.guests > r.capacity)
    return '人數超出客房可容納範圍'
  if (
    !Number.isInteger(b.from) ||
    !Number.isInteger(b.to) ||
    b.from < s.day ||
    b.to <= b.from ||
    b.to > lastNight + 1
  )
    return '請檢查入住及退房日期'
  const other = clash(s, b.room, b.from, b.to, t?.id)
  if (other)
    return (
      b.room +
      ' 房於 ' +
      shortDate(other.from) +
      ' 至 ' +
      shortDate(other.to) +
      ' 已有訂房，請換房或調整日期。'
    )
  return ''
}
export function moveIssue(s: Hotel, t: Stay, room: number) {
  const target = roomByNo(room)
  if (!target || target.capacity < t.guests) return '床位不足'
  if (room === t.room) return '目前客房'
  if (t.to <= s.day) return '今日退房'
  if (occupant(s.visits, room) || clash(s, room, s.day, t.to, t.id)) return '房間已占用'
  if (s.service[room].stage !== '已就緒') return '尚未驗收'
  return ''
}
export const canReverse = (stay: Stay, row: number) =>
  !!stay.entries[row] &&
  stay.entries[row].amount > 0 &&
  !stay.entries[row].method &&
  !stay.entries.some((r) => r.reversal === row)
export function change(before: Hotel, c: Command) {
  const s = structuredClone(before)
  const day = s.day
  const done = (detail: string, t?: Stay, room = t?.room ?? 0) => {
    s.log.push({ room, detail, day, stay: t?.id })
    return { state: s, detail, stay: t?.id, room }
  }
  if (c.type === 'advance') {
    valid(day < lastNight + 1, '展示已到最後一天')
    valid(!departures(s).length && !arrivals(s).length, '請先完成今天的入住與退房')
    s.history.push(summary(s))
    s.day++
    return done('交班至 ' + shortDate(s.day))
  }
  if ('room' in c && c.type !== 'move') {
    const no = c.room,
      job = s.service[no]
    valid(roomByNo(no) && job && !occupant(s.visits, no), '請先辦理退房')
    const record = (text: string) => done(no + ' 房・' + text, arriving(s, no), no)
    switch (c.type) {
      case 'assign':
        valid(job.stage === '待清掃' && staff.includes(c.staff), '請選擇房務人員')
        job.staff = c.staff
        job.stage = '清掃中'
        return record('指派 ' + job.staff)
      case 'tick':
        valid(job.stage === '清掃中' && checklist[c.index], '請確認清掃項目')
        job.done = job.done.includes(c.index)
          ? job.done.filter((n) => n !== c.index)
          : [...job.done, c.index]
        return record((job.done.includes(c.index) ? '完成' : '取消勾選') + checklist[c.index])
      case 'ready':
        valid(job.stage === '清掃中' && job.done.length === checklist.length, '尚有未完成的清掃項目')
        job.stage = '待驗收'
        job.failed = undefined
        return record(job.staff + ' 送交驗收')
      case 'reject':
        valid(job.stage === '待驗收' && failures.includes(c.reason), '請選擇退回原因')
        job.stage = '清掃中'
        job.failed = c.reason
        job.done = []
        return record('驗收退回 · ' + c.reason)
      case 'inspect':
        valid(job.stage === '待驗收', '須先由房務人員送驗')
        job.stage = '已就緒'
        return record('驗收通過，已就緒')
    }
  }
  const target = s.visits.find((t) => t.id === c.id)
  if (c.type === 'reserve') {
    valid(c.id === undefined || target?.state === 'booked', '僅可修改預訂中的訂房')
    const { room, from, to, guests: count, note, name } = c.data
    const data = { room, from, to, guests: count, name, note }
    const issue = bookingIssue(s, data, target)
    valid(!issue, issue)
    valid(
      (guests.includes(data.name) || target?.name === data.name) &&
        (notes.includes(data.note) || target?.note === data.note),
      '請核對旅客與備註',
    )
    const t = target ?? {
      ...data,
      ...(c.direct ? { direct: true } : {}),
      state: 'booked' as const,
      id: 3101 + s.visits.length,
      entries: [],
      prior: [],
    }
    const old = target ? rent(target) : 0
    Object.assign(t, data)
    if (!target) s.visits.push(t)
    return done(
      (c.direct ? '官網直訂・' : '') +
        t.name +
        '・' +
        (target ? '修改訂房 ' + currency(rent(t) - old) : '訂房成立') +
        '　' +
        t.room +
        ' 房 ' +
        shortDate(t.from) +
        '–' +
        shortDate(t.to),
      t,
    )
  }
  const t = target
  valid(t && t.state !== 'cancelled' && t.state !== 'out', '訂單不存在或已結束')
  switch (c.type) {
    case 'checkin':
      valid(current(t, day) === 'arriving', '今天才能辦理入住')
      valid(!blocked(s, t), blocked(s, t))
      t.state = 'in'
      return done(t.room + ' 房・' + t.name + ' 已入住', t)
    case 'checkout':
      valid(t.state === 'in' && t.to === day, '未到退房日')
      valid(balance(t) === 0, '請先結清餘額')
      t.state = 'out'
      s.service[t.room] = initialCleaning(true)
      return done(t.name + ' 已退房，' + t.room + ' 房待清掃', t)
    case 'cancel':
      valid(t.state === 'booked', '已入住不可取消')
      for (const method of methods) {
        const amount = tender(t, method)
        if (amount > 0) t.entries.push({ day, label: '取消退訂金', method, amount })
      }
      t.state = 'cancelled'
      return done(t.name + ' 已取消訂房，釋出房晚', t)
    case 'move': {
      valid(t.state === 'in', '需已入住才能轉房')
      const msg = moveIssue(s, t, c.room)
      valid(!msg, msg)
      const old = t.room,
        charge = rent(t)
      const from = t.prior.at(-1)?.to ?? t.from
      if (from < day) t.prior.push({ room: old, from, to: day })
      s.service[old] = initialCleaning(true)
      t.room = c.room
      return done(old + ' 轉至 ' + t.room + ' 房，房費差額 ' + currency(rent(t) - charge), t)
    }
    case 'extra': {
      const product = extras[c.product]
      valid(product && Number.isInteger(c.qty) && c.qty > 0 && c.qty <= 20, '加購數量需為 1 到 20 份')
      t.entries.push({ day, label: product.name + ' × ' + c.qty, amount: product.rate * c.qty })
      return done('加購' + product.name + ' × ' + c.qty, t)
    }
    case 'reverse':
      valid(canReverse(t, c.row) && reasons.includes(c.reason), '不可重複沖銷，請選擇有效原因')
      t.entries.push({
        day,
        label: '沖銷 ' + t.entries[c.row].label + '・' + c.reason,
        amount: -t.entries[c.row].amount,
        reversal: c.row,
      })
      return done('沖銷 ' + t.entries[c.row].label + '・' + c.reason, t)
    case 'pay':
    case 'refund': {
      const refund = c.type === 'refund',
        max = balance(t) * (refund ? -1 : 1)
      valid(
        methods.includes(c.method) && Number.isInteger(c.amount) && c.amount > 0 && c.amount <= max,
        '金額必須為正整數且不能超出待處理餘額',
      )
      if (refund) valid(c.amount <= tender(t, c.method), '不可超出此付款方式的原收款')
      const label = refund ? '退款' : t.state === 'booked' ? '訂金' : '收款'
      t.entries.push({ day, label, amount: c.amount * (refund ? 1 : -1), method: c.method })
      return done(c.method + label + ' ' + currency(c.amount), t)
    }
  }
}
export const sections = {
  calendar: '排房日曆',
  front: '今日櫃檯',
  records: '訂房紀錄',
  folio: '住宿帳務',
  service: '房務管理',
}
export type View = keyof typeof sections
export type Panel =
  | { type: 'new'; room: number; from: number }
  | { type: 'edit' | 'move' | 'cancel' | 'reset' | 'advance' | 'checkout' }
export type Workspace = {
  state: Hotel
  stay: Stay
  room: number
  view: View
  go: (view: View, id?: number, no?: number) => void
  apply: (cmd: Command) => void
  open: (p: Panel) => void
}

export function tender(t: Stay, method: string) {
  return t.entries.filter((e) => e.method === method).reduce((n, e) => n - e.amount, 0)
}

export function summary(s: Hotel) {
  const posted = s.visits.flatMap((t) => t.entries.filter((e) => e.method && e.day === s.day))
  const deposits = posted.reduce((n, e) => n - (e.label === '訂金' ? e.amount : 0), 0)
  const receipts = posted.reduce((n, e) => n - (e.amount < 0 && e.label !== '訂金' ? e.amount : 0), 0)
  const refunds = posted.reduce((n, e) => n + Math.max(0, e.amount), 0)
  const byMethod = methods.map((method) => ({
    method,
    net: posted.filter((e) => e.method === method).reduce((n, e) => n - e.amount, 0),
  }))
  return {
    day: s.day,
    deposits,
    receipts,
    refunds,
    net: deposits + receipts - refunds,
    byMethod,
    occupied: s.visits.filter((t) => t.state === 'in' && t.to > s.day).map((t) => t.room),
    arriving: arrivals(s).map((t) => t.room),
    departing: departures(s).map((t) => t.room),
    unready: rooms.filter((r) => s.service[r.no].stage !== '已就緒').map((r) => r.no),
  }
}
export type Shift = ReturnType<typeof summary>
