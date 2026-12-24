// Dates are school-day indices for the demonstration week. Browsing the
// register is separate from advancing the clock used by response deadlines.
export const weekdays = ['一', '二', '三', '四', '五']
export const fullDate = (day: number) => '9 月 ' + (day + 14) + ' 日・週' + weekdays[day]
export const dates = (from: number, to: number) =>
  from === to ? fullDate(from) : '9/' + (14 + from) + ' 至 9/' + (14 + to)
export const names = [
  '向禾',
  '奕辰',
  '予安',
  '若語',
  '品翰',
  '以柔',
  '梓洋',
  '子淳',
  '晨希',
  '樂樂',
  '泓昀',
  '又寧',
  '慕辰',
  '可晴',
  '承恩',
  '詠芯',
  '小岑',
  '于瑄',
  '博文',
  '千晴',
  '展宇',
  '唯恩',
  '亭安',
  '語昕',
]
export const mine = [2, 9]
export const seat = (n: number) => String(n + 1).padStart(2, '0')
export const subjects = ['國語', '數學', '自然', '社會', '英語', '閱讀', '美勞', '攜帶物品']
export const reasons = ['事假', '病假', '家庭照顧假']
export const returns = ['請確認請假日期', '請補充必要說明', '學生已經到校，請更正假單']
export const statuses = ['未點名', '到校', '遲到', '缺席', '請假']
export const key = 'acorn.book.1'
export const valid = (i: number, n: number) => Number.isInteger(i) && i >= 0 && i < n
export const isDay = (n: number) => valid(n, weekdays.length)
export const stamp = (day: number, student: number) => day * names.length + student
export type Leave = {
  id: number
  student: number
  from: number
  to: number
  reason: number
  note: string
  status: '待核准' | '已核准' | '已退回' | '已撤回' | '已撤銷'
  feedback: string
}
export type Task = { id: number; day: number; subject: number; body: string; done: number[] }
export type Response = { student: number; yes: boolean; note: string }
export type Notice = {
  id: number
  version: number
  day: number
  title: string
  body: string
  due: number
  read: number[]
  answers: Response[]
}
export type State = {
  clock: number
  attendance: number[]
  history: string[]
  leave: Leave[]
  tasks: Task[]
  signed: number[]
  notices: Notice[]
}
export type Command =
  | { type: 'advance' }
  | { type: 'request'; student: number; from: number; to: number; reason: number; note: string }
  | { type: 'approve' | 'withdraw'; id: number }
  | { type: 'reject' | 'revoke'; id: number; feedback: string }
  | { type: 'mark'; student: number; day: number; status: number }
  | { type: 'all'; day: number }
  | { type: 'assign'; day: number; subject: number; body: string }
  | { type: 'complete'; id: number; student: number; done: boolean }
  | { type: 'sign'; student: number; day: number }
  | { type: 'publish'; id?: number; version?: number; day: number; title: string; body: string; due: number }
  | { type: 'read'; id: number; version: number; student: number }
  | { type: 'answer'; id: number; version: number; student: number; yes: boolean; note: string }
export const initial = (): State => ({
  clock: 0,
  attendance: Array(names.length * weekdays.length).fill(0),
  history: [],
  leave: [],
  signed: [],
  tasks: [
    { id: 1, day: 0, subject: 0, body: '第三課生字簿，第 12、13 頁', done: [] },
    { id: 2, day: 0, subject: 1, body: '習作第 18 頁，訂正今天的練習', done: [] },
    { id: 3, day: 0, subject: 5, body: '和家人共讀 15 分鐘，選一句喜歡的話', done: [] },
    { id: 4, day: 0, subject: 7, body: '明天上美勞，記得帶一支扁平刷', done: [] },
    { id: 5, day: 1, subject: 2, body: '記錄校園裡兩種植物的葉形', done: [] },
  ],
  notices: [
    {
      id: 1,
      day: 0,
      version: 1,
      title: '週五校園自然觀察日',
      body: '9 月 18 日上午在操場集合，跟著自然老師認識校園裡的樹。請穿運動服，帶水壺和遮陽帽。遇雨改在教室進行。',
      due: 2,
      read: [0, 3, 4, 6, 8],
      answers: [
        { student: 3, yes: true, note: '' },
        { student: 4, yes: false, note: '' },
        { student: 8, yes: true, note: '' },
      ],
    },
  ],
})
export const latest = (s: State) =>
  s.notices.filter((n) => !s.notices.some((v) => v.id === n.id && v.version > n.version))
