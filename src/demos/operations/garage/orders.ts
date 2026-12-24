import c0 from './copper-0.webp'
import c1 from './copper-1.webp'
import c2 from './copper-2.webp'
import n0 from './navy-0.webp'
import n1 from './navy-1.webp'
import n2 from './navy-2.webp'
import p0 from './part-0.webp'
import p1 from './part-1.webp'
import p2 from './part-2.webp'
import p3 from './part-3.webp'
import p4 from './part-4.webp'
import p5 from './part-5.webp'
export const vehicles = [
  {
    plate: 'LUA-0527',
    name: '銅橙掀背',
    year: 2019,
    engine: '1.5 L',
    photos: [c0, c1, c2],
    last: 47215,
    prior: '2025/12/08　定期保養、雨刷更換',
    paid: 2480,
  },
  {
    plate: 'LUA-6813',
    name: '深藍旅行車',
    year: 2018,
    engine: '2.0 L',
    photos: [n0, n1, n2],
    last: 82113,
    prior: '2026/03/11　冷氣濾網更換、輪胎對調',
    paid: 1390,
  },
]
export const catalog = [
  {
    name: '引擎定期保養',
    part: '機油 4L 與濾芯套組',
    code: 'OL-04',
    qty: 1,
    unit: '組',
    cost: 1560,
    minutes: 30,
    cover: '施工 30 天',
    stock: 3,
    photo: p0,
    reason: '依本次進場里程安排例行更換。',
  },
  {
    name: '前煞車來令片更換',
    part: '前輪來令片組',
    code: 'BP-21',
    qty: 1,
    unit: '組',
    cost: 2150,
    minutes: 60,
    cover: '施工 90 天',
    stock: 0,
    photo: p1,
    reason: '檢查時發現前輪來令片磨耗，建議更換整組。',
  },
  {
    name: '空調濾網更換',
    part: '活性碳濾網',
    code: 'AC-10',
    qty: 1,
    unit: '片',
    cost: 650,
    minutes: 15,
    cover: '施工 30 天',
    stock: 1,
    photo: p2,
    reason: '拆檢時見濾網積塵與落葉。',
  },
  {
    name: '啟動電瓶更換',
    part: '12V 免加水電瓶',
    code: 'BT-12',
    qty: 1,
    unit: '顆',
    cost: 3100,
    minutes: 30,
    cover: '零件 12 個月',
    stock: 2,
    photo: p3,
    reason: '本次電瓶測試結果低於參考值。',
  },
  {
    name: '前擋雨刷更新',
    part: '無骨雨刷',
    code: 'WP-02',
    qty: 2,
    unit: '支',
    cost: 340,
    minutes: 15,
    cover: '施工 30 天',
    stock: 4,
    photo: p4,
    reason: '試刷時前擋玻璃留下兩道水痕。',
  },
  {
    name: '前輪更新與平衡',
    part: '前輪輪胎',
    code: 'TY-16',
    qty: 2,
    unit: '條',
    cost: 2450,
    minutes: 45,
    cover: '零件 6 個月',
    stock: 1,
    photo: p5,
    reason: '前輪兩側胎面不均，建議成對更換。',
  },
]
export const views = ['俯視', '左車側', '右車側']
export const marks = ['刮痕', '凹痕', '掉漆', '裂痕']
export const bays = ['A1・陳師傅', 'A2・蔡師傅']
export const causes = ['裝配定位需重做', '測試紀錄不完整', '功能測試未通過']
export const methods = ['刷卡', '現金', '轉帳']
export const slots = ['14:30', '15:30', '16:30', '17:30', '18:30', '明日 10:30', '明日 15:30']
export const storage = 'luan.orders.1'
export const cash = (n: number) => '$' + n.toLocaleString('en-US')
export const price = (n: number) => {
  const item = catalog[n]
  return item.cost * item.qty + item.minutes * 20
}
export const serial = (id: number) => 'RO–' + String(id + 1470)
export const statuses = {
  pending: '待車主回覆',
  rejected: '不同意',
  parts: '待料',
  ordered: '已叫料',
  ready: '已備料',
  working: '施工中',
  review: '待覆核',
  returned: '退回重作',
  done: '覆核通過',
}
export type Mark = { view: number; x: number; y: number; kind: number }
export type Intake = { km: string; fuel: number; due: string; note: string }
export type Line = {
  id: number
  batch: number
  status: keyof typeof statuses
  choice: 'yes' | 'no' | null
  reserved: number
  used: number
  bay: number
  issues: string[]
}
export type Job = {
  id: number
  car: number
  minimum: number
  intake: Intake
  marks: Mark[]
  received: boolean
  draft: number[]
  lines: Line[]
  billed: boolean
  payments: { method: number; amount: number }[]
  delivered: boolean
  log: string[]
}
export type Shop = { jobs: Job[]; stock: number[] }
type LineAction = { part: number } & (
  | { type: 'toggle' | 'order' | 'arrive' | 'complete' | 'pass' }
  | { type: 'decide'; choice: Line['choice'] }
  | { type: 'start'; bay: number }
  | { type: 'fail'; reason: number }
)
export type Action = { job: number } & (
  | LineAction
  | { type: 'edit'; intake: Intake }
  | { type: 'mark'; mark: Mark }
  | { type: 'remove'; index: number }
  | { type: 'receive' | 'send' | 'accept' | 'invoice' | 'deliver' | 'return' }
  | { type: 'pay'; method: number; amount: number; index: number }
)
export const valid = (n: number, length: number) => Number.isInteger(n) && n >= 0 && n < length
export const approved = (l: Line) => !['pending', 'rejected'].includes(l.status)
export const total = (ids: number[]) => ids.reduce((sum, i) => sum + price(i), 0)
export const cost = (job: Job) => total(job.lines.filter(approved).map((l) => l.id))
export const paid = (job: Job) => job.payments.reduce((sum, p) => sum + p.amount, 0)
export const batch = (job: Job) => job.lines.at(-1)?.batch ?? 0
export const fromId = (s: Shop, id: number) => s.jobs.find((j) => j.id === id)
export const available = (s: Shop, part: number) =>
  s.stock[part] - s.jobs.reduce((n, j) => n + (j.lines.find((l) => l.id === part)?.reserved ?? 0), 0)
