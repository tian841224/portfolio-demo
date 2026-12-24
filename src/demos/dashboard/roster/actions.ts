import {
  absences,
  allSlots,
  amendNotes,
  assigned,
  changes,
  dayOf,
  dayOff,
  declines,
  halfHours,
  initial,
  members,
  nameOf,
  openRequest,
  planned,
  requestNotes,
  reserved,
  roles,
  roleOf,
  sameTime,
  stampId,
  today,
  team,
  unfilled,
  validDay,
  validSlot,
  vacant,
  weeklyLimit,
  weekOf,
  type Punch,
  type Request,
  type State,
} from './model'
import { attendance, amendmentIssue, punchIssue } from './attendance'

export type Action =
  | { type: 'assign'; slot: number; person: number }
  | { type: 'undo' | 'publish' | 'discard'; week: number }
  | { type: 'clock'; to: number }
  | { type: 'punch'; person: number; field: 'start' | 'end' }
  | { type: 'leave'; person: number; slots: number[]; note: number }
  | { type: 'offer'; person: number; slot: number; to: number; note: number }
  | { type: 'amend'; person: number; day: number; after: Punch; note: number }
  | { type: 'accept'; person: number; id: number }
  | { type: 'withdraw'; person: number; id: number }
  | { type: 'decline'; person: number; id: number; reason: number }
  | { type: 'deny'; id: number; reason: number }
  | { type: 'approve'; id: number; cover?: number[] }

const fail = (why: string): never => {
  throw Error(why)
}
const member = (n: number) => members.includes(n)
const option = (list: string[], n: number) => Number.isInteger(n) && !!list[n]

export function available(s: State, slot: number, p: number, plan: number[] = s.draft, except?: number) {
  if (!validSlot(slot) || !member(p)) return '請選擇有效的人員與班次。'
  const d = dayOf(slot),
    week = weekOf(d),
    role = roleOf(slot)
  if (!team[p].skills.includes(role)) return '未受訓' + roles[role] + '職務'
  if (absences(s, p, d).some((i) => sameTime(i, slot))) return '這段時間已核准特休'
  const other = assigned(plan, p, d).find((i) => i !== slot && sameTime(i, slot))
  if (other !== undefined) return '同時段已有' + roles[roleOf(other)] + '班'
  if (
    s.requests.some(
      (r) =>
        r.id !== except && r.kind === '代班' && r.to === p && r.status === '待店長核准' && sameTime(r.slots[0], slot),
    )
  )
    return '已答應另一個代班邀請'
  if (plan[slot] !== p && planned(plan, p, week) + halfHours > weeklyLimit) return '超過每週 ' + weeklyLimit + ' 小時'
  return ''
}
export function coverageIssue(s: State, r: Request, slot: number, p: number) {
  if (p === r.person) return '原值班者'
  return available(s, slot, p, s.live, r.id) || available(s, slot, p, s.draft, r.id)
}
export function seatLock(s: State, slot: number) {
  if (!validSlot(slot)) return '找不到這段班。'
  if (dayOf(slot) <= today) return '今日與已過班次已鎖定，請至出勤查看。'
  const request = reserved(s, slot)
  if (request) return request.kind + '處理中，待同事回覆或店長簽核。'
  return ''
}
export function personalLock(s: State, slot: number, p: number) {
  if (!validSlot(slot) || dayOf(slot) <= today) return '只能申請明天以後的班次。'
  if (s.live[slot] !== p) return '只有原值班者可以申請。'
  if (s.live[slot] !== s.draft[slot]) return '店長正在調整這段班，請等公告後再申請。'
  if (reserved(s, slot)) return '這段班已有申請進行中。'
  return ''
}
export function releaseIssue(s: State, week: number) {
  if (week !== 0 && week !== 1) return '請選擇正確週次。'
  const open = vacant(s.draft, week).length
  if (open) return '還有 ' + open + ' 個時段缺人。'
  if (!changes(s, week).length) return '目前沒有變動。'
  for (const i of allSlots(week)) {
    const reason = available(s, i, s.draft[i])
    if (reason) return nameOf(s.draft[i]) + '：' + reason
  }
  return ''
}

