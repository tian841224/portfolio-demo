export const products = [
  { code: 'F110', name: '錐形濾紙', spec: '02 號・100 張 × 24 包' },
  { code: 'M204', name: '白瓷濾杯', spec: '02 號・12 只' },
  { code: 'K305', name: '細口手沖壺', spec: '600 ml・6 把' },
  { code: 'G412', name: '玻璃分享壺', spec: '400 ml・8 只' },
  { code: 'S550', name: '電子秤', spec: '2 kg・10 台' },
  { code: 'T610', name: '密封豆罐', spec: '350 g・12 只' },
]
export const item = (sku: string) => products.find((p) => p.code === sku)!
export type Bin = { id: string; sku: string; start: number; limit: number }
// 由收貨區出發，沿相鄰貨架的端點折返。
export const bins: Bin[] = [
  { id: 'A-01', sku: 'F110', start: 1, limit: 4 },
  { id: 'A-02', sku: 'F110', start: 0, limit: 9 },
  { id: 'A-03', sku: 'M204', start: 6, limit: 10 },
  { id: 'B-03', sku: 'M204', start: 3, limit: 8 },
  { id: 'B-02', sku: 'K305', start: 5, limit: 8 },
  { id: 'B-01', sku: 'K305', start: 4, limit: 9 },
  { id: 'C-01', sku: 'G412', start: 8, limit: 10 },
  { id: 'C-02', sku: 'G412', start: 4, limit: 8 },
  { id: 'C-03', sku: 'S550', start: 7, limit: 9 },
  { id: 'D-03', sku: 'S550', start: 1, limit: 8 },
  { id: 'D-02', sku: 'T610', start: 5, limit: 9 },
  { id: 'D-01', sku: 'T610', start: 8, limit: 10 },
]
export const binById = (id: string) => bins.find((b) => b.id === id)!
export const supply = [
  { id: 'IN-401', sku: 'F110', vendor: '新北紙器', qty: 6, truck: '月台 1' },
  { id: 'IN-402', sku: 'M204', vendor: '石門陶藝', qty: 7, truck: '月台 2' },
  { id: 'IN-403', sku: 'K305', vendor: '祥安金屬', qty: 4, truck: '月台 3' },
]
export const supplyById = (id: string) => supply.find((r) => r.id === id)!
type Line = { sku: string; qty: number }
type Order = { id: string; to: string; store: string; lines: Line[] }
export const orders: Order[] = [
  {
    id: 'SO-701',
    to: '台北・中山',
    store: '島丘咖啡',
    lines: [
      { sku: 'F110', qty: 3 },
      { sku: 'M204', qty: 1 },
    ],
  },
  {
    id: 'SO-702',
    to: '桃園・中壢',
    store: '木石商行',
    lines: [
      { sku: 'F110', qty: 2 },
      { sku: 'K305', qty: 2 },
    ],
  },
  {
    id: 'SO-703',
    to: '竹北・六家',
    store: '深烘選物',
    lines: [
      { sku: 'G412', qty: 2 },
      { sku: 'T610', qty: 3 },
    ],
  },
  {
    id: 'SO-704',
    to: '台中・西區',
    store: '黎明工作室',
    lines: [
      { sku: 'S550', qty: 1 },
      { sku: 'G412', qty: 1 },
    ],
  },
]
export const orderById = (id: string) => orders.find((o) => o.id === id)!
export const box = (id: string) => id.replace('SO', 'BX')
export const reasons = (delta: number) =>
  delta < 0 ? ['破損報廢', '短少', '前次盤點誤記'] : ['移位後已找回', '前次盤點誤記']
export const people = {
  in: '江依庭',
  pick: '張立洋',
  pack: '高紫晴',
  count: '王柏心',
  supervisor: '林世平',
}
type Position = Record<string, number>
export type Allocation = Line & { bin: string; taken: number }
export type Wave = { id: string; orders: string[]; route: Allocation[] }
export type Parcel = { id: string; filled: Position; state: 'open' | 'sealed' | 'shipped' }
export type Audit = {
  id: string
  bin: string
  before: number
  initial?: number
  second?: number
  reason?: string
  state: 'count' | 'recount' | 'approve' | 'done' | 'cancelled'
}
export type RecordRow = {
  time: string
  actor: string
  ref: string
  detail: string
  sku?: string
  bin?: string
  qty?: number
  wave?: string
}
export type Warehouse = {
  shelf: Position
  received: Position
  dock: Position
  waves: Wave[]
  parcels: Record<string, Parcel>
  audits: Audit[]
  log: RecordRow[]
}
export function start(): Warehouse {
  return {
    shelf: Object.fromEntries(bins.map((b) => [b.id, b.start])),
    received: {},
    dock: {},
    waves: [],
    parcels: {},
    audits: [],
    log: [],
  }
}
export const total = (rows: Line[]) => rows.reduce((n, r) => n + r.qty, 0)
export const time = (step: number) => {
  const m = 8 * 60 + 20 + step
  return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}
