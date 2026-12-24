// All amounts are whole NT dollars. Each revision belongs to a single opportunity.
export const owners = ['許若安', '方庭宇', '胡晴'] as const
export type Owner = (typeof owners)[number]
export type Client = { id: string; name: string; sector: string; contact: string; mail: string }
export type Item = { label: string; qty: number; unit: string; price: number; discount: number }
export const catalog: Item[] = [
  ['品牌定位工作坊', '場', 28000],
  ['品牌識別設計', '式', 96000],
  ['應用系統延伸', '項', 8500],
  ['包裝視覺設計', '款', 32000],
  ['包裝刀模打樣', '款', 4500],
  ['形象攝影', '日', 25000],
  ['網站介面設計', '頁', 15000],
  ['通路陳列設計', '組', 36000],
  ['月度設計服務', '月', 48000],
].map(([label, unit, price]) => ({
  label: String(label),
  unit: String(unit),
  price: Number(price),
  qty: 1,
  discount: 0,
}))
type Snapshot = Pick<Client, 'name' | 'contact' | 'mail'>
export type Terms = { items: Item[]; expires: string; delivery: string; deposit: number; note: string }
export type Quote = Terms & {
  revision: number
  client: Snapshot
  title: string
  owner: Owner
  sent?: string
  withdrawn?: boolean
  feedback?: string
}
type Order = {
  id: string
  revision: number
  day: string
  signer: string
  started?: string
  closed?: string
}
export const methods = ['電話', '會議', '寄件', '提案'] as const
export type Task = {
  method: (typeof methods)[number]
  text: string
  owner: Owner
  due: string
  result?: string
}
export type Plan = {
  title: string
  owner: Owner
  close: string
  probability: number
  estimate: number
  brief: string
}
export type Entry = { day: string; by: string; body: string }
export type Deal = Plan & {
  id: string
  client: string
  quotes: Quote[]
  tasks: Task[]
  entries: Entry[]
  lost?: { reason: string; day: string }
  order?: Order
}
export type Studio = { clients: Client[]; deals: Deal[] }
export const money = (n: number) => '$' + n.toLocaleString('en-US')
export const short = (day: string) => day.slice(5).replace('-', '/')
export const quoteID = (d: Deal, q: Quote) =>
  'Q' + d.id.slice(1) + '-' + String(q.revision).padStart(2, '0')
