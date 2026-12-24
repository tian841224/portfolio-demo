import lin from './doctor-0.webp'
import yang from './doctor-1.webp'
import hsu from './doctor-2.webp'

export const doctors = [
  { name: '林佑珊', dept: '家庭醫學科', room: '01', portrait: lin },
  { name: '楊知原', dept: '兒科', room: '02', portrait: yang },
  { name: '許映彤', dept: '耳鼻喉科', room: '03', portrait: hsu },
]
export const family = [
  { name: '小安', role: '本人' },
  { name: '禾禾', role: '女兒' },
  { name: '明遠', role: '父親' },
]
export const days = ['一', '二', '三', '四', '五', '六', '日']
export const halves = [
  { name: '上午診', hours: '09:00–12:00' },
  { name: '下午診', hours: '14:00–17:00' },
]
export const date = (day: number) => '9 月 ' + (14 + day) + ' 日（' + days[day] + '）'
export const number = (n: number) => String(n).padStart(2, '0')
export const sessions = days.flatMap((_, day) =>
  doctors.flatMap((doc, doctor) =>
    halves.map((time, half) => {
      const id = day * 6 + doctor * 2 + half
      const closed = day === 6 || [5, 9, 12, 17, 22, 25, 33, 35].includes(id)
      const limit = 8
      return { id, day, doctor, half, closed, limit, doc, time }
    }),
  ),
)
export type Session = (typeof sessions)[number]
export const sessionLabel = (s: Session) =>
  date(s.day) + ' ' + s.time.name + ' ' + s.doc.dept + ' ' + s.doc.name
export const statusNames = {
  booked: '已掛號',
  waiting: '候診中',
  called: '請進診間',
  inside: '看診中',
  passed: '已過號',
  done: '已看完',
  cancelled: '已取消',
}
export type Status = keyof typeof statusNames
export type Stamp = { slot: number; num: number; status: Status }
export type Visit = Stamp & {
  id: number
  person: number | null
  kind: '初診' | '複診' | '現場'
  rank: number
  history: Stamp[]
}
export type State = { visits: Visit[]; open: number[]; serial: number }
export type Action =
  | { type: 'book'; person: number; kind: '初診' | '複診'; slot: number; prior?: number }
  | { type: 'cancel' | 'checkin' | 'pass' | 'enter' | 'finish'; id: number }
  | { type: 'walk' | 'open' | 'call'; slot: number }
export const active = (v: Visit) => v.status !== 'cancelled' && v.status !== 'done'
export const valid = (n: number, len: number) => Number.isInteger(n) && n >= 0 && n < len
export const eligible = (s: Session, i: number) => s.doctor !== 1 || i === 1
export const ticket = (state: State, id: number) => state.visits.find((v) => v.id === id)
export const personal = (state: State) => state.visits.filter((v) => v.person !== null).reverse()
export const storageKey = 'heqing.visits.1'
const seedCount = (s: Session) =>
  s.closed
    ? 0
    : [10, 13, 18, 29, 31].includes(s.id)
      ? s.limit
      : [3, 6].includes(s.id)
        ? 7
        : s.day === 0
          ? 3
          : 1 + ((s.id * 3) % 5)
