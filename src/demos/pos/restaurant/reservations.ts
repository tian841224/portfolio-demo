import { minutes, type Booking } from '../admin/business'
import { areas, seats } from './menu'

export const diner = '沈晴'
export const start = 12 * 60 + 30
export const end = 21 * 60
export const meal = 90
export const grace = 15
export const days = ['今天', '明天', '後天']
export const periods = [
  ['11:30', '12:00', '12:30', '13:00', '13:30'],
  ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00'],
]
export const clockAt = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export const zones = ['不限', '一樓窗邊', '一樓大廳', '二樓包廂']
const tables = areas.flat()
export const zone = (id: string) =>
  !id ? zones[0] : areas[1].includes(id) ? zones[3] : id.startsWith('A') ? zones[1] : zones[2]
export const exists = (b: Booking) => ['待確認', '已確認', '保留中'].includes(b.status)
export const pending = (b: Booking) => exists(b) || b.status === '候補中'
export type Search = Pick<Booking, 'guests' | 'day' | 'time' | 'area'> & { id?: number }
export type Schedule = { now: number; bookings: Booking[]; occupied: Record<string, number> }
export type Reception = Schedule & { advance: (to: number) => void; guest: () => void }

// Half-open intervals let the 14:00 seating follow a 12:30 booking.
const clash = (a: Search, b: Booking) =>
  a.id !== b.id && a.day === b.day && Math.abs(minutes(a.time) - minutes(b.time)) < meal
