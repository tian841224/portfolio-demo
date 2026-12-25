export const stops = ['港新城', '木川', '稻原', '青嶺', '鹽津', '東岬']
export const km = [0, 16, 49, 78, 107, 139]
export const stationCode = (index: number) => 'S0' + (index + 1)
const baseSchedule = [
  { start: 435, rapid: true, seats: 18 },
  { start: 510, rapid: false, seats: 2 },
  { start: 632, rapid: true, seats: 0 },
  { start: 783, rapid: false, seats: 16 },
  { start: 957, rapid: true, seats: 12 },
  { start: 1125, rapid: true, seats: 8 },
]
// Extra fast services can arrive before the preceding local train. Append here so
// the six existing train numbers and their carriage layouts cannot be renumbered.
const expressSeats = [6, 15, 14, 17, 13, 8, 5]
function scheduleFor(day: string) {
  const weekday = new Date(day).getUTCDay()
  const extra = { start: 808, rapid: true, seats: expressSeats[weekday] }
  const weekend = { start: 532, rapid: true, seats: weekday === 6 ? 11 : 8 }
  return weekday === 6 || weekday === 0 ? [...baseSchedule, extra, weekend] : [...baseSchedule, extra]
}

export type Search = {
  from: number
  to: number
  day: string
  back: string
  round: boolean
  adults: number
  children: number
}
export type Train = {
  from: number
  to: number
  day: string
  departure: number
  arrival: number
  code: string
  kind: string
  fare: number
  total: number
  seats: string[]
  times: number[]
}
export type Ticket = { id: number; search: Search; legs: Train[]; preference: string }

const pad = (num: number) => String(num).padStart(2, '0')
export const at = (min: number) => pad(Math.floor(min / 60)) + ':' + pad(min % 60)
export const monthDay = (date: string) => date.slice(5).replace('-', '/')
export const weekday = (date: string) => '日一二三四五六'[new Date(date).getUTCDay()]
export const cost = (legs: Train[]) => legs.reduce((sum, train) => sum + train.total, 0)
export const money = (n: number) => 'NT$ ' + n.toLocaleString('zh-TW')
export const plusDay = (iso: string, days: number) =>
  new Date(Date.parse(iso) + days * 86400000).toISOString().slice(0, 10)
export const today = (now = Date.now()) => new Date(now + 8 * 3600000).toISOString().slice(0, 10)
export const localTime = (now: number) => new Date(now + 8 * 3600000).toISOString().slice(11, 16)
export const lastDay = (now = Date.now()) => plusDay(today(now), 30)
export const count = (s: Search) => s.adults + s.children
export const turnMinutes = 10
export const seatMap = Array.from({ length: 20 }, (_, n) => pad(1 + Math.floor(n / 4)) + 'ABCD'[n % 4])
export const seatType = (id: string) => (/[AD]$/.test(id) ? '靠窗' : '走道')
export function initialSearch(now = Date.now()): Search {
  return {
    from: 0,
    to: 5,
    day: plusDay(today(now), 1),
    back: plusDay(today(now), 2),
    round: false,
    adults: 1,
    children: 0,
  }
}
export function validSearch(q: Search, now: number) {
  const dateOK = (d: string) =>
    typeof d === 'string' &&
    d >= today(now) &&
    d <= lastDay(now) &&
    Number.isFinite(Date.parse(d)) &&
    plusDay(d, 0) === d
  return (
    !!q &&
    [q.from, q.to, q.adults, q.children].every(Number.isInteger) &&
    !!stops[q.from] &&
    !!stops[q.to] &&
    q.from !== q.to &&
    q.adults >= 1 &&
    q.children >= 0 &&
    count(q) <= 4 &&
    typeof q.round === 'boolean' &&
    dateOK(q.day) &&
    dateOK(q.back) &&
    q.back >= q.day
  )
}

// A seat may be reused at a station where the previous traveller alights.
// Times run from the terminus. Reverse trains leave 20 minutes later.
export function timetable(query: Search, existing: Ticket[], outward?: Train): Train[] {
  const { adults, children } = query
  const [from, to, day]: [number, number, string] = outward
    ? [query.to, query.from, query.back]
    : [query.from, query.to, query.day]
  const west = from > to
  const origin = west ? km[5] : 0
  return scheduleFor(day)
    .map(({ start, rapid, seats }, i) => {
      const code = String((rapid ? 200 : 100) + i * 2 + (west ? 2 : 1))
      const times = km.map(
        (distance) => start + (west ? 20 : 0) + Math.round(Math.abs(distance - origin) * (rapid ? 0.77 : 1.08)),
      )
      const fare = 20 + Math.round(Math.abs(km[to] - km[from]) * (rapid ? 0.26 : 0.17)) * 10
      const taken = new Set(
        existing
          .flatMap((ticket) => ticket.legs)
          .filter(
            (leg) =>
              leg.code === code &&
              leg.day === day &&
              Math.max(Math.min(from, to), Math.min(leg.from, leg.to)) <
                Math.min(Math.max(from, to), Math.max(leg.from, leg.to)),
          )
          .flatMap((leg) => leg.seats),
      )
      const available = seats === 2 ? ['01A', '04C'] : seatMap.filter((_, n) => (n + i * 4) % seatMap.length < seats)
      return {
        from,
        to,
        day,
        code,
        kind: rapid ? '山海快' : '區間車',
        departure: times[from],
        arrival: times[to],
        times,
        fare,
        total: adults * fare + (children * fare) / 2,
        seats: available.filter((id) => !taken.has(id)),
      }
    })
    .sort((a, b) => a.departure - b.departure || a.arrival - b.arrival)
}
export const departed = (train: Train, now: number) =>
  Date.parse(train.day + 'T' + at(train.departure) + ':00+08:00') <= now
export function unavailable(train: Train, n: number, now: number, outward?: Train) {
  if (departed(train, now)) return '已發車'
  if (outward && train.day === outward.day && train.departure < outward.arrival + turnMinutes) return '趕不上'
  if (!train.seats.length) return '已滿'
  if (train.seats.length < n) return '不足'
  return ''
}

export const preferences = ['相鄰優先', '靠窗', '走道']
export function together(group: string[]) {
  const first = group[0]
  if (group.length < 2) return true
  if (group.some((id) => id.slice(0, 2) !== first.slice(0, 2))) return false
  if (group.length === 2) return group.every((id) => /[AB]$/.test(id) === /[AB]$/.test(first))
  return group.length === 4 || !group.includes(first.slice(0, 2) + 'A') || !group.includes(first.slice(0, 2) + 'D')
}
export function reserve(legs: Train[], count: number, preference: string) {
  const priority = (id: string) => Number(seatType(id) === preference)
  return legs.map((leg) => {
    const sorted = [...leg.seats].sort((a, b) => priority(b) - priority(a))
    if (preference === preferences[0]) {
      for (let i = 0; i + count <= sorted.length; i++) {
        const group = sorted.slice(i, i + count)
        if (together(group)) return { ...leg, seats: group }
      }
    }
    return { ...leg, seats: sorted.slice(0, count) }
  })
}