function saveRequest(s: State, r: Request): State {
  return { ...s, requests: s.requests.map((v) => (v.id === r.id ? r : v)) }
}
function withUndo(s: State, week: number, records: State['undo'][number]) {
  const undo = [...s.undo]
  undo[week] = records
  return undo
}
function issued(s: State, week: number, live: number[]): State {
  const versions = [...s.versions]
  versions[week] += 1
  return { ...s, live, versions, undo: withUndo(s, week, []) }
}
function approve(s: State, r: Request, cover?: number[]): State {
  if (r.status !== '待店長核准') return fail('這筆申請目前不能核准。')
  if (r.kind === '補登') {
    const id = stampId(r.day, r.person),
      current = s.entries[id] ?? {}
    if (!r.after || !r.before || current.start !== r.before.start || current.end !== r.before.end)
      return fail('上下班紀錄已經變更。')
    const a = attendance(s, r.person, r.day)
    const reason = amendmentIssue(s, { ...a, pending: false }, r.after)
    if (reason) return fail(reason)
    return saveRequest({ ...s, entries: { ...s.entries, [id]: r.after } }, { ...r, status: '已核准' })
  }
  const next = r.kind === '代班' ? [r.to!] : cover
  if (!Array.isArray(next) || next.length !== r.slots.length || !next.every(member))
    return fail('請為每一段班選擇接手的同事。')
  if (r.kind === '特休' && r.slots.length * halfHours > dayOff(s, r.person).balance) return fail('可用特休不足。')
  const draft = [...s.draft],
    live = [...s.live]
  r.slots.forEach((i, k) => {
    if (live[i] !== r.person || draft[i] !== r.person) return fail('公告人員已更動，請重新確認。')
    const issue = coverageIssue({ ...s, live, draft }, r, i, next[k])
    if (issue) return fail(nameOf(next[k]) + '，' + issue)
    draft[i] = next[k]
    live[i] = next[k]
  })
  return saveRequest(issued({ ...s, draft }, weekOf(r.day), live), { ...r, cover: [...next], status: '已核准' })
}

