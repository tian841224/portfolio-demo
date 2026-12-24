export const storageKey = 'rota.bakery.2027.v1'
export const today = 2
export const halfHours = 4
export const weeklyLimit = 40
export const roles = ['烘焙', '咖啡', '門市']
export const periods = ['上午', '下午']
export const weekdays = ['一', '二', '三', '四', '五', '六', '日']
export const slotsPerDay = roles.length * periods.length
export const unfilled = -1
export const hours = [
  [480, 720],
  [780, 1020],
]
export const requestNotes = ['個人安排', '家庭照顧', '外出辦事']
export const amendNotes = ['忘記打卡', '打卡機未連線', '臨時支援門市']
export const declines = ['時段無法配合', '人力安排有衝突', '請再核對打卡時間', '請先和店長討論']
export const flags = ['等同事回覆', '待店長核准', '已核准', '已退回', '已撤回', '同事婉拒'] as const

export interface Person {
  name: string
  skills: number[]
  balance: number
}
export const team: Person[] = [
  { name: '何雨晴', skills: [0, 2], balance: 24 },
  { name: '吳以棠', skills: [1, 2], balance: 16 },
  { name: '林士凱', skills: [2, 0], balance: 8 },
  { name: '沈楷文', skills: [0], balance: 12 },
  { name: '周嘉雯', skills: [1], balance: 20 },
  { name: '李昆陽', skills: [2, 1], balance: 4 },
  { name: '唐依玲', skills: [0, 1], balance: 16 },
  { name: '葉明謙', skills: [1, 0, 2], balance: 8 },
  { name: '黃小禾', skills: [2], balance: 0 },
]
export const members = team.map((_, i) => i)
export const digits = (n: number) => String(n).padStart(2, '0')
export const clock = (m: number) => digits(Math.floor(m / 60)) + ':' + digits(m % 60)
export const duration = (mins: number) => Math.floor(mins / 60) + ' 時 ' + digits(mins % 60) + ' 分'
export const timeSpan = (slot: number) => hours[halfOf(slot)].map(clock).join('–')
export const nameOf = (p: number) => (p === unfilled ? '未排班' : team[p].name)
export const staffCode = (p: number) => 'RB-' + digits(p + 1)
export const date = (day: number) => '6/' + (7 + day)
export const dayLabel = (day: number) => date(day) + ' 週' + weekdays[day % 7]
export const weekDays = (week: number) => (week === 1 ? [7, 8, 9, 10, 11, 12, 13] : [0, 1, 2, 3, 4, 5, 6])
export const weekOf = (day: number) => Math.floor(day / 7)
export const dayOf = (slot: number) => Math.floor(slot / slotsPerDay)
export const halfOf = (slot: number) => Math.floor((slot % slotsPerDay) / roles.length)
export const roleOf = (slot: number) => slot % roles.length
export const nameSlot = (slot: number) => periods[halfOf(slot)] + ' ' + roles[roleOf(slot)]
export const slotLabel = (slot: number) => dayLabel(dayOf(slot)) + ' ' + nameSlot(slot)
export const intervals = (day: number) => Array.from({ length: slotsPerDay }, (_, i) => slotsPerDay * day + i)
export const allSlots = (week: number) => weekDays(week).flatMap(intervals)
export const validDay = (d: number) => Number.isInteger(d) && d >= 0 && d < 14
export const validSlot = (i: number) => Number.isInteger(i) && i >= 0 && i < 14 * slotsPerDay
export const assigned = (plan: number[], person: number, day: number) =>
  intervals(day).filter((i) => plan[i] === person)
export const planned = (plan: number[], person: number, week: number) =>
  allSlots(week).filter((i) => plan[i] === person).length * halfHours