export function turns(s: Schedule) {
  const active = s.bookings.filter(exists).concat(allocations(s))
  return active.filter((b) => b.day === days[0]).sort((a, b) => a.time.localeCompare(b.time))
}
export function current(s: Schedule) {
  return turns(s).filter((b) => minutes(b.time) < s.now + meal && minutes(b.time) + meal > s.now)
}
export function future(s: Schedule, day: string, time: string) {
  return days.includes(day) && (day !== days[0] || minutes(time) >= s.now)
}
export function duplicate(s: Schedule, a: Search, member?: string) {
  return s.bookings.find(
    (b) =>
      (member ? member === b.member : b.guestSite) &&
      (pending(b) || b.status === '已入座') &&
      clash(a, b),
  )
}
export function enough(a: Pick<Search, 'guests' | 'area'>, table: string) {
  return seats(table) >= a.guests && (!a.area || a.area === zones[0] || zone(table) === a.area)
}
function vacant(s: Schedule, a: Search) {
  if (!future(s, a.day, a.time) || !Number.isInteger(a.guests) || a.guests < 1 || a.guests > 6) return []
  return tables
    .filter(
      (t) =>
        enough(a, t) &&
        (a.day !== days[0] ||
          !(t in s.occupied) ||
          (minutes(a.time) > s.now && minutes(a.time) >= s.occupied[t])) &&
        !s.bookings.some((b) => b.table === t && exists(b) && clash(a, b)),
    )
    .sort((a, b) => seats(a) - seats(b))
}
// Reserve newly freed capacity in queue order until the host notifies or the turn passes.
// Assign at most one compatible table per party, preserving the rest for walk-ins.
function allocations(s: Schedule) {
  const ready: Booking[] = []
  if (s.now + 10 > end) return ready
  for (const b of s.bookings) {
    if (b.status !== '候補中') continue
    const table = vacant(s, b).find((t) => !ready.some((other) => other.table === t && clash(b, other)))
    if (table) ready.push({ ...b, table })
  }
  return ready
}
export function available(s: Schedule, a: Search) {
  const ready = allocations(s)
  return vacant(s, a).filter((t) => !ready.some((b) => b.table === t && clash(a, b)))
}
export function offer(s: Schedule, b: Booking) {
  return allocations(s).find((q) => q.id === b.id)?.table
}
export function advanceTo(bookings: Booking[], now: number): Booking[] {
  return bookings.map((b) => {
    if (b.status === '保留中' && (b.until ?? 0) <= now) return { ...b, status: '已失效' }
    if (b.day !== days[0]) return b
    if (b.status === '候補中' && minutes(b.time) < now) return { ...b, status: '已失效' }
    if (minutes(b.time) + grace <= now) {
      if (b.status === '已確認') return { ...b, status: '未到店' }
      if (b.status === '待確認') return { ...b, status: '已失效' }
    }
    return b
  })
}
export function canSeat(s: Schedule, b: Booking) {
  return (
    b.status === '已確認' &&
    b.day === days[0] &&
    minutes(b.time) <= s.now &&
    s.now < minutes(b.time) + grace &&
    !(b.table in s.occupied)
  )
}
export function change(s: Schedule, b: Booking, status: Booking['status']) {
  const item = s.bookings.find((v) => v.id === b.id)
  if (!item || !pending(item)) return s.bookings
  let next: Booking | undefined
  if (status === '已取消') next = { ...item, status }
  if (
    status === '已確認' &&
    (item.status === '待確認' || (item.status === '保留中' && (item.until ?? 0) > s.now))
  )
    next = { ...item, status }
  if (status === '已入座' && canSeat(s, item)) next = { ...item, status }
  if (status === '保留中') {
    const table = offer(s, item)
    if (table) next = { ...item, table, status, until: s.now + 10 }
  }
  return next ? s.bookings.map((v) => (v === item ? next : v)) : s.bookings
}
export const nextId = (s: Schedule) => Math.max(0, ...s.bookings.map((b) => b.id)) + 1
export function submit(s: Schedule, a: Search, table: string) {
  const draft = a.id ? s.bookings.find((b) => b.id === a.id && b.guestSite && pending(b)) : undefined
  const vacancies = available(s, a)
  if (
    (a.id !== undefined && !draft) ||
    (draft?.table && !table) ||
    !Number.isInteger(a.guests) ||
    a.guests < 1 ||
    a.guests > 6 ||
    duplicate(s, a) ||
    !periods.flat().includes(a.time) ||
    !future(s, a.day, a.time) ||
    !tables.some((t) => enough(a, t)) ||
    (table ? !vacancies.includes(table) : vacancies.length > 0)
  )
    return s.bookings
  const b: Booking = {
    day: a.day,
    time: a.time,
    guests: a.guests,
    area: a.area,
    id: a.id ?? nextId(s),
    table,
    name: diner,
    source: '澄川官網',
    guestSite: true,
    status: table ? '已確認' : '候補中',
  }
  return draft ? s.bookings.map((v) => (v === draft ? b : v)) : [...s.bookings, b]
}

export function validBookings(data: Record<string, unknown>) {
  const bookings = data.reservations
  const now = data.sumiClock ?? start
  const due = data.sumiDue ?? {}
  if (
    !Array.isArray(bookings) ||
    typeof now !== 'number' ||
    !Number.isInteger(now) ||
    now < start ||
    now > end ||
    typeof due !== 'object' ||
    !Object.entries(due).every(([id, n]) => tables.includes(id) && Number.isInteger(n))
  )
    return false
  return (
    bookings.every(
      (b: Booking) =>
        b &&
        typeof b.name === 'string' &&
        typeof b.time === 'string' &&
        Number.isInteger(b.id) &&
        b.id > 0 &&
        (!b.area || zones.includes(b.area)) &&
        typeof b.source === 'string' &&
        (!b.guestSite || b.name === diner) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(b.time) &&
        days.includes(b.day) &&
        (pending(b) || ['已入座', '已取消', '已結清', '已失效', '未到店'].includes(b.status)) &&
        (b.status !== '保留中' || Number.isInteger(b.until)) &&
        (tables.includes(b.table) ||
          (b.guestSite && b.table === '' && ['候補中', '已失效', '已取消'].includes(b.status))) &&
        Number.isInteger(b.guests) &&
        b.guests > 0 &&
        b.guests <= (b.table ? seats(b.table) : 6),
    ) && new Set(bookings.map((b) => b.id)).size === bookings.length
  )
}