export const assigned = (s: Warehouse, id: string) => s.waves.find((w) => w.orders.includes(id))
export const active = (s: Warehouse, id: string) =>
  s.audits.find((a) => a.bin === id && a.state !== 'done' && a.state !== 'cancelled')
export const reserved = (s: Warehouse, bin: string) =>
  s.waves
    .flatMap((w) => w.route)
    .filter((r) => r.bin === bin)
    .reduce((n, r) => n + r.qty - r.taken, 0)
export const available = (s: Warehouse, bin: string) =>
  active(s, bin) ? 0 : s.shelf[bin] - reserved(s, bin)
export const room = (s: Warehouse, b: Bin) => (active(s, b.id) ? 0 : b.limit - s.shelf[b.id])
export const free = (s: Warehouse, sku: string) =>
  bins.filter((b) => b.sku === sku).reduce((n, b) => n + room(s, b), 0)
export const waiting = (s: Warehouse, sku: string) =>
  supply.filter((r) => r.sku === sku).reduce((n, r) => n + (s.dock[r.id] ?? 0), 0)
export const picked = (w: Wave) => w.route.reduce((n, r) => n + r.taken, 0)
export const nextStop = (w: Wave) => w.route.find((r) => r.taken < r.qty)
export const packed = (p: Parcel) => Object.values(p.filled).reduce((n, v) => n + v, 0)
export const pending = (s: Warehouse, o: Order) =>
  o.lines.filter((line) => (s.parcels[o.id].filled[line.sku] || 0) < line.qty)
export const ready = (s: Warehouse, id: string) => {
  const wave = assigned(s, id)
  return !!wave && !nextStop(wave)
}

export function inventory(s: Warehouse, sku: string) {
  const own = bins.filter((b) => b.sku === sku)
  const shelf = own.reduce((n, b) => n + s.shelf[b.id], 0)
  const held = own.reduce((n, b) => n + reserved(s, b.id), 0)
  const usable = own.reduce((n, b) => n + available(s, b.id), 0)
  const taken = s.waves
    .flatMap((w) => w.route)
    .filter((r) => r.sku === sku)
    .reduce((n, r) => n + r.taken, 0)
  const parcels = Object.values(s.parcels)
  const shipped = parcels.reduce((n, p) => n + (p.state === 'shipped' ? p.filled[sku] || 0 : 0), 0)
  const packed = parcels.reduce((n, p) => n + (p.state !== 'shipped' ? p.filled[sku] || 0 : 0), 0)
  const cart = taken - packed - shipped
  const dock = waiting(s, sku)
  return {
    shelf,
    held,
    usable,
    shipped,
    packed,
    cart,
    dock,
    physical: shelf + cart + packed + dock,
    locked: shelf - held - usable,
  }
}
function check(ok: unknown, text: string): asserts ok {
  if (!ok) throw new Error(text)
}
export function propose(s: Warehouse, ids: string[]) {
  check(
    ids.length > 0 &&
      new Set(ids).size === ids.length &&
      ids.every((id) => orderById(id) && !s.parcels[id]),
    '請選未分批的出貨單，避免重複預留。',
  )
  const needed: Position = {}
  for (const id of ids)
    for (const line of orderById(id).lines) needed[line.sku] = (needed[line.sku] || 0) + line.qty
  const route: Allocation[] = []
  for (const b of bins) {
    const qty = Math.min(needed[b.sku] || 0, available(s, b.id))
    if (!qty) continue
    route.push({ bin: b.id, sku: b.sku, qty, taken: 0 })
    needed[b.sku] -= qty
  }
  return {
    route,
    short: Object.entries(needed)
      .filter(([, n]) => n > 0)
      .map(([sku, qty]) => ({ sku, qty })),
  }
}

export type Command =
  | { op: 'receive'; ref: string; qty: number; sku: string }
  | { op: 'put'; ref: string; qty: number; bin: string; sku: string }
  | { op: 'wave'; ids: string[] }
  | { op: 'release'; wave: string }
  | { op: 'pick'; wave: string; bin: string; sku: string; qty: number }
  | { op: 'pack' | 'unpack'; ref: string; box: string; sku: string; qty: number }
  | { op: 'seal' | 'open' | 'ship'; ref: string; box: string }
  | { op: 'assign'; bin: string }
  | { op: 'count' | 'recount'; id: string; qty: number; bin: string; sku: string }
  | { op: 'approve'; id: string; reason: string }
  | { op: 'again' | 'cancel'; id: string }

