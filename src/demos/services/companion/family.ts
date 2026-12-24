import { preparations } from './care'
import { days, friends, full, times, type Home, type Meeting, type Pet } from './friends'

export const companionKey = 'companion.2027.family.v1'
export const stages = ['見面預約', '初次相處', '回家準備', '七天試養'] as const
export const endings = ['取消預約', '改約其他夥伴', '暫停申請', '交回中途', '完成認養'] as const
export const encounters = ['牠願意主動靠近', '我們先保持一點距離', '還想聽聽志工的建議']
export const meals = ['食慾正常', '吃得比平常少', '幾乎沒吃']
export const moods = ['自在探索', '慢慢觀察', '持續緊張']
export const highlights = ['第一次主動靠近', '一起玩了一會兒', '找到喜歡的角落', '待在自己的小窩', '想請志工一起看看']
export const stopReasons = ['作息難以配合', '家中動物需要更多空間', '居住環境不合適', '需要更多照顧資源']
export const petOf = (id: string) => friends.find((p) => p.id === id)
export const duration = 7
export type RecordDay = { meal: number; mood: number; note: number; supported: boolean }
export type Stage = (typeof stages)[number]
export type Outcome = (typeof endings)[number]
export type Application = {
  id: number
  pet: string
  day: number
  time: number
  count: number
  home?: Home
  stage: Stage
  encounter?: number
  checks: number[]
  journal: RecordDay[]
}
type Closed = Application & { outcome: Outcome; reason?: number }
export type Family = { saved: string[]; home?: Home; budget: number; current: Application | null; history: Closed[] }
export const startFamily = (): Family => ({ saved: [], budget: 2600, current: null, history: [] })
export const atVisit = (v: Application): Meeting => ({ pet: petOf(v.pet)!, day: v.day, time: v.time, count: v.count })
export const adopted = (family: Family, pet: Pet) =>
  family.history.find((c) => c.pet === pet.id && c.outcome === '完成認養')
export function canBook(family: Family, pet: Pet) {
  return friends.includes(pet) && !adopted(family, pet) && (!family.current || family.current.stage === '見面預約')
}

export function dayLabel(a: Application, day: number) {
  const date = new Date(Date.UTC(2027, 3, Number(days[a.day].slice(3, 5)) + day + 1))
  return String(date.getUTCMonth() + 1).padStart(2, '0') + '/' + String(date.getUTCDate()).padStart(2, '0')
}
export const span = (v: Application) => dayLabel(v, 0) + ' – ' + dayLabel(v, duration - 1)
const index = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < max
export const needsHelp = (day: Pick<RecordDay, 'meal' | 'mood' | 'note'>) =>
  day.meal === 2 || day.mood === 2 || day.note === 4
export function recorded(day: RecordDay) {
  return (
    !!day &&
    index(day.meal, meals.length) &&
    index(day.mood, moods.length) &&
    index(day.note, highlights.length) &&
    typeof day.supported === 'boolean' &&
    day.supported === needsHelp(day)
  )
}
function validVisit({ pet, day, time, count }: Meeting) {
  return (
    friends.includes(pet) &&
    index(day, days.length) &&
    index(time, times.length) &&
    index(count - 1, 3) &&
    typeof count === 'number' &&
    !full(pet, day, time)
  )
}

function same(s: Family, id: number) {
  return s.current?.id === id ? s.current : null
}
function archive(s: Family, outcome: Outcome, reason?: number): Family {
  if (!s.current) return s
  return { ...s, history: [{ ...s.current, outcome, reason }, ...s.history], current: null }
}