export function today(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function shift(day: string, n: number) {
  const date = new Date(day + 'T12:00:00')
  date.setDate(date.getDate() + n)
  return today(date)
}
const int = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max
const text = (v: string, len: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= len
export const valid = (day: string) => /^\d{4}-\d\d-\d\d$/.test(day) && day === shift(day, 0)
export const lineTotal = (i: Item) => Math.round((i.qty * i.price * (100 - i.discount)) / 100)
export function totals({ items, deposit }: Pick<Terms, 'items' | 'deposit'>) {
  const net = items.reduce((s, i) => s + lineTotal(i), 0)
  const tax = Math.round((net * 5) / 100),
    total = net + tax,
    first = Math.round((total * deposit) / 100)
  return { net, tax, total, first, balance: total - first }
}
export const latest = (d: Deal) => d.quotes.at(-1)
export const live = (d: Deal) => !d.order && !d.lost
export function status(d: Deal, q: Quote, day: string) {
  if (d.order?.revision === q.revision) return '已簽回'
  if (q.feedback) return '退回調整'
  if (q.withdrawn || q.revision !== latest(d)?.revision || d.lost) return '已撤回'
  if (!q.sent) return '草稿'
  if (q.expires < day) return '已過期'
  return '待簽回'
}
export function stage(d: Deal) {
  if (d.order) return '已成交'
  if (d.lost) return '未成交'
  const q = latest(d)
  if (q && !q.withdrawn) return q.sent ? '已報價' : '擬報價'
  return d.tasks.some((t) => t.result) ? '提案中' : '初次接洽'
}
export function income(d: Deal) {
  const q = [...d.quotes].reverse().find((q) => q.sent)
  return q ? totals(q).net : d.estimate
}
export function forecast(deals: Deal[]) {
  const months: Record<
    string,
    { month: string; won: number; open: number; weighted: number; lost: number; rows: Deal[] }
  > = {}
  for (const d of deals) {
    const month = (d.order?.day || d.lost?.day || d.close).slice(0, 7)
    const line = (months[month] ??= { month, won: 0, open: 0, weighted: 0, lost: 0, rows: [] })
    line.rows.push(d)
    const n = income(d)
    if (d.order) line.won += n
    else if (d.lost) line.lost += n
    else {
      line.open += n
      line.weighted += Math.round((n * d.probability) / 100)
    }
  }
  return Object.values(months).sort((a, b) => a.month.localeCompare(b.month))
}
export const nextTask = (d: Deal) =>
  d.tasks.filter((t) => !t.result).sort((a, b) => a.due.localeCompare(b.due))[0]
export type Action =
  | { kind: 'client'; client: Omit<Client, 'id'>; change?: string }
  | { kind: 'deal'; plan: Plan; client: string }
  | { kind: 'edit'; id: string; plan: Plan }
  | { kind: 'task'; id: string; task: Task }
  | { kind: 'finish'; id: string; index: number; result: string }
  | { kind: 'lost'; id: string; reason: string }
  | { kind: 'reopen'; id: string; date: string }
  | { kind: 'draft'; id: string; previous: number }
  | { kind: 'quote'; id: string; revision: number; terms: Terms; send: boolean }
  | { kind: 'return'; id: string; revision: number; feedback: string }
  | { kind: 'sign'; id: string; revision: number; accepted: boolean }
  | { kind: 'start' | 'close'; id: string }
export function issue(terms: Terms, day: string) {
  if (!valid(terms.expires) || terms.expires < day) return '有效期限須為今天或之後。'
  if (!int(terms.deposit, 0, 100)) return '訂金比例須為 0 到 100 的整數。'
  if (!text(terms.delivery, 60) || typeof terms.note !== 'string' || terms.note.length > 160)
    return '請填寫交付條件。'
  if (!Array.isArray(terms.items) || !int(terms.items.length, 1, 20))
    return '每份報價請保留 1 至 20 列。'
  for (const [i, v] of terms.items.entries()) {
    if (!text(v.label, 36) || !text(v.unit, 4)) return '第 ' + (i + 1) + ' 列請填寫項目與單位。'
    if (!int(v.qty, 1, 999) || !int(v.price, 1, 99999999) || !int(v.discount, 0, 99))
      return '第 ' + (i + 1) + ' 列須填整數。數量 1–999、單價 1–99,999,999、折扣 0–99%。'
    if (!lineTotal(v)) return '第 ' + (i + 1) + ' 列折後金額不得低於 1 元。'
  }
  return ''
}
function check(value: unknown, reason: string): asserts value {
  if (!value) throw Error(reason)
}
function validatePlan(p: Plan, day: string) {
  check(
    text(p.title, 36) && text(p.brief, 180) && owners.includes(p.owner),
    '請填寫案名、需求摘要與負責人。',
  )
  check(valid(p.close) && p.close >= day, '預計成交日不可早於今天。')
  check(
    int(p.probability, 1, 99) && int(p.estimate, 1, 99999999),
    '機率須為 1 至 99 的整數，預算上限為 99,999,999 元。',
  )
}

export function apply(before: Studio, a: Action, day: string): Studio {
  check(valid(day), '日期無效')
  const studio = structuredClone(before)
  if (a.kind === 'client') {
    const { name, sector, contact, mail } = a.client
    check(
      text(name, 32) &&
        text(sector, 18) &&
        text(contact, 22) &&
        text(mail, 66) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail),
      '請確認客戶名稱、產業、聯絡窗口與信箱格式。',
    )
    check(
      !studio.clients.some(
        (c) => c.id !== a.change && c.name.trim().toLowerCase() === name.trim().toLowerCase(),
      ),
      '已有同名客戶，可直接從名冊新增商機。',
    )
    const index = studio.clients.findIndex((c) => c.id === a.change)
    const c = {
      id: a.change || 'C' + (31 + studio.clients.length),
      name: name.trim(),
      sector,
      contact,
      mail,
    }
    if (a.change) {
      check(index >= 0, '找不到客戶')
      studio.clients[index] = c
    } else studio.clients.unshift(c)
    return studio
  }
  if (a.kind === 'deal') {
    check(
      studio.clients.some((c) => c.id === a.client),
      '請先建立客戶資料。',
    )
    validatePlan(a.plan, day)
    const { title, close, owner, estimate, probability, brief } = a.plan
    studio.deals.unshift({
      title,
      close,
      owner,
      estimate,
      probability,
      brief,
      client: a.client,
      id: 'P' + (241 + studio.deals.length),
      tasks: [],
      quotes: [],
      entries: [{ day, by: a.plan.owner, body: '建立商機' }],
    })
    return studio
  }
  const d = studio.deals.find((d) => d.id === a.id)
  check(d, '找不到此商機。')
  const c = studio.clients.find((c) => c.id === d.client)!
  const q = latest(d)
  const log = (body: string, by: string = d.owner) => d.entries.unshift({ day, by, body })
  if (a.kind === 'reopen') {
    check(d.lost && !d.order, '只有未成交的商機可以重新開啟。')
    check(valid(a.date) && a.date >= day, '請更新預計成交日。')
    delete d.lost
    d.close = a.date
    log('重新接洽，預計 ' + a.date + ' 成交')
    return studio
  }
  if (a.kind === 'start' || a.kind === 'close') {
    check(d.order && !d.order.closed, '沒有待處理的訂單。')
    if (a.kind === 'start') {
      check(!d.order.started, '已經開始執行。')
      d.order.started = day
      log('訂單 ' + d.order.id + ' 開始執行')
    } else {
      check(d.order.started, '請先開始執行。')
      d.order.closed = day
      log('訂單 ' + d.order.id + ' 已完成交付')
    }
    return studio
  }
  check(live(d), '這筆商機已結案。')
  switch (a.kind) {
    case 'edit': {
      validatePlan(a.plan, day)
      const { title, close, owner, estimate, probability, brief } = a.plan
      Object.assign(d, { title, close, owner, estimate, probability, brief })
      log('更新商機，預計 ' + close + ' 成交，機率 ' + probability + '%')
      break
    }
    case 'task': {
      const { method, text: body, due, owner } = a.task
      check(
        methods.includes(method) && owners.includes(owner) && text(body, 100),
        '請填寫跟進方式、內容與負責人。',
      )
      check(valid(due) && due >= day, '跟進日期不可早於今天。')
      d.tasks.push({ method, text: body, due, owner })
      log('安排' + method + '　' + due + '　' + body, owner)
      break
    }
    case 'finish': {
      const task = d.tasks[a.index]
      check(task && !task.result && text(a.result, 160), '請選擇尚未完成的事項並填寫結果。')
      task.result = a.result
      log('完成' + task.method + '「' + task.text + '」　' + a.result, task.owner)
      break
    }
    case 'lost': {
      check(text(a.reason, 120), '請填寫未成交原因。')
      d.lost = { day, reason: a.reason }
      if (q && !q.feedback) q.withdrawn = true
      d.tasks.filter((t) => !t.result).forEach((t) => (t.result = '案件未成交，停止追蹤'))
      log('未成交　' + a.reason)
      break
    }
    case 'draft': {
      check(a.previous === (q?.revision || 0), '請重新載入最新一版。')
      check(!q || status(d, q, day) !== '草稿', '請直接編輯目前的草稿。')
      if (q && !q.feedback) q.withdrawn = true
      const expires = q && q.expires > day ? q.expires : shift(day, 14)
      const draft: Quote = {
        revision: d.quotes.length + 1,
        owner: d.owner,
        title: d.title,
        client: { ...c },
        expires,
        items: q?.items.map((v) => ({ ...v })) || [
          { label: d.title, qty: 1, price: d.estimate, unit: '式', discount: 0 },
        ],
        deposit: q?.deposit ?? 40,
        delivery: q?.delivery || '收到訂金起 30 個工作天',
        note: q?.note ?? '報價包含兩次提案修訂。尾款於驗收後七日內結清。',
      }
      d.quotes.push(draft)
      log('建立報價草稿 ' + quoteID(d, draft))
      break
    }
    case 'quote': {
      check(
        q && q.revision === a.revision && status(d, q, day) === '草稿',
        '已送出的報價不能覆寫，請另開修訂版。',
      )
      const error = issue(a.terms, day)
      check(!error, error)
      const { items, delivery, expires, deposit, note } = a.terms
      Object.assign(q, {
        items: structuredClone(items),
        delivery,
        expires,
        deposit,
        note,
        title: d.title,
        owner: d.owner,
        client: { ...c },
      })
      if (a.send) {
        q.sent = day
        log('送交 ' + c.contact + '　' + quoteID(d, q) + '　含稅 ' + money(totals(q).total))
      }
      break
    }
    case 'return':
    case 'sign': {
      check(
        q && q.revision === a.revision && status(d, q, day) === '待簽回',
        '這份報價已失效或尚未送出，請確認版本與期限。',
      )
      if (a.kind === 'return') {
        check(text(a.feedback, 160), '請說明需要修改的地方。')
        q.feedback = a.feedback
        log('退回 ' + quoteID(d, q) + '　' + a.feedback, q.client.contact)
      } else {
        check(a.accepted === true, '請先確認報價金額與條款。')
        const id = 'SO-' + (8401 + studio.deals.filter((v) => v.order).length)
        d.order = { id, day, signer: q.client.contact, revision: q.revision }
        d.tasks.filter((t) => !t.result).forEach((t) => (t.result = '已簽回，停止追蹤'))
        log('簽回 ' + quoteID(d, q) + '，成立訂單 ' + id, q.client.contact)
      }
      break
    }
    default:
      throw Error('無法辨識此操作。')
  }
  return studio
}