export function initial(): State {
  const visits: Visit[] = []
  const open: number[] = []
  for (const s of sessions) {
    const current = s.day === 0 && s.half === 0
    if (current) open.push(s.id)
    for (let num = 1; num <= seedCount(s); num++) {
      const status: Status =
        current && num === 1 ? 'inside' : current && num === 2 ? 'waiting' : 'booked'
      const id = visits.length + 1
      visits.push({ id, person: null, kind: '複診', slot: s.id, num, rank: id, status, history: [] })
    }
  }
  return { open, visits, serial: visits.length }
}
export function attendance(state: State, slot: number) {
  const s = sessions[slot]
  const visits = state.visits.filter((v) => v.slot === slot && v.status !== 'cancelled')
  const used = visits.filter((v) => v.kind !== '現場').length
  const remaining = s.closed ? 0 : s.limit - used
  const walkRoom = s.closed ? 0 : 2 - (visits.length - used)
  const open = state.open.includes(slot)
  const reason = s.closed ? '休診' : open ? '網掛截止' : remaining === 0 ? '網掛額滿' : ''
  const current = visits.find((v) => v.status === 'called' || v.status === 'inside')
  const waiting = visits.filter((v) => v.status === 'waiting').sort((a, b) => a.rank - b.rank)
  const passed = visits.filter((v) => v.status === 'passed')
  const booked = visits.filter((v) => v.status === 'booked').sort((a, b) => a.num - b.num)
  const done = visits.filter((v) => v.status === 'done')
  return { remaining, walkRoom, open, reason, current, waiting, passed, booked, done }
}
export function ahead(state: State, v: Visit) {
  if (v.status !== 'waiting') return null
  const q = attendance(state, v.slot)
  const i = q.waiting.findIndex((item) => item.id === v.id)
  return i < 0 ? null : i + Number(!!q.current)
}
export function conflict(state: State, a: Extract<Action, { type: 'book' }>) {
  const s = sessions[a.slot]
  if (
    !valid(a.slot, sessions.length) ||
    !valid(a.person, family.length) ||
    !['初診', '複診'].includes(a.kind)
  )
    return '請選擇完整的掛號資料。'
  if (!eligible(s, a.person)) return '兒科請選擇兒童範例身分。'
  if (a.prior !== undefined) {
    const v = ticket(state, a.prior)
    if (!v || v.person !== a.person || v.status !== 'booked' || v.kind !== a.kind)
      return '原掛號不可再變更，請回我的掛號查詢。'
    if (v.slot === s.id) return '這是原本的診次，請選其他時段。'
  }
  const reason = attendance(state, s.id).reason
  if (reason) return '此診次' + reason + '，請選其他時段。'
  for (const v of state.visits) {
    if (v.id === a.prior || v.person !== a.person || !active(v)) continue
    const other = sessions[v.slot]
    if (s.day === other.day && s.half === other.half)
      return '這位家人在同一時段已有掛號，請換時段或從原掛號改期。'
    if (s.doctor === other.doctor) return '這位家人已有同一位醫師的掛號，請從我的掛號改期。'
  }
  return ''
}
function nextNumber(state: State, slot: number) {
  // Do not reuse numbers after a cancellation or a transfer.
  let n = 0
  for (const v of state.visits) {
    if (v.slot === slot) n = Math.max(n, v.num)
    for (const old of v.history) if (old.slot === slot) n = Math.max(n, old.num)
  }
  return n + 1
}
export function run(state: State, a: Action): State {
  const serial = state.serial + 1
  function add(slot: number, person: Visit['person'], kind: Visit['kind'], status: Status) {
    const visit: Visit = {
      id: state.visits.length + 1,
      slot,
      person,
      kind,
      status,
      num: nextNumber(state, slot),
      rank: serial,
      history: [],
    }
    return { ...state, serial, visits: [...state.visits, visit] }
  }
  function update(v: Visit, status: Status, slot = v.slot) {
    const stamp = { slot: v.slot, num: v.num, status: v.status }
    const next = {
      ...v,
      slot,
      status,
      rank: serial,
      num: slot === v.slot ? v.num : nextNumber(state, slot),
      history: [...v.history, stamp],
    }
    return { ...state, serial, visits: state.visits.map((item) => (item.id === v.id ? next : item)) }
  }
  if (a.type === 'book') {
    if (conflict(state, a)) return state
    return a.prior === undefined
      ? add(a.slot, a.person, a.kind, 'booked')
      : update(ticket(state, a.prior)!, 'booked', a.slot)
  }
  if ('slot' in a) {
    if (!valid(a.slot, sessions.length) || sessions[a.slot].closed) return state
    const q = attendance(state, a.slot)
    if (a.type === 'open' && !q.open) return { ...state, serial, open: [...state.open, a.slot] }
    if (!q.open) return state
    if (a.type === 'walk' && q.walkRoom > 0) return add(a.slot, null, '現場', 'waiting')
    if (a.type === 'call' && !q.current && q.waiting.length) return update(q.waiting[0], 'called')
    return state
  }
  const v = ticket(state, a.id)
  if (!v) return state
  if (a.type === 'cancel' && v.person !== null && v.status === 'booked') return update(v, 'cancelled')
  if (!state.open.includes(v.slot)) return state
  if (a.type === 'checkin' && (v.status === 'booked' || v.status === 'passed'))
    return update(v, 'waiting')
  if (a.type === 'pass' && v.status === 'called') return update(v, 'passed')
  if (a.type === 'enter' && v.status === 'called') return update(v, 'inside')
  if (a.type === 'finish' && v.status === 'inside') return update(v, 'done')
  return state
}
export type Model = { state: State; actions: Action[] }
export const fresh = (): Model => ({ state: initial(), actions: [] })
export function load(): Model {
  try {
    const actions: Action[] = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(actions)) return fresh()
    let state = initial()
    for (const a of actions) {
      const next = run(state, a)
      if (next === state) return fresh()
      state = next
    }
    return { state, actions }
  } catch {
    return fresh()
  }
}

const precedence: Record<Status, number> = {
  called: 0,
  inside: 1,
  passed: 2,
  waiting: 3,
  booked: 4,
  done: 5,
  cancelled: 5,
}
export function orderedVisits(state: State, person?: number) {
  return personal(state)
    .filter((v) => person === undefined || v.person === person)
    .sort((a, b) => {
      const first = precedence[a.status] - precedence[b.status]
      if (first || !active(a)) return first
      const x = sessions[a.slot],
        y = sessions[b.slot]
      return x.day - y.day || x.half - y.half || a.id - b.id
    })
}
export const upcoming = (state: State, person?: number) => orderedVisits(state, person).find(active)

export function slotChoice(state: State, s: Session, selected?: number, prior?: Visit) {
  const reason = attendance(state, s.id).reason
  if (prior?.slot === s.id) return { reason: '原掛號' }
  if (reason) return { reason }
  const preferred = prior?.person ?? selected
  const candidates = preferred === undefined ? family.map((_, i) => i) : [preferred]
  const persons = candidates.filter((i) => eligible(s, i))
  if (!persons.length) return { reason: '限兒童' }
  const same = (i: number) =>
    state.visits.some(
      (v) => v.person === i && active(v) && v.id !== prior?.id && sessions[v.slot].doctor === s.doctor,
    )
  for (const person of persons) {
    if (
      !conflict(state, {
        type: 'book',
        kind: prior?.kind === '複診' ? '複診' : '初診',
        person,
        slot: s.id,
        prior: prior?.id,
      })
    )
      return { reason: '', person }
  }
  return { reason: persons.every(same) ? '已有掛號' : '時段重疊' }
}
