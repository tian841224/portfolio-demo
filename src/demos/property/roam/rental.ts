import {
  amenities,
  defaults,
  destinations,
  homes,
  transfer,
  type Filter,
  type Home,
  type Stop,
  type Trip,
} from './routes'
export const amounts = [0, 10000, 13000, 16000, 18000, 21000, 24000]
export const times = [0, 10, 15, 20, 25, 30, 40]
export const moveIn = [0, 7, 14, 30]
export const orderBy = ['精選排序', '通勤最短', '租金最低', '總支出最低', '搬入首付最低', '最快入住']
export const arrivalTimes = [480, 510, 540, 570, 600]
export const daysAtWork = [8, 12, 16, 20, 22]
export const firstPayments = [0, 30000, 40000, 50000, 60000]
export const clock = (minutes: number) =>
  Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0')
export const localDay = (now = Date.now()) => new Date(now + 8 * 3600000).toISOString().slice(0, 10)
export const plus = (iso: string, days: number) =>
  new Date(Date.parse(iso) + days * 86400000).toISOString().slice(0, 10)
export const stamp = (day: string) =>
  day.slice(5).replace('-', '/') + '（' + '日一二三四五六'[new Date(day).getUTCDay()] + '）'
export const byId = (id: number) => homes.find((home) => home.id === id)
const initialTerms = [
  [2, 0, 0],
  [1, 0, 7],
  [2, 0.5, 14],
  [2, 0.5, 21],
  [2, 0, 10],
  [2, 0, 0],
  [1, 0, 0],
  [2, 0.5, 28],
]
export function terms(home: Home, origin: string) {
  const [months, rate, days] = initialTerms[home.id]
  const available = plus(origin, days)
  const deposit = months * home.rent
  const fee = rate * home.rent
  const upfront = home.rent + home.fees + deposit + fee
  return { months, deposit, fee, available, upfront }
}
export const usage = [0, 100, 180, 250, 350]
export type Plan = { dest: Stop; arrival: number; workdays: number; kwh: number }
export type Limits = Filter & { budget: number; within: number; upfront: number }
export const standard: Plan = { dest: 'hub', arrival: 540, workdays: 20, kwh: 0 }
export const clear: Limits = { ...defaults, budget: 0, within: 0, upfront: 0 }
export type Slot = { day: string; start: number }
export const schedule = [600, 660, 810, 870, 960, 1110]
export const slotLabel = (s: Slot) => stamp(s.day) + ' ' + clock(s.start) + '–' + clock(s.start + 30)
export type Meeting = Slot & {
  id: number
  home: number
  status: '已預約' | '已改期' | '已取消' | '房源下架'
  previous: Slot[]
}
export type Catalog = {
  origin: string
  plan: Plan
  limits: Limits
  saved: number[]
  offline: number[]
  meetings: Meeting[]
  sort: string
  active: number
  notes: Record<number, string>
}
export const fresh = (now = Date.now()): Catalog => ({
  origin: localDay(now),
  plan: standard,
  limits: clear,
  saved: [],
  offline: [],
  meetings: [],
  sort: orderBy[0],
  active: 0,
  notes: {},
})
export const booked = (m: Meeting) => m.status === '已預約' || m.status === '已改期'
export const upcoming = (m: Meeting, now: number) =>
  booked(m) && Date.parse(m.day + 'T00:00:00+08:00') + m.start * 60000 > now
