import { runs, type Ledger } from './booking'
import { count, lastDay, plusDay, today, unavailable, type Search, type Train } from './timetable'

export const periods = [
  { label: '全天出發', start: 0, end: 24 },
  { label: '上午出發', start: 0, end: 12 },
  { label: '下午出發', start: 12, end: 17 },
  { label: '傍晚出發', start: 17, end: 24 },
] as const
export const ordering = {
  time: '出發最早',
  arrival: '抵達最早',
  timeSpent: '車程最短',
  fare: '票價最低',
} as const
export type OrderBy = keyof typeof ordering
export function searchOn(q: Search, date: string, returning: boolean): Search {
  if (returning) return { ...q, back: date }
  return { ...q, day: date, back: date > q.back ? date : q.back }
}

// Keep the selection in the middle whenever possible, with full-width groups
// even on the first or last date. A same-day return may have one date left.
export function nearDays(day: string, first: string, last: string, size: number) {
  const span = Math.min(size, Math.round((Date.parse(last) - Date.parse(first)) / 86400000) + 1)
  const center = plusDay(day, -Math.floor(span / 2))
  const limit = plusDay(last, 1 - span)
  const initial = center < first ? first : center > limit ? limit : center
  return Array.from({ length: span }, (_, i) => plusDay(initial, i))
}

function score(t: Train, by: OrderBy) {
  switch (by) {
    case 'time':
      return t.departure
    case 'arrival':
      return t.arrival
    case 'timeSpent':
      return t.arrival - t.departure
    case 'fare':
      return t.total
  }
}

export function departures(
  book: Ledger,
  now: number,
  first: Train | undefined,
  period = 0,
  by: OrderBy = 'time',
  availableOnly = false,
) {
  const { query: q } = book.draft
  const n = count(q)
  const day = first ? q.back : q.day
  const min = first && q.day > today(now) ? q.day : today(now)
  const max = lastDay(now)
  const range = periods[period] ?? periods[0]
  const blocked = (t: Train) => unavailable(t, n, now, first)
  function inspect(date: string) {
    const query = searchOn(q, date, !!first)
    const all = runs({ ...book, draft: { ...book.draft, query } }, first)
    const selected = all.filter((t) => t.departure >= range.start * 60 && t.departure < range.end * 60)
    const available = selected.filter((t) => !blocked(t))
    return { date, all, selected, available, seats: available.reduce((sum, t) => sum + t.seats.length, 0) }
  }
  const compact = nearDays(day, min, max, 3)
  const dates = nearDays(day, min, max, 5).map((d) => ({ ...inspect(d), compact: compact.includes(d) }))
  const active = dates.find((d) => d.date === day) ?? inspect(day)
  const options = [...(availableOnly ? active.available : active.selected)].sort(
    (a, b) => score(a, by) - score(b, by) || a.departure - b.departure || a.arrival - b.arrival,
  )
  const canWiden = period !== 0 && active.all.some((t) => !blocked(t))
  return { min, max, day, dates, active, options, blocked, canWiden }
}
