export const stops = ['港新城', '木川', '稻原', '青嶺', '鹽津', '東岬']
const km = [0, 16, 49, 78, 107, 139]
const schedule = [
  { start: 435, rapid: true, seats: 18 },
  { start: 510, rapid: false, seats: 2 },
  { start: 632, rapid: true, seats: 0 },
  { start: 783, rapid: false, seats: 16 },
  { start: 957, rapid: true, seats: 12 },
  { start: 1125, rapid: true, seats: 8 },
]
export type Search = {
  from: number; to: number; day: string; back: string; round: boolean; adults: number; children: number
}
export type Train = {
  from: number; to: number; day: string; departure: number; arrival: number; code: string; kind: string
  fare: number; total: number; seats: string[]
}
export type Ticket = { id: number; search: Search; legs: Train[]; preference: string }

const pad = (num: number) => String(num).padStart(2, '0')
export const at = (min: number) => Math.floor(min / 60).toString().padStart(2, '0') + ':' + pad(min % 60)
export const monthDay = (date: string) => date.slice(5).replace('-', '/')
export const cost = (legs: Train[]) => legs.reduce((sum, train) => sum + train.total, 0)
export const money = (n: number) => 'NT$ ' + n.toLocaleString('zh-TW')
export const plusDay = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86400000).toISOString().slice(0, 10)

export function initialSearch(): Search {
  const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
  return { from: 0, to: 5, day: plusDay(today, 1), back: plusDay(today, 2), round: false, adults: 1, children: 0 }
}

// All trains call at the six stops. The westbound service leaves 20 minutes later.
// A seat may be reused when the two passengers do not share any track segments.
export function timetable(query: Search, existing: Ticket[], outward?: Train): Train[] {
  const { adults, children } = query
  const [from, to, day]: [number, number, string] = outward ? [query.to, query.from, query.back] : [query.from, query.to, query.day]
  const west = from > to
  const origin = west ? km[5] : 0
  return schedule.map(({ start, rapid, seats }, i) => {
    const code = String((rapid ? 200 : 100) + i * 2 + (west ? 2 : 1))
    const stopTime = (stop: number) => start + (west ? 20 : 0) + Math.round(Math.abs(km[stop] - origin) * (rapid ? .77 : 1.08))
    const fare = 20 + Math.round(Math.abs(km[to] - km[from]) * (rapid ? .26 : .17)) * 10
    const taken = new Set(existing.flatMap(ticket => ticket.legs)
      .filter(leg => leg.code === code && leg.day === day &&
        Math.max(Math.min(from, to), Math.min(leg.from, leg.to)) < Math.min(Math.max(from, to), Math.max(leg.from, leg.to)))
      .flatMap(leg => leg.seats))
    const available = Array.from({ length: seats }, (_, n) => pad(1 + Math.floor(n / 4)) + 'ABCD'[n % 4])
      .filter(name => !taken.has(name))
    return {
      from, to, day, code, kind: rapid ? '山海快' : '區間車', departure: stopTime(from), arrival: stopTime(to),
      fare, total: adults * fare + children * fare / 2, seats: available,
    }
  })
}

export const preferences = ['不指定', '靠窗', '走道']
export function reserve(legs: Train[], count: number, preference: string) {
  const priority = (id: string) => preference === '不指定' ? 0 : Number(/[AD]$/.test(id) === (preference === '靠窗'))
  return legs.map(leg => ({
    ...leg, seats: [...leg.seats].sort((a, b) => priority(b) - priority(a)).slice(0, count),
  }))
}