export const notice = (s: State, id: number) => latest(s).find((n) => n.id === id)
export const covers = (l: Leave, day: number) => l.from <= day && l.to >= day
export const granted = (s: State, student: number, day: number) =>
  s.leave.find((l) => l.student === student && covers(l, day) && l.status === '已核准')
export const mark = (s: State, student: number, day: number) =>
  granted(s, student, day) ? 4 : s.attendance[stamp(day, student)]
export const signed = (s: State, day: number, student: number) => s.signed.includes(stamp(day, student))
export const completed = (s: State, day: number, student: number) =>
  s.tasks.filter((t) => t.day === day && t.done.includes(student)).length
const good = (s: string, length: number) => typeof s === 'string' && !!s.trim() && s.length <= length
const onDay = (ids: number[], day: number) => ids.filter((k) => Math.floor(k / names.length) !== day)
export function requestProblem(s: State, a: Extract<Command, { type: 'request' }>) {
  if (
    !mine.includes(a.student) ||
    !isDay(a.from) ||
    !isDay(a.to) ||
    a.to < a.from ||
    !valid(a.reason, reasons.length)
  )
    return '請確認起訖日與假別。'
  if (typeof a.note !== 'string' || a.note.length > 120) return '假單說明最多 120 字。'
  if (
    s.leave.some(
      (l) =>
        l.student === a.student &&
        l.to >= a.from &&
        l.from <= a.to &&
        (l.status === '待核准' || l.status === '已核准'),
    )
  )
    return '同一天已有假單，請先查看或撤回舊單。'
  return ''
}
export function apply(s: State, a: Command): State {
  if (a.type === 'advance') return s.clock < weekdays.length ? { ...s, clock: s.clock + 1 } : s
  if (a.type === 'request') {
    if (requestProblem(s, a)) return s
    const l: Leave = {
      id: s.leave.length + 1,
      student: a.student,
      from: a.from,
      to: a.to,
      reason: a.reason,
      note: a.note.trim(),
      status: '待核准',
      feedback: '',
    }
    return { ...s, leave: [l, ...s.leave] }
  }
  if (a.type === 'approve' || a.type === 'reject' || a.type === 'withdraw' || a.type === 'revoke') {
    const l = s.leave.find((row) => row.id === a.id)
    if (!l || l.status !== (a.type === 'revoke' ? '已核准' : '待核准')) return s
    const note = 'feedback' in a ? a.feedback : ''
    if ((a.type === 'reject' || a.type === 'revoke') && !good(note, 90)) return s
    const status = ({ approve: '已核准', reject: '已退回', withdraw: '已撤回', revoke: '已撤銷' } as const)[
      a.type
    ]
    const history = [
      ...s.history,
      '#' +
        l.id +
        ' ' +
        names[l.student] +
        '　' +
        dates(l.from, l.to) +
        '　' +
        status +
        (note ? ' · ' + note : ''),
    ]
    return { ...s, history, leave: s.leave.map((x) => (x === l ? { ...l, status, feedback: note } : x)) }
  }
  if (a.type === 'mark' || a.type === 'all') {
    if (!isDay(a.day)) return s
    const attendance = s.attendance.slice()
    if (a.type === 'mark') {
      const i = stamp(a.day, a.student)
      if (
        !valid(a.student, names.length) ||
        !valid(a.status, 4) ||
        granted(s, a.student, a.day) ||
        attendance[i] === a.status
      )
        return s
      const event =
        fullDate(a.day) +
        '　' +
        names[a.student] +
        '　' +
        statuses[attendance[i]] +
        ' → ' +
        statuses[a.status]
      attendance[i] = a.status
      return { ...s, attendance, history: [...s.history, event] }
    }
    let count = 0
    names.forEach((_, i) => {
      if (mark(s, i, a.day) === 0) {
        attendance[stamp(a.day, i)] = 1
        count++
      }
    })
    return count
      ? {
          ...s,
          attendance,
          history: [...s.history, fullDate(a.day) + '　全班點名，補登 ' + count + ' 人到校'],
        }
      : s
  }
  if (a.type === 'assign') {
    const body = a.body.trim()
    if (
      !valid(a.subject, subjects.length) ||
      !isDay(a.day) ||
      !good(a.body, 100) ||
      s.tasks.some((t) => t.day === a.day && t.subject === a.subject && t.body === body)
    )
      return s
    return {
      ...s,
      tasks: [...s.tasks, { id: s.tasks.length + 1, day: a.day, subject: a.subject, body, done: [] }],
      signed: onDay(s.signed, a.day),
    }
  }
  if (a.type === 'complete') {
    const t = s.tasks.find((x) => x.id === a.id)
    if (
      !t ||
      !mine.includes(a.student) ||
      typeof a.done !== 'boolean' ||
      t.done.includes(a.student) === a.done
    )
      return s
    const done = a.done ? [...t.done, a.student] : t.done.filter((i) => i !== a.student)
    return {
      ...s,
      tasks: s.tasks.map((row) => (row === t ? { ...t, done } : row)),
      signed: s.signed.filter((v) => v !== stamp(t.day, a.student)),
    }
  }
  if (a.type === 'sign') {
    if (!mine.includes(a.student) || !isDay(a.day) || signed(s, a.day, a.student)) return s
    return { ...s, signed: [...s.signed, stamp(a.day, a.student)] }
  }
  if (a.type === 'publish') {
    const prev = a.id === undefined ? undefined : notice(s, a.id)
    if (a.id !== undefined && (!prev || prev.day !== a.day || prev.version !== a.version)) return s
    if (
      !good(a.title, 45) ||
      !good(a.body, 320) ||
      !isDay(a.day) ||
      !isDay(a.due) ||
      a.due < Math.max(a.day, s.clock)
    )
      return s
    if (
      latest(s).some(
        (n) => n.day === a.day && n.title === a.title.trim() && n.body === a.body.trim() && n.due === a.due,
      )
    )
      return s
    const n: Notice = {
      id: prev?.id ?? latest(s).length + 1,
      version: (prev?.version ?? 0) + 1,
      day: a.day,
      due: a.due,
      title: a.title.trim(),
      body: a.body.trim(),
      read: [],
      answers: [],
    }
    return { ...s, notices: [n, ...s.notices], signed: onDay(s.signed, n.day) }
  }
  if (a.type === 'read' || a.type === 'answer') {
    const n = notice(s, a.id)
    if (!n || a.version !== n.version || !mine.includes(a.student)) return s
    const read = n.read.includes(a.student)
    if (a.type === 'read')
      return read
        ? s
        : {
            ...s,
            notices: s.notices.map((item) => (n === item ? { ...n, read: [...n.read, a.student] } : item)),
          }
    if (
      !read ||
      typeof a.note !== 'string' ||
      a.note.length > 120 ||
      typeof a.yes !== 'boolean' ||
      s.clock > n.due
    )
      return s
    const prev = n.answers.find((r) => r.student === a.student)
    if (prev && prev.yes === a.yes && prev.note === a.note.trim()) return s
    const answers = [
      ...n.answers.filter((r) => r.student !== a.student),
      { student: a.student, yes: a.yes, note: a.note.trim() },
    ]
    return { ...s, notices: s.notices.map((item) => (n === item ? { ...n, answers } : item)) }
  }
  return s
}
export function replay(log: Command[]) {
  let state = initial()
  for (const a of log) {
    const next = apply(state, a)
    if (next === state) throw new Error('舊資料無法使用')
    state = next
  }
  return state
}
export function load() {
  try {
    const log: Command[] = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    if (Array.isArray(log)) return { state: replay(log), log }
  } catch {
    /* use an independent sample if a session was lost */
  }
  return { state: initial(), log: [] as Command[] }
}
