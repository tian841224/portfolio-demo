export const catalog = [
  { sku: 'PL27', name: '色塊年誌 2027', price: 790, variant: 'A5 ／ 霧金黃', presale: true },
  { sku: 'NB06', name: '山徑筆記本', price: 380, variant: 'B6 ／ 橄欖綠' },
  { sku: 'FP01', name: '六角隨身鋼筆', price: 490, variant: '原色黃銅 ／ F 尖' },
  { sku: 'MT15', name: '單色和紙膠帶', price: 180, variant: '15 mm ／ 朱橙' },
]
export const stores = [
  '葉書門市・台北大安',
  '公園門市・新竹東區',
  '西苑門市・台中西屯',
  '青田門市・台北大安',
]
export const reasons = ['商品有瑕疵', '寄送品項不符', '收到時包裝破損', '改變心意']
export const stages = {
  sent: '配送中',
  store: '已到店',
  done: '已收件',
  missed: '未取退回',
  resent: '已重寄',
  void: '已取消',
}
export const tickets = {
  open: '待受理',
  shipping: '待驗收',
  exchange: '待補寄',
  refund: '待退款',
  done: '已結案',
}
export const money = (n: number) => '$' + n.toLocaleString('zh-TW')
type Stage = keyof typeof stages
type Unit = {
  sku: number
  paid: number
  hold: boolean
  parcel?: string
  ticket?: string
  refund?: string
}
export type Parcel = {
  id: string
  ids: number[]
  dest: string
  stage: Stage
  origin?: string
  date: string
}
export type Ticket = {
  id: string
  ids: number[]
  kind: '換貨' | '退貨'
  parcel: string
  reason: string
  stage: keyof typeof tickets
}
export type Grant = {
  id: string
  ids: number[]
  origin: string
  freight: number
  value: number
  attempts: number
  done: boolean
}
export type Order = {
  id: string
  buyer: string
  dest: string
  home: boolean
  discount: number
  freight: number
  units: Unit[]
  parcels: Parcel[]
  tickets: Ticket[]
  grants: Grant[]
  history: { date: string; message: string; internal: boolean }[]
  clock: number
}
export type Cmd =
  | { type: 'receive'; qty: number }
  | { type: 'ship'; counts: number[] }
  | { type: 'cancel'; counts: number[] }
  | { type: 'step'; parcel: string; to: 'store' | 'done' | 'missed' }
  | { type: 'resend'; parcel: string; dest: string }
  | { type: 'void'; parcel: string }
  | { type: 'claim'; parcel: string; sku: number; qty: number; kind: Ticket['kind']; reason: string }
  | { type: 'withdraw' | 'accept' | 'inspect' | 'replace'; ticket: string }
  | { type: 'refund'; grant: string; fail: boolean }
export type Action = { id: string; revision: number; cmd: Cmd }
export function group(order: Order, ids: number[]) {
  return catalog.flatMap((item, sku) => {
    const part = ids.filter((id) => order.units[id].sku === sku)
    return part.length
      ? [{ ...item, index: sku, ids: part, count: part.length, paid: net(order, part) }]
      : []
  })
}
export const net = (order: Order, ids: number[]) => ids.reduce((s, id) => s + order.units[id].paid, 0)
export const whole = (o: Order) => o.units.map((_, i) => i)
export const pending = (o: Order) => whole(o).filter((i) => !o.units[i].refund && !o.units[i].parcel)
export const available = (o: Order) => pending(o).filter((i) => !o.units[i].hold)
export const held = (o: Order) => pending(o).filter((i) => o.units[i].hold)
export const inHand = (o: Order, p: Parcel) =>
  p.stage === 'done'
    ? p.ids.filter((i) => o.units[i].parcel === p.id && !o.units[i].ticket && !o.units[i].refund)
    : []
