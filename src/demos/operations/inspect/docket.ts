// Coordinates are plan units, except for photo marks which are percentages of
// each image. A visit has one numbered inspection point in each room.
export const spots = [
  {
    room: '衛浴',
    location: '面盆後緣',
    x: 587,
    y: 522,
    title: '面盆接縫止水膠剝離',
    criterion: '接縫全長連續封合，表面平整無缺口。',
    file: 'basin',
    pin: [49, 60],
    partial: '清除鬆脫膠條，左右兩段重新填縫。',
    reason: '中央仍有一段缺口，須補滿並確認密合。',
    full: '整段重新填縫收邊，確認已連續密合。',
  },
  {
    room: '主臥',
    location: '北窗下牆面',
    x: 633,
    y: 77,
    title: '窗下油漆與底層剝落',
    criterion: '找平後補漆，表面平整、無明顯色差。',
    file: 'wall',
    pin: [50, 48],
    partial: '剔除鬆動部分後重新批土。',
    reason: '批土痕跡明顯，尚未磨平補漆。',
    full: '磨平後重新上底漆及面漆，顏色與周邊一致。',
  },
  {
    room: '廚房',
    location: '南側檯下抽屜',
    x: 280,
    y: 521,
    title: '抽屜面板刮損露底',
    criterion: '面板平整且漆色一致，開闔正常。',
    file: 'drawer',
    pin: [50, 64],
    partial: '木材破損處已填料，初步磨平。',
    reason: '正面仍可見補土色差，請完成烤漆。',
    full: '抽屜面板重新烤漆並裝回，已確認開闔正常。',
  },
  {
    room: '客廳',
    location: '西牆踢腳板',
    x: 78,
    y: 194,
    title: '木踢腳板上緣缺角',
    criterion: '收邊平順，木紋與周邊顏色一致。',
    file: 'skirt',
    pin: [50, 45],
    partial: '先清理毛邊後，以補土填平。',
    reason: '補土與木皮色差過大，請換整段木料。',
    full: '更新同批次木踢腳板並完成收邊。',
  },
]
export const trades = ['衛浴工程', '油漆工程', '廚具工程', '木作工程']
export const workers = ['成豐・林師傅', '久安・張師傅', '榮廚・李師傅', '品森・王師傅']
export const chief = '監造・周主任'
export const key = 'punch.apt07.1'
export const serial = (id: number) => '07–0' + (id + 1)
export const dates = Array.from({ length: 17 }, (_, i) => i + 15)
export const format = (date: number) => '10/' + date
export type Status = '待登記' | '待接單' | '改善中' | '待複驗' | '退回改善' | '已通過'
export type Notice = {
  title: string
  criterion: string
  major: boolean
  trade: number
  due: number
  point: number[]
}
export type Entry = {
  day: number
  person: string
  step: string
  body: string
  picture?: number
  point?: number[]
}
export type Issue = Notice & { id: number; status: Status; events: Entry[]; round: number; last: 0 | 1 | 2 }
export type State = { items: Issue[]; day: number; closed: boolean }
export type Change =
  | { type: 'open'; fields: Notice }
  | { type: 'amend'; trade: number; due: number; why: string }
  | { type: 'annotate'; point: number[] }
  | { type: 'take'; trade: number }
  | { type: 'finish'; note: string; trade: number; picture: 1 | 2 }
  | { type: 'return'; why: string; point: number[]; due: number }
  | { type: 'pass'; note: string }
export type Edit = Change & { id: number; version: number }
export type Command = Edit | { type: 'advance' } | { type: 'handover' }
export const index = (id: number) => Number.isInteger(id) && id >= 0 && id < spots.length
const validPoint = (p: number[]) =>
  Array.isArray(p) && p.length === 2 && p.every((x) => Number.isFinite(x) && x >= 0 && x <= 100)
const words = (v: string, max = 150) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
export const ready = (items: Issue[]) => items.length > 0 && items.every((x) => x.status === '已通過')
export const holds = (items: Issue[]) =>
  items.filter((x) => x.status !== '待登記' && x.status !== '已通過' && x.major).length
export const overdue = (x: Issue, day: number) => !['待登記', '已通過'].includes(x.status) && x.due < day
export const status = (x: Issue, day: number) => x.status + (overdue(x, day) ? '・逾期' : '')
export const tone = (x: Issue) =>
  x.status === '已通過'
    ? 'ok'
    : x.status === '待登記'
      ? 'new'
      : x.major
        ? 'stop'
        : x.status === '待複驗'
          ? 'review'
          : 'open'