export const isSame = (a: Slot, b: Slot) => a.day === b.day && a.start === b.start
export const dayChoices = (now: number) => Array.from({ length: 7 }, (_, i) => plus(localDay(now), i + 1))
export const partOf = (t: Trip, c: Catalog, day: string) => {
  const { upfront, available } = terms(t.home, c.origin)
  return (
    (!c.limits.budget || t.total <= c.limits.budget) &&
    (!c.limits.within || available <= plus(day, c.limits.within)) &&
    (!c.limits.upfront || upfront <= c.limits.upfront)
  )
}
export function problem(c: Catalog, h: Home, slot: Slot, now: number, edit?: number): string {
  if (c.offline.includes(h.id)) return '已下架'
  if (!dayChoices(now).includes(slot.day) || !schedule.includes(slot.start)) return '已過期'
  const revising = c.meetings.find((m) => m.id === edit)
  if (edit && (!revising || revising.home !== h.id || !upcoming(revising, now))) return '預約已失效'
  if (revising && isSame(slot, revising)) return '原預約'
  for (const m of c.meetings) {
    if (!upcoming(m, now) || m.id === edit) continue
    if (m.home === h.id) return '已有預約'
    if (m.day !== slot.day) continue
    const gap = Math.abs(m.start - slot.start)
    if (gap < 30) return '已有看屋'
    if (gap < 30 + transfer(byId(m.home)!, h)) return '移動不及'
  }
  const which = (h.id + Math.floor(Date.parse(slot.day) / 86400000)) % schedule.length
  return slot.start === schedule[which] ? '房東已滿' : ''
}
export function reserve(c: Catalog, h: Home, s: Slot, now: number, edit?: number): Catalog {
  const issue = problem(c, h, s, now, edit)
  if (issue) throw new Error(issue)
  const old = c.meetings.find((m) => m.id === edit)
  const next: Meeting = {
    id: edit ?? 1201 + c.meetings.length,
    home: h.id,
    day: s.day,
    start: s.start,
    status: old ? '已改期' : '已預約',
    previous: old ? [...old.previous, { day: old.day, start: old.start }] : [],
  }
  return { ...c, meetings: [next, ...c.meetings.filter((m) => m.id !== edit)] }
}
export function cancelVisit(c: Catalog, id: number, now: number): Catalog {
  const current = c.meetings.find((m) => m.id === id)
  if (!current || !upcoming(current, now)) throw new Error('此行程無法取消')
  return { ...c, meetings: c.meetings.map((m) => (m.id === id ? { ...m, status: '已取消' } : m)) }
}
export function toggleListing(c: Catalog, h: Home, now: number): Catalog {
  if (c.offline.includes(h.id)) return { ...c, offline: c.offline.filter((id) => id !== h.id) }
  return {
    ...c,
    offline: [...c.offline, h.id],
    meetings: c.meetings.map((m) => (m.home === h.id && upcoming(m, now) ? { ...m, status: '房源下架' } : m)),
  }
}
export const storageKey = 'roam.explorer.v2'
export function restore() {
  try {
    const c: Catalog = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      !c ||
      !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(c.origin) ||
      plus(c.origin, 0) !== c.origin ||
      !byId(c.active) ||
      ![c.saved, c.offline].every(
        (list) => Array.isArray(list) && list.every(byId) && new Set(list).size === list.length,
      ) ||
      !orderBy.includes(c.sort) ||
      !destinations.includes(c.plan.dest) ||
      !arrivalTimes.includes(c.plan.arrival) ||
      !daysAtWork.includes(c.plan.workdays) ||
      !usage.includes(c.plan.kwh)
    )
      return fresh()
    const f = c.limits
    if (
      !amounts.includes(f.rent) ||
      !times.includes(f.minutes) ||
      !amounts.includes(f.budget) ||
      !firstPayments.includes(f.upfront) ||
      !moveIn.includes(f.within) ||
      typeof f.direct !== 'boolean' ||
      !Array.isArray(f.needs) ||
      !f.needs.every((s) => amenities.includes(s))
    )
      return fresh()
    if (
      !Array.isArray(c.meetings) ||
      !c.meetings.every(
        (m) =>
          byId(m.home) &&
          Number.isInteger(m.id) &&
          ['已預約', '已改期', '已取消', '房源下架'].includes(m.status) &&
          Array.isArray(m.previous) &&
          [...m.previous, m].every((s) => plus(s.day, 0) === s.day && schedule.includes(s.start)),
      )
    )
      return fresh()
    if (
      !c.notes ||
      typeof c.notes !== 'object' ||
      !Object.values(c.notes).every((v) => typeof v === 'string')
    )
      return fresh()
    return c
  } catch {
    return fresh()
  }
}