function amount(n: number, max: number, min = 1) {
  check(
    Number.isSafeInteger(n) && n >= min && n <= max,
    '本次數量需為 ' + min + ' 至 ' + max + ' 的整數。',
  )
}

export function apply(before: Warehouse, c: Command) {
  const s = structuredClone(before)
  const write = (actor: string, ref: string, detail: string, fields: Partial<RecordRow> = {}) =>
    s.log.push({ actor, ref, detail, time: time(s.log.length), ...fields })
  switch (c.op) {
    case 'receive':
    case 'put': {
      const r = supplyById(c.ref)
      check(r && r.sku === c.sku, '品號與入貨單不符。')
      const received = s.received[r.id] || 0,
        dock = s.dock[r.id] || 0
      if (c.op === 'receive') {
        check(received < r.qty, '此單已收齊。')
        check(free(s, r.sku) - waiting(s, r.sku) >= c.qty, '空位不足，請先結束盤點或揀貨。')
        amount(c.qty, r.qty - received)
        s.received[r.id] = received + c.qty
        s.dock[r.id] = dock + c.qty
        write(people.in, r.id, '點收至月台', { sku: r.sku, qty: c.qty })
      } else {
        const b = binById(c.bin)
        check(b && b.sku === r.sku && !active(s, b.id), '儲位不符或正在盤點。')
        amount(c.qty, Math.min(dock, room(s, b)))
        s.shelf[b.id] += c.qty
        s.dock[r.id] -= c.qty
        write(people.in, r.id, '月台上架', { sku: r.sku, bin: b.id, qty: c.qty })
      }
      break
    }
    case 'wave': {
      check(Array.isArray(c.ids), '請選擇出貨單。')
      const { route, short } = propose(s, c.ids)
      check(!short.length, '庫存不足，請先完成收貨上架或盤點。')
      const id = 'W-' + (101 + s.log.filter((r) => r.wave && r.ref === r.wave && !r.sku).length)
      s.waves.push({ id, orders: [...c.ids], route })
      for (const key of c.ids) s.parcels[key] = { id: key, filled: {}, state: 'open' }
      write(people.supervisor, id, '建立批次 ' + c.ids.join('、'), { wave: id })
      for (const a of route)
        write(people.supervisor, id, '預留待揀', { sku: a.sku, bin: a.bin, qty: a.qty, wave: id })
      break
    }
    case 'release':
    case 'pick': {
      const w = s.waves.find((w) => w.id === c.wave)
      check(w, '批次不存在或已解除。')
      if (c.op === 'release') {
        check(!picked(w), '已開始揀貨，無法解除批次。')
        for (const id of w.orders) delete s.parcels[id]
        s.waves = s.waves.filter((v) => v !== w)
        for (const a of w.route)
          write(people.supervisor, w.id, '解除預留 ' + w.orders.join('、'), {
            sku: a.sku,
            bin: a.bin,
            qty: a.qty,
            wave: w.id,
          })
        break
      }
      const a = nextStop(w)
      check(a && a.bin === c.bin && a.sku === c.sku, '請核對批次路線、儲位與品號。')
      amount(c.qty, Math.min(s.shelf[a.bin], a.qty - a.taken))
      s.shelf[a.bin] -= c.qty
      a.taken += c.qty
      write(people.pick, w.id, '轉入揀貨車', { sku: a.sku, bin: a.bin, qty: c.qty, wave: w.id })
      break
    }
    case 'pack':
    case 'unpack':
    case 'open':
    case 'seal':
    case 'ship': {
      const p = s.parcels[c.ref],
        w = assigned(s, c.ref)
      check(w && p && ready(s, c.ref) && c.box === box(c.ref), '請先揀完這一批，並核對原單箱號。')
      const o = orderById(c.ref)
      check(p.state !== 'shipped', '此箱已出貨。')
      if (c.op === 'pack' || c.op === 'unpack') {
        const line = o.lines.find((l) => l.sku === c.sku)
        check(line && p.state === 'open', '商品不符，或此箱已封箱。')
        const n = p.filled[c.sku] || 0
        const add = c.op === 'pack'
        amount(c.qty, add ? line.qty - n : n)
        p.filled[c.sku] = n + (add ? c.qty : -c.qty)
        write(people.pack, c.ref, (add ? '裝入 ' : '移出 ') + c.box, {
          wave: w.id,
          sku: c.sku,
          qty: c.qty,
        })
      } else {
        const seal = c.op === 'seal'
        check(p.state === (seal ? 'open' : 'sealed'), '請確認目前封箱狀態。')
        check(!pending(s, o).length, '還有商品未裝入，不能封箱。')
        p.state = seal ? 'sealed' : c.op === 'open' ? 'open' : 'shipped'
        for (const item of o.lines)
          write(
            people.pack,
            c.ref,
            (seal ? '封箱 ' : c.op === 'open' ? '拆封 ' : '交運出庫 ') + c.box,
            { wave: w.id, ...item },
          )
      }
      break
    }
    case 'assign': {
      const b = binById(c.bin)
      check(b && !active(s, b.id) && !reserved(s, b.id), '此儲位正在盤點或有預留，請先完成。')
      check(free(s, b.sku) - room(s, b) >= waiting(s, b.sku), '此格需先上架月台待處理商品。')
      const id = 'CC-' + (31 + s.audits.length)
      s.audits.push({ id, bin: b.id, before: s.shelf[b.id], state: 'count' })
      write(people.supervisor, id, '鎖定儲位，派發盤點', { sku: b.sku, bin: b.id })
      break
    }
    case 'count':
    case 'recount':
    case 'approve':
    case 'again':
    case 'cancel': {
      const a = s.audits.find((t) => t.id === c.id)
      check(a && active(s, a.bin) === a, '盤點已結束。')
      const b = binById(a.bin),
        fields = { sku: b.sku, bin: a.bin }
      if (c.op === 'count' || c.op === 'recount') {
        check(a.state === c.op && c.bin === a.bin && c.sku === b.sku, '請確認盤點階段、儲位與貨號。')
        amount(c.qty, b.limit, 0)
        const first = c.op === 'count'
        if (first) a.initial = c.qty
        else a.second = c.qty
        a.state = c.qty === a.before ? 'done' : first ? 'recount' : 'approve'
        write(
          first ? people.count : people.pick,
          a.id,
          (first ? '初盤' : '複盤') +
            ' ' +
            c.qty +
            ' 箱' +
            (a.state === 'done' ? '，帳實相符' : '，帳實不符'),
          fields,
        )
      } else if (c.op === 'cancel') {
        a.state = 'cancelled'
        write(people.supervisor, a.id, '取消盤點，已解除鎖定', fields)
      } else {
        check(
          a.state === 'approve' && a.second !== undefined && s.shelf[a.bin] === a.before,
          '需先完成複盤。',
        )
        if (c.op === 'again') {
          a.state = 'recount'
          a.second = undefined
          write(people.supervisor, a.id, '退回重新複盤', fields)
        } else {
          check(
            c.op === 'approve' && reasons(a.second - a.before).includes(c.reason),
            '請選擇差異原因。',
          )
          a.state = 'done'
          a.reason = c.reason
          s.shelf[a.bin] = a.second
          write(
            people.supervisor,
            a.id,
            '盤點調整 ' + a.before + ' → ' + a.second + ' 箱・' + a.reason,
            { ...fields, qty: a.second - a.before },
          )
        }
      }
      break
    }
    default:
      throw new Error('不支援的操作')
  }
  return s
}