export function problem(n: Notice, day: number) {
  if (!words(n.title, 48) || !words(n.criterion, 120)) return '請填寫缺失說明及改善標準。'
  if (!validPoint(n.point)) return '請在照片上圈註缺失位置。'
  if (!index(n.trade) || typeof n.major !== 'boolean') return '請確認嚴重度與責任工班。'
  if (!dates.includes(n.due) || n.due < day) return '期限不可早於查驗日。'
  return ''
}
export function blank(): State {
  return {
    day: 15,
    closed: false,
    items: spots.map(({ title, criterion, pin }, id) => ({
      id,
      title,
      criterion,
      trade: id,
      due: 17,
      major: id === 0,
      status: '待登記',
      point: pin,
      events: [],
      round: 0,
      last: 0,
    })),
  }
}
export function apply(s: State, a: Command): State {
  if (s.closed) return s
  const { day } = s
  if (a.type === 'advance') return day < 31 ? { ...s, day: day + 1 } : s
  if (a.type === 'handover') return ready(s.items) ? { ...s, closed: true } : s
  const x = s.items[a.id]
  if (!index(a.id) || !x || x.events.length !== a.version || x.status === '已通過') return s
  function update(
    patch: Partial<Issue>,
    step: string,
    body: string,
    picture?: number,
    point?: number[],
    person = chief,
  ) {
    const entry = { day, person, step, body, picture, point }
    const next = { ...x, ...patch, events: [...x.events, entry] }
    return { ...s, items: s.items.map((t) => (t === x ? next : t)) }
  }
  if (a.type === 'open') {
    if (x.status !== '待登記' || problem(a.fields, day)) return s
    const { title, criterion, trade, due, major, point } = a.fields
    return update(
      { title: title.trim(), criterion: criterion.trim(), major, point, trade, due, status: '待接單' },
      '開立缺失',
      workers[trade] + '，限 ' + format(due) + ' 前改善。',
      0,
      point,
    )
  }
  if (x.status === '待登記') return s
  if (a.type === 'annotate') {
    if (!validPoint(a.point) || x.status === '待複驗' || a.point.every((v, i) => v === x.point[i])) return s
    return update({ point: a.point }, '更新圈註', '已重新標示首驗照片。', 0, a.point)
  }
  if (a.type === 'amend') {
    if (
      !index(a.trade) ||
      !dates.includes(a.due) ||
      a.due < day ||
      !words(a.why) ||
      x.status === '待複驗' ||
      (x.trade === a.trade && x.due === a.due)
    )
      return s
    const { trade, due } = a
    return update(
      { trade, due, status: x.trade === trade ? x.status : '待接單' },
      '調整派工',
      workers[trade] + '，期限 ' + format(due) + '。' + a.why.trim(),
    )
  }
  if (a.type === 'take') {
    if (x.status !== '待接單' || a.trade !== x.trade) return s
    return update(
      { status: '改善中' },
      '工班接單',
      '確認位置與改善標準。',
      undefined,
      undefined,
      workers[a.trade],
    )
  }
  if (a.type === 'finish') {
    if (
      !['改善中', '退回改善'].includes(x.status) ||
      a.trade !== x.trade ||
      !words(a.note) ||
      (a.picture !== 1 && a.picture !== 2)
    )
      return s
    const round = x.round + 1
    return update(
      { round, last: a.picture, status: '待複驗' },
      '第 ' + round + ' 次回報',
      a.note.trim(),
      a.picture,
      undefined,
      workers[a.trade],
    )
  }
  if (x.status !== '待複驗') return s
  if (a.type === 'return') {
    if (!validPoint(a.point) || !words(a.why) || !dates.includes(a.due) || a.due < day) return s
    return update(
      { status: '退回改善', due: a.due },
      '第 ' + x.round + ' 次複驗退回',
      a.why.trim() + '　新期限 ' + format(a.due),
      x.last,
      a.point,
    )
  }
  if (a.type === 'pass' && x.last === 2 && words(a.note)) {
    return update({ status: '已通過' }, '第 ' + x.round + ' 次複驗通過', a.note.trim(), x.last)
  }
  return s
}
export function initial() {
  let state = blank()
  function seed(id: number, c: Change) {
    state = apply(state, { ...c, id, version: state.items[id].events.length })
  }
  for (const id of [0, 1, 2]) {
    const x = state.items[id]
    seed(id, { type: 'open', fields: { ...x, due: [16, 15, 17][id] } })
    if (id === 0) continue
    seed(id, { type: 'take', trade: id })
    seed(id, { type: 'finish', trade: id, picture: 2, note: spots[id].full })
    if (id === 2) seed(id, { type: 'pass', note: '面板無刮痕，已確認顏色與開闔。' })
  }
  return state
}
export function replay(log: Command[]) {
  let state = initial()
  for (const a of log) {
    const next = apply(state, a)
    if (next === state) throw new Error('無效的驗收操作')
    state = next
  }
  return state
}
export function load() {
  try {
    const log: Command[] = JSON.parse(sessionStorage.getItem(key) || '[]')
    if (Array.isArray(log)) return { state: replay(log), log }
  } catch {
    /* fall back to the sample on unavailable storage */
  }
  return { state: initial(), log: [] as Command[] }
}