export function apply(s: State, action: Action): State {
  if (!action || typeof action !== 'object') return fail('未知操作。')
  if ('person' in action && action.type !== 'assign' && !member(action.person)) return fail('找不到員工。')
  if (
    ['undo', 'publish', 'discard'].includes(action.type) &&
    (!('week' in action) || (action.week !== 0 && action.week !== 1))
  )
    return fail('請選擇正確週次。')
  const id = (s.requests[0]?.id ?? 100) + 1
  switch (action.type) {
    case 'assign': {
      const { slot, person } = action
      const reason = seatLock(s, slot) || (person === unfilled ? '' : available(s, slot, person))
      if (reason) return fail(reason)
      const previous = s.draft[slot]
      if (previous === person) return fail('沒有變更。')
      const week = weekOf(dayOf(slot))
      const draft = [...s.draft]
      draft[slot] = person
      return { ...s, draft, undo: withUndo(s, week, [...s.undo[week], { slot, previous }]) }
    }
    case 'undo': {
      const { week } = action
      const last = s.undo[week]?.at(-1)
      if (!last) return fail('沒有可復原的變動。')
      const issue = seatLock(s, last.slot) || (last.previous === unfilled ? '' : available(s, last.slot, last.previous))
      if (issue) return fail(issue)
      const draft = [...s.draft]
      draft[last.slot] = last.previous
      return { ...s, draft, undo: withUndo(s, week, s.undo[week].slice(0, -1)) }
    }
    case 'discard': {
      const { week } = action
      const draft = [...s.draft]
      for (const i of allSlots(week)) draft[i] = s.live[i]
      return { ...s, draft, undo: withUndo(s, week, []) }
    }
    case 'publish': {
      const { week } = action
      const issue = releaseIssue(s, week)
      if (issue) return fail(issue)
      const live = [...s.live]
      for (const i of changes(s, week)) live[i] = s.draft[i]
      return issued(s, week, live)
    }
    case 'clock': {
      if (!Number.isInteger(action.to) || action.to <= s.now || action.to > 1140) return fail('只能向前模擬到 19:00。')
      return { ...s, now: action.to }
    }
    case 'punch': {
      const { person, field } = action
      if (!member(person) || !['start', 'end'].includes(field)) return fail('無效的打卡操作。')
      const issue = punchIssue(s, person, field)
      if (issue) return fail(issue)
      const key = stampId(today, person)
      return { ...s, entries: { ...s.entries, [key]: { ...s.entries[key], [field]: s.now } } }
    }
    case 'leave':
    case 'offer': {
      const { person, note } = action
      if (!member(person) || !option(requestNotes, note)) return fail('請選擇申請事由。')
      const slots = action.type === 'leave' ? action.slots : [action.slot]
      if (
        !Array.isArray(slots) ||
        !slots.length ||
        slots.length > 2 ||
        new Set(slots).size !== slots.length ||
        !slots.every(validSlot) ||
        slots.some((i) => dayOf(i) !== dayOf(slots[0]))
      )
        return fail('一次只能申請同一天的班次。')
      for (const i of slots) {
        const reason = personalLock(s, i, person)
        if (reason) return fail(reason)
      }
      const day = dayOf(slots[0])
      const r: Request = {
        id,
        person,
        day,
        slots: [...slots].sort((a, b) => a - b),
        note,
        kind: '特休',
        status: '待店長核准',
      }
      if (action.type === 'offer') {
        const reason = coverageIssue(s, r, action.slot, action.to)
        if (reason) return fail(reason)
        r.kind = '代班'
        r.status = '等同事回覆'
        r.to = action.to
      } else if (slots.length * halfHours > dayOff(s, person).available)
        return fail('可用特休不足，請確認正在申請的時數。')
      return { ...s, requests: [r, ...s.requests] }
    }
    case 'amend': {
      const { day, person, note, after } = action
      if (!member(person) || !validDay(day) || day > today || !option(amendNotes, note))
        return fail('請核對補登日期與原因。')
      const a = attendance(s, person, day)
      const issue = amendmentIssue(s, a, after)
      if (issue) return fail(issue)
      const r: Request = {
        id,
        person,
        day,
        note,
        kind: '補登',
        slots: [],
        status: '待店長核准',
        before: { ...a.entry },
        after: { start: after.start, end: after.end },
      }
      return { ...s, requests: [r, ...s.requests] }
    }
    case 'approve':
    case 'withdraw':
    case 'decline':
    case 'deny':
    case 'accept': {
      const r = s.requests.find((v) => v.id === action.id)
      if (!r || !openRequest(r)) return fail('這筆申請已結束。')
      if (action.type === 'withdraw') {
        if (r.person !== action.person) return fail('只有申請人可以撤回。')
        return saveRequest(s, { ...r, status: '已撤回' })
      }
      if (action.type === 'accept' || action.type === 'decline') {
        if (r.kind !== '代班' || r.to !== action.person || r.status !== '等同事回覆')
          return fail('這不是待你回覆的代班邀請。')
        if (action.type === 'accept') {
          const issue = coverageIssue(s, r, r.slots[0], r.to)
          if (issue) return fail(issue)
          return saveRequest(s, { ...r, status: '待店長核准' })
        }
        if (!option(declines, action.reason)) return fail('請選擇婉拒原因。')
        return saveRequest(s, { ...r, status: '同事婉拒', reason: action.reason })
      }
      if (action.type === 'deny') {
        if (r.status !== '待店長核准' || !option(declines, action.reason)) return fail('請選擇退回原因。')
        return saveRequest(s, { ...r, status: '已退回', reason: action.reason })
      }
      return approve(s, r, action.cover)
    }
    default:
      return fail('未知操作。')
  }
}

export function restore(raw: string | null) {
  try {
    const stored = JSON.parse(raw ?? 'null')
    if (stored?.version !== 1 || !Array.isArray(stored.actions)) throw Error()
    const actions = stored.actions as Action[]
    const state = actions.reduce(apply, initial())
    return { actions, state }
  } catch {
    return { actions: [] as Action[], state: initial() }
  }
}