export function balance(o: Order) {
  const goods = net(o, whole(o)) + o.discount
  const paid = goods + o.freight - o.discount
  const refunded = o.grants.reduce((sum, r) => sum + (r.done ? r.value : 0), 0)
  const due = o.grants.reduce((sum, r) => sum + (!r.done ? r.value : 0), 0)
  return { goods, paid, refunded, due, retained: paid - refunded }
}
export const parcel = (o: Order, id: string) => o.parcels.find((p) => p.id === id)
export function countsOf(o: Order, ids: number[]) {
  return catalog.map((_, sku) => ids.filter((id) => o.units[id].sku === sku).length)
}
function valid(condition: unknown): asserts condition {
  if (!condition) throw new Error('資料已更新或件數超過可處理數量。請重新核對訂單。')
}
function take(o: Order, ids: number[], sku: number, qty: number) {
  const list = ids.filter((i) => o.units[i].sku === sku)
  valid(Number.isInteger(qty) && qty > 0 && qty <= list.length)
  return list.slice(0, qty)
}
export function picked(o: Order, ids: number[], counts: number[]) {
  valid(Array.isArray(counts) && counts.length === catalog.length)
  const set = catalog.flatMap((_, sku) => (counts[sku] === 0 ? [] : take(o, ids, sku, counts[sku])))
  valid(set.length)
  return set
}
export function freightIfFinal(o: Order, ids: number[]) {
  return o.units.every((item, i) => item.refund || ids.includes(i)) ? o.freight : 0
}
const two = (n: number) => String(n).padStart(2, '0')
function stamp(o: Order) {
  const d = new Date(o.clock)
  return (
    two(d.getUTCMonth() + 1) +
    '/' +
    two(d.getUTCDate()) +
    ' ' +
    two(d.getUTCHours()) +
    ':' +
    two(d.getUTCMinutes())
  )
}
function log(o: Order, message: string, internal = false) {
  o.history.push({ date: stamp(o), message, internal })
}
function batch(o: Order, ids: number[], dest: string, origin?: string) {
  const id = 'PK' + o.id.slice(-4) + two(o.parcels.length + 1)
  o.parcels.push({ id, ids, dest, stage: 'sent', origin, date: stamp(o) })
  for (const index of ids) {
    const u = o.units[index]
    u.parcel = id
    delete u.ticket
  }
  log(o, (origin ? '由 ' + origin + ' 補寄' : '交寄') + ' ' + id + ' · ' + ids.length + ' 件 · ' + dest)
}
function grant(o: Order, ids: number[], origin: string) {
  valid(ids.length && !ids.some((i) => o.units[i].refund))
  const freight = freightIfFinal(o, ids)
  const value = net(o, ids) + freight
  const id = 'RF' + o.id.slice(-4) + two(o.grants.length + 1)
  for (const i of ids) o.units[i].refund = id
  o.grants.push({ id, ids, origin, freight, value, done: false, attempts: 0 })
  log(
    o,
    origin +
      ' · 核准退款 ' +
      money(value) +
      (freight ? '（含原運費 ' + money(freight) + '）' : '') +
      ' · ' +
      id,
  )
}
export function processOrder(order: Order, cmd: Cmd): Order {
  const o: Order = JSON.parse(JSON.stringify(order))
  o.clock += 5 * 60000
  switch (cmd.type) {
    case 'receive': {
      const ids = take(o, held(o), 0, cmd.qty)
      o.clock = Math.max(o.clock, Date.UTC(2026, 10, 18, 10))
      for (const i of ids) o.units[i].hold = false
      log(o, '預購年誌到貨 · ' + ids.length + ' 件')
      break
    }
    case 'ship': {
      batch(o, picked(o, available(o), cmd.counts), o.dest)
      break
    }
    case 'cancel': {
      const ids = picked(o, pending(o), cmd.counts)
      grant(o, ids, '取消未寄商品')
      break
    }
    case 'step': {
      const p = parcel(o, cmd.parcel)
      valid(p)
      valid(
        o.home
          ? p.stage === 'sent' && cmd.to === 'done'
          : (p.stage === 'sent' && cmd.to === 'store') ||
              (p.stage === 'store' && (cmd.to === 'done' || cmd.to === 'missed')),
      )
      p.stage = cmd.to
      o.clock += (cmd.to === 'missed' ? 8 : 1) * 86400000
      log(o, p.id + ' · ' + stages[p.stage] + ' · ' + p.dest)
      break
    }
    case 'resend':
    case 'void': {
      const p = parcel(o, cmd.parcel)
      valid(p?.stage === 'missed')
      if (cmd.type === 'void') {
        p.stage = 'void'
        grant(o, p.ids, p.id + ' 未取取消')
      } else {
        valid(stores.includes(cmd.dest))
        p.stage = 'resent'
        batch(o, p.ids, cmd.dest, p.id)
      }
      break
    }
    case 'claim': {
      const p = parcel(o, cmd.parcel)
      valid(p && reasons.includes(cmd.reason) && (cmd.kind === '換貨' || cmd.kind === '退貨'))
      const ids = take(o, inHand(o, p), cmd.sku, cmd.qty)
      const id = 'RT' + o.id.slice(-4) + two(o.tickets.length + 1)
      o.tickets.push({ id, ids, kind: cmd.kind, parcel: p.id, stage: 'open', reason: cmd.reason })
      for (const i of ids) o.units[i].ticket = id
      log(
        o,
        id +
          ' · 申請' +
          cmd.kind +
          ' · ' +
          catalog[cmd.sku].name +
          ' × ' +
          ids.length +
          ' · ' +
          cmd.reason,
      )
      break
    }
    case 'withdraw':
    case 'accept':
    case 'inspect':
    case 'replace': {
      const t = o.tickets.find((t) => t.id === cmd.ticket)
      valid(t)
      if (cmd.type === 'withdraw') {
        valid(t.stage === 'open')
        for (const i of t.ids) delete o.units[i].ticket
        t.stage = 'done'
        log(o, t.id + ' · 顧客撤回申請')
      } else if (cmd.type === 'accept') {
        valid(t.stage === 'open')
        t.stage = 'shipping'
        log(o, t.id + ' · 已受理' + t.kind + '，安排宅配到府收回')
      } else if (cmd.type === 'inspect') {
        valid(t.stage === 'shipping')
        o.clock += 2 * 86400000
        t.stage = t.kind === '退貨' ? 'refund' : 'exchange'
        log(o, t.id + ' · 退回商品已驗收 · ' + t.ids.length + ' 件')
        if (t.stage === 'refund') grant(o, t.ids, t.id)
      } else {
        valid(t.stage === 'exchange')
        t.stage = 'done'
        batch(o, t.ids, parcel(o, t.parcel)!.dest, t.id)
      }
      break
    }
    case 'refund': {
      const g = o.grants.find((g) => g.id === cmd.grant)
      valid(g && !g.done && typeof cmd.fail === 'boolean')
      g.attempts++
      if (cmd.fail) log(o, g.id + ' · 第 ' + g.attempts + ' 次刷退失敗，金流未回應', true)
      else {
        g.done = true
        const t = o.tickets.find((t) => t.id === g.origin)
        if (t) t.stage = 'done'
        log(o, g.id + ' · 原卡已退款 ' + money(g.value))
      }
      break
    }
    default:
      throw new Error('找不到操作')
  }
  return o
}
export function apply(list: Order[], action: Action) {
  const o = list.find((o) => o.id === action.id)
  valid(o && o.history.length === action.revision)
  return list.map((order) => (o === order ? processOrder(order, action.cmd) : order))
}
export const filters = [
  '全部',
  '待出貨',
  '預購中',
  '配送中',
  '未取退回',
  '退換貨',
  '待退款',
  '結案',
] as const
export type Filter = (typeof filters)[number]
export function tags(o: Order): Filter[] {
  const tags: Filter[] = []
  if (o.grants.some((g) => !g.done)) tags.push('待退款')
  if (o.parcels.some((p) => p.stage === 'missed')) tags.push('未取退回')
  if (o.tickets.some((t) => ['open', 'shipping', 'exchange'].includes(t.stage))) tags.push('退換貨')
  if (available(o).length) tags.push('待出貨')
  if (held(o).length) tags.push('預購中')
  if (o.parcels.some((p) => ['sent', 'store'].includes(p.stage))) tags.push('配送中')
  return tags.length ? tags : ['結案']
}
export function current(o: Order) {
  const status = tags(o)[0]
  if (status === '待退款' && o.grants.some((g) => !g.done && g.attempts)) return '刷退失敗'
  if (status === '退換貨')
    return tickets[o.tickets.find((t) => ['open', 'shipping', 'exchange'].includes(t.stage))!.stage]
  if (status === '待出貨' && o.parcels.length) return '部分出貨'
  if (status === '配送中' && o.parcels.some((p) => p.stage === 'store')) return '待取件'
  if (status === '結案') return balance(o).retained === 0 ? '全額已退' : '已完成'
  return status
}
export function search(list: Order[], filter: Filter, q: string) {
  const normalize = (s: string) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s-]+/g, '')
  return list.filter(
    (o) =>
      (filter === '全部' || tags(o).includes(filter)) &&
      normalize(
        [
          o.id,
          o.buyer,
          o.dest,
          ...o.units.map((u) => catalog[u.sku].name + catalog[u.sku].sku),
          ...o.parcels.map((p) => p.id + p.dest),
          ...o.tickets.map((t) => t.id),
          ...o.grants.map((g) => g.id),
        ].join(' '),
      ).includes(normalize(q)),
  )
}
function order(no: number, buyer: string, dest: string, skus: number[], discount: number): Order {
  // Round cumulative shares. Even two identical units can differ by one dollar.
  const total = skus.reduce((s, i) => s + catalog[i].price, 0)
  let gross = 0,
    allocated = 0
  const units = skus.map((sku) => {
    const item = catalog[sku]
    gross += item.price
    const share = Math.round((gross * discount) / total) - allocated
    allocated += share
    return { sku, hold: !!item.presale, paid: item.price - share }
  })
  const home = !stores.includes(dest)
  const o: Order = {
    id: 'P-' + no,
    buyer,
    dest,
    home,
    units,
    freight: home ? 100 : 60,
    discount,
    history: [],
    tickets: [],
    grants: [],
    parcels: [],
    clock: Date.UTC(2026, 10, 14 - (1086 - no) - (no === 1085 ? 8 : 0), 10, 13 + (no % 37)),
  }
  log(o, '信用卡付款完成 · ' + money(balance(o).paid))
  return o
}
export function initial(): Order[] {
  const sent = (o: Order) => processOrder(o, { type: 'ship', counts: countsOf(o, available(o)) })
  const step = (o: Order, to: 'done' | 'store' | 'missed') =>
    processOrder(o, { type: 'step', parcel: o.parcels[0].id, to })
  const claimed = (o: Order, kind: Ticket['kind']) =>
    processOrder(o, {
      type: 'claim',
      parcel: o.parcels[0].id,
      sku: o.units[0].sku,
      qty: 1,
      kind,
      reason: reasons[0],
    })
  const mixed = order(1086, '宋宜庭', stores[0], [0, 1, 1, 2, 3, 3], 185)
  const missed = step(step(sent(order(1085, '蔡佳玲', stores[1], [1, 3], 50)), 'store'), 'missed')
  const replacement = claimed(
    step(sent(order(1084, '曾明皓', '宅配・嘉義市東區', [2, 2], 98)), 'done'),
    '換貨',
  )
  const ready = sent(order(1083, '江子晴', stores[2], [1, 2, 0], 125))
  const refund = claimed(
    step(sent(order(1082, '林向辰', '宅配・宜蘭市', [1, 1, 1, 3], 179)), 'done'),
    '退貨',
  )
  const ticket = refund.tickets[0].id
  const checked = processOrder(processOrder(refund, { type: 'accept', ticket }), {
    type: 'inspect',
    ticket,
  })
  const retry = processOrder(checked, { type: 'refund', grant: checked.grants[0].id, fail: true })
  const arrived = step(sent(order(1081, '黃雅文', stores[3], [3, 2, 3], 35)), 'store')
  const waiting = order(1080, '侯威廷', '宅配・台南市北區', [0, 0], 200)
  const completed = step(sent(order(1079, '姚予寧', '宅配・新北市板橋區', [1, 2, 3], 75)), 'done')
  return [mixed, missed, replacement, ready, retry, arrived, waiting, completed]
}
