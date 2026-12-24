import { agenda, choose, clock, conflicts, type Talk } from './agenda'

export const coreKey = 'core.2027.schedule.v2'
export const attendees = ['沈竹安', '林佳言', '黃一澄']
export const leadTimes = [0, 5, 15, 30] as const
export type Lead = (typeof leadTimes)[number]
export type Seat = { id: string; lead: Lead }
export type Standby = { id: string; ahead: number; invited: boolean }
type Pass = { holder: number; days: number[] }
export type Conference = {
  seats: Seat[]
  waiting: Standby[]
  serial: number
  pass: Pass | null
}

export const initial = (): Conference => ({ seats: [], waiting: [], serial: 0, pass: null })
export const talkById = (id: string) => agenda.find((t) => t.id === id)
export const program = (s: Conference) => s.seats.map((v) => talkById(v.id)!)
export const ticketNumber = (serial: number) => 'CT27-' + String(3610 + serial).padStart(4, '0')
export const alarm = (s: Conference, t: Talk) => s.seats.find((item) => item.id === t.id)?.lead ?? 0
export const alarmAt = (talk: Talk, lead: Lead) => (lead ? clock(talk.start - lead) : '不提醒')
export const atDoor = (day: number) => (day === 0 ? '08:40' : '08:50')

// Conference admission is separate. Each talk has its own remaining places and standby line.
const fullTalks = new Map([
  [agenda[5].id, 2],
  [agenda[9].id, 1],
  [agenda[14].id, 0],
  [agenda[20].id, 3],
])
export const soldOut = (talk: Talk) => fullTalks.has(talk.id)
export const position = (s: Conference, t: Talk) => s.waiting.find((line) => line.id === t.id)
export const registered = (s: Conference, t: Talk) => s.seats.some((line) => line.id === t.id)
export const hasRoom = (s: Conference, t: Talk) => !soldOut(t) || !!position(s, t)?.invited
export function space(s: Conference, t: Talk) {
  if (registered(s, t)) return '已加入'
  const entry = position(s, t)
  if (entry) return entry.invited ? '待確認' : '候補 ' + (entry.ahead + 1)
  if (soldOut(t)) return '額滿'
  return t.room === 2 ? '剩 ' + (t.day === 0 ? 3 : 2) + ' 位' : ''
}

export function remove(s: Conference, t: Talk): Conference {
  return registered(s, t) ? { ...s, seats: s.seats.filter((item) => item.id !== t.id) } : s
}

export function reserve(s: Conference, t: Talk, replace = false): Conference {
  if (!agenda.includes(t) || !hasRoom(s, t) || registered(s, t)) return s
  const before = program(s)
  if (!replace && conflicts(before, t).length > 0) return s
  return {
    ...s,
    seats: choose(before, t).map((talk) => ({ id: talk.id, lead: alarm(s, talk) })),
    waiting: s.waiting.filter((v) => v.id !== t.id),
  }
}

export function queue(s: Conference, t: Talk): Conference {
  if (!soldOut(t) || registered(s, t) || position(s, t)) return s
  return { ...s, waiting: [...s.waiting, { id: t.id, ahead: fullTalks.get(t.id)!, invited: false }] }
}

export function release(s: Conference, t: Talk): Conference {
  const entry = position(s, t)
  if (!entry || entry.invited) return s
  const next = entry.ahead === 0 ? { ...entry, invited: true } : { ...entry, ahead: entry.ahead - 1 }
  return { ...s, waiting: s.waiting.map((v) => (v.id === t.id ? next : v)) }
}

export function decline(s: Conference, t: Talk): Conference {
  return position(s, t) ? { ...s, waiting: s.waiting.filter((v) => v.id !== t.id) } : s
}

export function notice(s: Conference, lead: Lead, talk?: Talk): Conference {
  if (!leadTimes.includes(lead) || (talk && !registered(s, talk))) return s
  return { ...s, seats: s.seats.map((v) => (!talk || talk.id === v.id ? { ...v, lead } : v)) }
}

export function issue(s: Conference, holder: number): Conference {
  if (s.pass || !Number.isInteger(holder) || !attendees[holder]) return s
  return { ...s, serial: s.serial + 1, pass: { holder, days: [] } }
}
export function revoke(s: Conference): Conference {
  if (!s.pass || s.pass.days.length) return s
  return { ...s, pass: null }
}
export function punch(s: Conference, value: string, day: number): Conference {
  const pass = s.pass
  if (!pass || value.trim().toUpperCase() !== ticketNumber(s.serial)) throw Error('票號無效，請核對目前的通行證。')
  if (day !== 0 && day !== 1) throw Error('日期不在活動期間內。')
  if (pass.days.includes(day)) throw Error('這一天已報到，請勿重複使用。')
  return { ...s, pass: { ...pass, days: [...pass.days, day] } }
}

function unique(values: unknown[]) {
  return new Set(values).size === values.length
}
export function restore(raw: string | null): Conference {
  try {
    const s = JSON.parse(raw ?? 'null') as Conference
    if (
      !s ||
      !Array.isArray(s.seats) ||
      !Array.isArray(s.waiting) ||
      !unique([...s.seats, ...s.waiting].map((v) => v.id))
    )
      return initial()
    if (!s.seats.every((v) => talkById(v.id) && leadTimes.includes(v.lead))) return initial()
    const talks = program(s)
    if (talks.some((t) => conflicts(talks, t).length)) return initial()
    if (
      !s.waiting.every(
        (v) =>
          fullTalks.has(v.id) &&
          Number.isInteger(v.ahead) &&
          v.ahead >= 0 &&
          v.ahead <= fullTalks.get(v.id)! &&
          typeof v.invited === 'boolean' &&
          (!v.invited || v.ahead === 0),
      )
    )
      return initial()
    if (!Number.isSafeInteger(s.serial) || s.serial < 0 || s.serial >= Number.MAX_SAFE_INTEGER - 3610) return initial()
    if (s.pass !== null) {
      const { holder, days } = s.pass
      if (
        s.serial < 1 ||
        !Number.isInteger(holder) ||
        !attendees[holder] ||
        !Array.isArray(days) ||
        !unique(days) ||
        days.some((d) => d !== 0 && d !== 1)
      )
        return initial()
    }
    return {
      ...s,
      seats: [...s.seats].sort((a, b) => agenda.indexOf(talkById(a.id)!) - agenda.indexOf(talkById(b.id)!)),
    }
  } catch {
    return initial()
  }
}