export function feedback(s: Warehouse, command: Command) {
  const row = s.log.at(-1)!
  const id = row.ref + '　'
  switch (command.op) {
    case 'wave': {
      const wave = s.waves.at(-1)!
      return id + '預留 ' + total(wave.route) + ' 箱 · 共 ' + wave.route.length + ' 個儲位'
    }
    case 'release':
      return id + '已解除批次，預留量已回到可用庫存。'
    case 'ship':
    case 'seal':
    case 'open':
      return id + row.detail + '　共 ' + packed(s.parcels[command.ref]) + ' 箱'
    case 'count':
    case 'recount': {
      const audit = s.audits.find((a) => a.id === command.id)!
      if (audit.state === 'recount') return id + '初盤有差異，已交給' + people.pick + '複盤。'
      if (audit.state === 'approve') return id + '複盤有差異，待主管核准。'
      return id + '帳實相符，已解除鎖定。'
    }
    case 'receive': {
      const remain = supplyById(command.ref).qty - s.received[command.ref]
      return (
        id + '已收 ' + command.qty + ' 箱' + (remain ? '，尚缺 ' + remain + ' 箱。' : '，全數到齊。')
      )
    }
    default:
      return (
        id +
        row.detail +
        (row.bin ? ' ' + row.bin : '') +
        (row.qty != null ? '　' + row.qty + ' 箱' : '')
      )
  }
}