export const vacant = (plan: number[], week: number) => allSlots(week).filter((i) => plan[i] === unfilled)
export const changes = (s: State, week: number) => allSlots(week).filter((i) => s.draft[i] !== s.live[i])
export const openRequest = (r: Request) => r.status === '等同事回覆' || r.status === '待店長核准'
export const requestId = (r: Request) => 'R' + String(r.id).padStart(3, '0')
export const involved = (r: Request, p: number) => r.person === p || r.to === p || !!r.cover?.includes(p)
export const absences = (s: State, p: number, day: number) =>
  s.requests
    .filter((r) => r.kind === '特休' && r.day === day && r.person === p && r.status === '已核准')
    .flatMap((r) => r.slots)
export const sameTime = (a: number, b: number) => dayOf(a) === dayOf(b) && halfOf(a) === halfOf(b)
export const reserved = (s: State, i: number) => s.requests.find((r) => openRequest(r) && r.slots.includes(i))
export const correction = (s: State, p: number, d: number) =>
  s.requests.find(
    (r) => r.person === p && r.day === d && r.kind === '補登' && r.status !== '已撤回' && r.status !== '已退回',
  )
export function dayOff(s: State, p: number) {
  const mine = s.requests.filter((r) => r.kind === '特休' && r.person === p)
  const used = mine.filter((r) => r.status === '已核准').reduce((sum, r) => sum + r.slots.length * halfHours, 0)
  const pending = mine.filter(openRequest).reduce((sum, r) => sum + r.slots.length * halfHours, 0)
  const balance = team[p].balance - used
  return { used, pending, balance, available: balance - pending }
}

export type Punch = { start?: number; end?: number }
export interface Request {
  id: number
  kind: '特休' | '代班' | '補登'
  person: number
  day: number
  slots: number[]
  note: number
  status: (typeof flags)[number]
  to?: number
  cover?: number[]
  reason?: number
  before?: Punch
  after?: Punch
}
export type Change = { slot: number; previous: number }
export type State = {
  now: number
  live: number[]
  draft: number[]
  versions: number[]
  undo: Change[][]
  requests: Request[]
  entries: Record<string, Punch>
}
export const stampId = (day: number, person: number) => day + '-' + person

// June 7–20, 2027. Six positions daily, AM then PM in baking, coffee and floor order.
export function initial(): State {
  const live = [
    0, 1, 2, 0, 4, 5, 3, 4, 5, 3, 1, 2, 0, 1, 2, 0, 1, 5, 3, 4, 2, 0, 4, 2, 6, 1, 5, 3, 4, 5, 0, 6, 8, 7, 1, -1, 3, 7,
    2, 6, 7, 8,

    3, 1, 5, 3, 4, 5, 0, 4, 2, 0, 1, 2, 6, 7, 8, 6, 4, 0, 3, 1, 5, 2, -1, 5, 0, 4, 8, 7, 4, 8, 2, 6, 5, 3, 1, 0, -1, 1,
    2, 6, 7, 2,
  ]
  return {
    now: 483,
    live,
    draft: [...live],
    versions: [1, 1],
    undo: [[], []],
    requests: [
      { id: 103, kind: '特休', person: 4, day: 3, slots: [22], note: 1, status: '待店長核准' },
      { id: 102, kind: '代班', person: 6, day: 4, slots: [24], note: 2, status: '等同事回覆', to: 0 },
      {
        id: 101,
        kind: '補登',
        person: 3,
        day: 1,
        slots: [],
        note: 1,
        status: '待店長核准',
        before: { end: 1025 },
        after: { start: 480, end: 1025 },
      },
    ],
    entries: {
      '0-0': { start: 478 },
      '0-1': { start: 480, end: 726 },
      '0-2': { start: 482, end: 720 },
      '0-4': { start: 779, end: 1020 },
      '0-5': { start: 790, end: 1020 },
      '1-3': { end: 1025 },
      '1-4': { start: 480, end: 721 },
      '1-5': { start: 476, end: 720 },
      '1-1': { start: 778, end: 1026 },
      '1-2': { start: 780, end: 1020 },
      '2-1': { start: 479 },
      '2-2': { start: 480 },
    },
  }
}