export const usingBay = (s: Shop, bay: number) =>
  s.jobs.find((j) => j.lines.some((l) => l.status === 'working' && l.bay === bay))
export const byPlate = (s: Shop, car: number) => s.jobs.filter((j) => j.car === car).reverse()
export const current = (j: Job) =>
  !j.received
    ? '待接車'
    : j.delivered
      ? '已交車'
      : j.billed
        ? paid(j) === cost(j)
          ? '待交車'
          : '待收款'
        : !j.lines.length
          ? '待估價'
          : j.lines.some((l) => l.status === 'working')
            ? '施工中'
            : j.lines.some((l) => l.status === 'pending')
              ? '待授權'
              : invoiceBlock(j)
                ? '維修中'
                : '待結帳'
export const intakeProblem = (v: Intake, minimum: number) =>
  !/^\d{1,7}$/.test(v.km) || Number(v.km) < minimum
    ? '進場里程不可低於上次 ' + minimum.toLocaleString('en-US') + ' km。'
    : !v.note.trim()
      ? '請記下車主描述或保養需求。'
      : ''
export function invoiceBlock(j: Job) {
  if (!j.lines.length || j.draft.length) return '仍有估價草稿，請先發送或取消草稿項目。'
  if (j.lines.some((l) => l.status === 'pending')) return '仍有項目等候車主答覆。'
  if (j.lines.some((l) => approved(l) && (l.status !== 'done' || l.used !== catalog[l.id].qty)))
    return '已授權的項目均須完工並通過覆核。'
  return ''
}
function newJob(car: number, id: number, prior?: Job): Job {
  const minimum = prior ? Number(prior.intake.km) : vehicles[car].last
  const intake = {
    km: String(prior ? minimum + 5000 : car === 0 ? 53280 : 86672),
    fuel: car === 0 ? 5 : 3,
    due: slots[3],
    note: prior
      ? '例行保養'
      : car === 0
        ? '定期保養，低速煞車偶爾有尖聲，請一併檢查。'
        : '冷氣風量變小，請檢查濾網與電瓶。',
  }
  return {
    id,
    car,
    minimum,
    intake,
    marks: prior
      ? []
      : car === 0
        ? [
            { view: 0, x: 18, y: 69, kind: 0 },
            { view: 1, x: 66, y: 60, kind: 1 },
          ]
        : [{ view: 2, x: 52, y: 59, kind: 2 }],
    received: false,
    draft: car === 0 ? [0, 1, 2] : [2, 3],
    lines: [],
    billed: false,
    payments: [],
    delivered: false,
    log: [],
  }
}
export const initial = (): Shop => ({
  jobs: [newJob(0, 1), newJob(1, 2)],
  stock: catalog.map((p) => p.stock),
})
export function run(s: Shop, a: Action): Shop {
  const job = fromId(s, a.job)
  if (!job) return s
  const j = job
  function save(patch: Partial<Job>, event?: string, stock = s.stock): Shop {
    const next = { ...j, ...patch, log: event ? [...j.log, event] : j.log }
    return { stock, jobs: s.jobs.map((item) => (item.id === j.id ? next : item)) }
  }
  if (a.type === 'return' && j.delivered && byPlate(s, j.car)[0] === j)
    return { ...s, jobs: [...s.jobs, newJob(j.car, s.jobs.length + 1, j)] }
  if (j.delivered) return s
  if (!j.received) {
    if (a.type === 'edit') {
      const x = a.intake
      if (
        typeof x.km !== 'string' ||
        x.km.length > 7 ||
        typeof x.note !== 'string' ||
        x.note.length > 150 ||
        !valid(x.fuel, 9) ||
        !slots.includes(x.due)
      )
        return s
      return save({ intake: x })
    }
    if (a.type === 'mark') {
      const m = a.mark
      if (
        !valid(m.kind, marks.length) ||
        !valid(m.view, views.length) ||
        !valid(m.x, 101) ||
        !valid(m.y, 101) ||
        j.marks.length >= 16
      )
        return s
      return save({ marks: [...j.marks, m] })
    }
    if (a.type === 'remove' && valid(a.index, j.marks.length))
      return save({ marks: j.marks.filter((_, i) => i !== a.index) })
    if (a.type === 'receive' && !intakeProblem(j.intake, j.minimum))
      return save({ received: true }, '接車 · ' + j.intake.km + ' km，外觀 ' + j.marks.length + ' 處')
    return s
  }
  if (j.billed) {
    const due = cost(j) - paid(j)
    if (
      a.type === 'pay' &&
      a.index === j.payments.length &&
      valid(a.method, methods.length) &&
      Number.isInteger(a.amount) &&
      a.amount > 0 &&
      a.amount <= due
    )
      return save(
        { payments: [...j.payments, { method: a.method, amount: a.amount }] },
        methods[a.method] + ' 收款 ' + cash(a.amount),
      )
    if (a.type === 'deliver' && due === 0) return save({ delivered: true }, '車主已取車 · 帳款結清')
    return s
  }
  if (a.type === 'send' && j.draft.length) {
    const n = batch(j) + 1
    const lines: Line[] = j.draft.map((id) => ({
      id,
      batch: n,
      status: 'pending',
      choice: null,
      reserved: 0,
      used: 0,
      bay: -1,
      issues: [],
    }))
    return save(
      { draft: [], lines: [...j.lines, ...lines] },
      '發出第 ' +
        n +
        ' 批估價 · ' +
        j.draft.map((id) => catalog[id].name).join('、') +
        ' ' +
        cash(total(j.draft)),
    )
  }
  if (a.type === 'accept') {
    const answers: string[] = []
    const lines: Line[] = j.lines.map((l) => {
      if (l.status !== 'pending' || !l.choice) return l
      const item = catalog[l.id]
      answers.push((l.choice === 'yes' ? '同意 ' : '不同意 ') + item.name)
      if (l.choice === 'no') return { ...l, status: 'rejected', choice: null }
      // A service appears at most once on a job. Committed stock remains
      // on the shelf until that specific line actually starts.
      const reserved = Math.min(item.qty, available(s, l.id))
      return { ...l, reserved, choice: null, status: reserved === item.qty ? 'ready' : 'parts' }
    })
    return answers.length ? save({ lines }, '車主回覆 · ' + answers.join('、')) : s
  }
  if (a.type === 'invoice' && !invoiceBlock(j)) return save({ billed: true }, '核定帳單 ' + cash(cost(j)))
  if (!('part' in a) || !valid(a.part, catalog.length)) return s
  const i = a.part
  const item = catalog[i]
  const line = j.lines.find((l) => l.id === i)
  if (a.type === 'toggle' && !line)
    return save({ draft: j.draft.includes(i) ? j.draft.filter((k) => k !== i) : [...j.draft, i] })
  if (!line) return s
  const l = line
  function change(patch: Partial<Line>, event?: string, qty = 0) {
    const stock = qty ? s.stock.map((n, index) => (index === i ? n + qty : n)) : s.stock
    return save(
      { lines: j.lines.map((row) => (row === l ? { ...l, ...patch } : row)) },
      event && item.name + ' · ' + event,
      stock,
    )
  }
  if (a.type === 'decide' && l.status === 'pending' && ['yes', 'no', null].includes(a.choice))
    return change({ choice: a.choice })
  const missing = item.qty - l.reserved
  if (a.type === 'order' && l.status === 'parts')
    return change({ status: 'ordered' }, '叫料 ' + missing + item.unit)
  if (a.type === 'arrive' && l.status === 'ordered')
    return change({ status: 'ready', reserved: item.qty }, '入庫 ' + missing + item.unit, missing)
  if (
    a.type === 'start' &&
    valid(a.bay, bays.length) &&
    !usingBay(s, a.bay) &&
    !j.lines.some((t) => t.status === 'working')
  ) {
    if (l.status === 'ready' && l.reserved === item.qty && s.stock[i] >= item.qty)
      return change(
        { status: 'working', reserved: 0, used: item.qty, bay: a.bay },
        bays[a.bay] + ' 領料 ' + item.qty + item.unit,
        -item.qty,
      )
    if (l.status === 'returned')
      return change({ status: 'working', bay: a.bay }, bays[a.bay] + ' 重作，不再領料')
  }
  if (a.type === 'complete' && l.status === 'working')
    return change({ status: 'review' }, '完工送驗，釋放工位')
  if (a.type === 'fail' && l.status === 'review' && valid(a.reason, causes.length))
    return change(
      { status: 'returned', issues: [...l.issues, causes[a.reason]] },
      '退回 · ' + causes[a.reason],
    )
  if (a.type === 'pass' && l.status === 'review') return change({ status: 'done' }, '覆核通過')
  return s
}
export type Model = { shop: Shop; log: Action[] }
export const fresh = (): Model => ({ shop: initial(), log: [] })
export function load(): Model {
  try {
    const log: Action[] = JSON.parse(sessionStorage.getItem(storage) ?? '[]')
    if (!Array.isArray(log)) return fresh()
    let shop = initial()
    for (const action of log) {
      const next = run(shop, action)
      if (next === shop) return fresh()
      shop = next
    }
    return { shop, log }
  } catch {
    return fresh()
  }
}
export function dispatch(m: Model, a: Action): Model {
  const shop = run(m.shop, a)
  if (shop === m.shop) return m
  const last = m.log.at(-1)
  const merge = a.type === 'edit' && last?.type === 'edit' && last.job === a.job
  return { shop, log: [...(merge ? m.log.slice(0, -1) : m.log), a] }
}