export function schedule(s: Family, v: Meeting): Family {
  if (!validVisit(v) || !canBook(s, v.pet)) return s
  const state = s.current && s.current.pet !== v.pet.id ? archive(s, '改約其他夥伴') : s
  return {
    ...state,
    current: {
      id: state.history.length + 1,
      pet: v.pet.id,
      day: v.day,
      time: v.time,
      count: v.count,
      home: s.home,
      stage: '見面預約',
      checks: [],
      journal: [],
    },
  }
}
export function arrive(s: Family, id: number): Family {
  const a = same(s, id)
  if (!a || a.stage !== '見面預約') return s
  return { ...s, current: { ...a, stage: '初次相處' } }
}
export function interview(s: Family, id: number, encounter: number): Family {
  const a = same(s, id)
  if (!a || a.stage !== '初次相處' || !index(encounter, encounters.length)) return s
  return { ...s, current: { ...a, stage: '回家準備', encounter } }
}
export const tasks = (a: Application) => preparations(petOf(a.pet)!, a.home)
export function toggleTask(s: Family, id: number, task: number): Family {
  const a = same(s, id)
  if (!a || a.stage !== '回家準備' || !index(task, tasks(a).length)) return s
  const checks = a.checks.includes(task) ? a.checks.filter((i) => i !== task) : [...a.checks, task]
  return { ...s, current: { ...a, checks } }
}
export function prepared(a: Application) {
  return tasks(a).every((_, i) => a.checks.includes(i))
}
export function beginTrial(s: Family, id: number): Family {
  const a = same(s, id)
  if (!a || a.stage !== '回家準備' || !prepared(a)) return s
  return { ...s, current: { ...a, stage: '七天試養' } }
}
export function writeDay(s: Family, id: number, day: number, entry: RecordDay): Family {
  const a = same(s, id)
  if (!a || a.stage !== '七天試養' || !index(day, duration) || day > a.journal.length || !recorded(entry)) return s
  const journal = [...a.journal]
  journal[day] = entry
  return { ...s, current: { ...a, journal } }
}
export function canEnd(a: Application, outcome: Outcome, reason?: number) {
  switch (outcome) {
    case '取消預約':
    case '改約其他夥伴':
      return a.stage === '見面預約' && reason === undefined
    case '暫停申請':
      return (a.stage === '初次相處' || a.stage === '回家準備') && index(reason, stopReasons.length)
    case '交回中途':
      return a.stage === '七天試養' && index(reason, stopReasons.length)
    case '完成認養':
      return a.stage === '七天試養' && a.journal.length === duration && reason === undefined
  }
}
export function finish(s: Family, id: number, outcome: Exclude<Outcome, '改約其他夥伴'>, reason?: number): Family {
  const a = same(s, id)
  return a && canEnd(a, outcome, reason) ? archive(s, outcome, reason) : s
}

function validHome(home?: Home) {
  return (
    home === undefined ||
    (!!home &&
      [20, 40, 60].includes(home.daily) &&
      [4, 6, 8].includes(home.away) &&
      ['沒有', '貓咪', '狗狗'].includes(home.other))
  )
}
function validCase(a: Application, id: number) {
  if (!a || a.id !== id || !petOf(a.pet) || !validVisit(atVisit(a)) || !stages.includes(a.stage) || !validHome(a.home))
    return false
  if (
    !Array.isArray(a.checks) ||
    new Set(a.checks).size !== a.checks.length ||
    !a.checks.every((i) => index(i, tasks(a).length))
  )
    return false
  if (!Array.isArray(a.journal) || a.journal.length > duration || !a.journal.every(recorded)) return false
  if (a.stage === '七天試養') return prepared(a) && index(a.encounter, encounters.length)
  if (a.journal.length) return false
  if (a.stage === '回家準備') return index(a.encounter, encounters.length)
  return a.checks.length === 0 && a.encounter === undefined
}

export function restoreFamily(raw: string | null): Family {
  try {
    const s = JSON.parse(raw ?? 'null') as Family
    if (
      !s ||
      !validHome(s.home) ||
      !Number.isInteger(s.budget) ||
      s.budget < 1000 ||
      s.budget > 6000 ||
      s.budget % 100 !== 0
    )
      return startFamily()
    if (
      !Array.isArray(s.saved) ||
      !s.saved.every((id) => petOf(id)) ||
      new Set(s.saved).size !== s.saved.length ||
      !Array.isArray(s.history)
    )
      return startFamily()
    const placed = new Set<string>()
    for (let i = s.history.length - 1; i >= 0; i--) {
      const a = s.history[i]
      if (!validCase(a, s.history.length - i) || placed.has(a.pet) || !canEnd(a, a.outcome, a.reason))
        return startFamily()
      if (a.outcome === '完成認養') placed.add(a.pet)
    }
    if (
      s.current !== null &&
      (!validCase(s.current, s.history.length + 1) || placed.has(s.current.pet) || 'outcome' in s.current)
    )
      return startFamily()
    return s
  } catch {
    return startFamily()
  }
}
