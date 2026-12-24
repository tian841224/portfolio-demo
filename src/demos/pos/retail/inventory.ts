import {
  barcode,
  line,
  ticket,
  totals,
  type Product,
  type Line,
  type Ticket,
  type Receipt,
} from '../../../features/pos'
import type { StockItem } from '../admin/data'
import type { Ctx } from '../admin/BackOffice'

function product(
  photo: number,
  name: string,
  price: number,
  color: string,
  category: string,
  stock: number[],
  sizes = ['S', 'M', 'L'],
): Product {
  return { photo, name, price, color, category, stock, variants: sizes.map((s) => [s, 0]) }
}
export const items = [
  product(0, '機能防風外套', 3280, '鈷藍', '外套', [3, 5, 0]),
  product(1, '重磅寬版短袖', 890, '米白', '上衣', [4, 12, 9]),
  product(2, '多口袋工裝褲', 1980, '橄欖綠', '褲款', [0, 2, 1]),
  product(3, '尼龍斜背包', 1280, '黑', '配件', [10], ['F']),
  product(4, '經典棒球帽', 680, '橘', '配件', [3], ['F']),
  product(5, '復古慢跑鞋', 2680, '銀灰', '鞋款', [2, 2, 3], ['25', '26', '27']),
  product(6, '條紋翻領長袖', 1580, '海軍藍', '上衣', [4, 4, 3]),
  product(7, '純棉帆布提袋', 590, '原胚白', '配件', [0], ['F']),
  product(8, '立領鋪棉背心', 2280, '黑', '外套', [2, 3, 1]),
  product(9, '機能防風外套', 3280, '石墨灰', '外套', [1, 3, 2]),
  product(10, '經典棒球帽', 680, '磚紅', '配件', [4], ['F']),
  product(11, '多口袋工裝褲', 1980, '深灰', '褲款', [1, 3, 2]),
]
export const initial = {
  S108: ticket('S108', '門市', [line(items[0], 1, 1), line(items[1], 2, 1), line(items[4])]),
}
export const groups = ['全部', '外套', '上衣', '褲款', '配件', '鞋款']

export type Movement = Ctx['moves'][number]
export const styles = items.slice(0, 9)
export const colors = [
  '#15479c',
  '#e6e2db',
  '#646750',
  '#28282a',
  '#ed6929',
  '#b2b4b8',
  '#16243e',
  '#eee5d1',
  '#222',
  '#383b40',
  '#ac4432',
  '#4a4b4a',
]
export function variants(item: Product) {
  return items.filter((v) => v.name === item.name)
}

export const catalog = items.flatMap((item) =>
  item.variants.map(([size], variant) => {
    const code = barcode(item, variant)
    const stock: StockItem = {
      id: code,
      name: item.name,
      spec: item.color + ' / ' + size,
      unit:
        item.photo === 5
          ? '雙'
          : item.photo === 4 || item.photo === 10
            ? '頂'
            : item.category === '配件'
              ? '個'
              : '件',
      supplier: item.photo === 5 ? '台南鞋業' : item.category === '外套' ? 'OUTLINE 倉儲' : '宏碩成衣',
      cost: Math.round(item.price * 0.45),
      stock: item.stock![variant],
      safety: 2,
    }
    return { code, item, variant, size, stock, warehouse: 3 + ((item.photo * 5 + variant * 7) % 8) }
  }),
)
export type Sku = (typeof catalog)[number]
export const sku = (code: string) => catalog.find((s) => s.code === code)
const codeOf = (l: Line) => barcode(l.item, l.variant)

export type Transfer = {
  id: string
  code: string
  qty: number
  at: string
  by: string
  state: '調貨中' | '已點收' | '已撤回'
  closed?: string
  clerk?: string
}
export type Result = '退貨' | '換貨' | '銷售作廢'
export type Memo = {
  original: string
  reason: string
  type: Result
  pointChange: number
  assigned: number
  sameStyle: boolean
}
export type Adjusted = Ticket & { after?: Memo }
export const memo = (ticket: Ticket) => (ticket as Adjusted).after
function requireState(valid: unknown, msg: string): asserts valid {
  if (!valid) throw Error(msg)
}
const clock = () => new Date().toLocaleString('zh-TW', { hour12: false })
export function inventory(
  orders: Record<string, Ticket>,
  history: Receipt[],
  transfers: Transfer[],
  manual: Movement[],
) {
  const moves: Movement[] = [...manual]
  for (const req of transfers) {
    if (req.state !== '已點收') continue
    const item = sku(req.code)!.stock
    moves.push({
      time: req.closed!,
      item,
      qty: req.qty,
      note: '中山倉調入 #' + req.id,
      kind: '進貨',
      automatic: true,
    })
  }
  const index = Object.fromEntries(
    catalog.map((row) => [row.code, { ...row, count: row.stock.stock, held: 0, transit: 0 }]),
  )
  for (const sale of history)
    for (const l of sale.ticket.lines) {
      const item = index[codeOf(l)].stock
      moves.push({
        time: sale.time,
        item,
        qty: l.qty,
        note: (memo(sale.ticket)?.type ?? '銷售') + ' #' + sale.ticket.number,
        kind: l.item.price < 0 ? '進貨' : '出貨',
        automatic: true,
      })
    }
  for (const req of transfers) {
    if (req.state === '已撤回') continue
    index[req.code].warehouse -= req.qty
    if (req.state === '調貨中') index[req.code].transit += req.qty
  }
  for (const entry of moves)
    index[entry.item.id].count += entry.kind === '進貨' ? entry.qty : -entry.qty
  for (const order of Object.values(orders)) for (const l of order.lines) index[codeOf(l)].held += l.qty
  const left = (item: Product, variant: number, previous?: Line) => {
    const row = index[barcode(item, variant)]
    return row.count - row.held + (previous && codeOf(previous) === row.code ? previous.qty : 0)
  }
  moves.sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
  return { index, left, moves }
}
export type Inventory = ReturnType<typeof inventory>
export function request(
  flow: Inventory,
  list: Transfer[],
  code: string,
  qty: number,
  by: string,
): Transfer[] {
  const source = flow.index[code]
  requireState(
    source && Number.isInteger(qty) && qty > 0 && qty <= source.warehouse,
    '無法調撥，請確認中山倉可用量',
  )
  return [{ id: 'T' + (601 + list.length), code, qty, at: clock(), by, state: '調貨中' }, ...list]
}
export function finish(
  list: Transfer[],
  id: string,
  state: '已點收' | '已撤回',
  clerk: string,
): Transfer[] {
  requireState(list.find((r) => r.id === id)?.state === '調貨中', '這張調貨單已經結束')
  return list.map((row) => (row.id === id ? { ...row, state, clerk, closed: clock() } : row))
}
export function remaining(sale: Receipt, history: Receipt[]) {
  const sold = sale.ticket.lines.filter((l) => l.item.price > 0)
  const back = history.filter((r) => memo(r.ticket)?.original === sale.ticket.number)
  const lines = sold.map((l) => {
    const refunded = back
      .flatMap((row) => row.ticket.lines)
      .filter((v) => v.item.price < 0 && codeOf(v) === codeOf(l))
    return { ...l, max: l.qty - refunded.reduce((sum, v) => sum + v.qty, 0), code: codeOf(l) }
  })
  return { lines, back }
}
export function settlement(
  sale: Receipt,
  history: Receipt[],
  flow: Inventory,
  type: Result,
  reason: string,
  qty: Record<string, number>,
  replacement?: string,
) {
  const { lines, back } = remaining(sale, history)
  const original = sale.ticket.number
  requireState(history.some((r) => r.ticket.number === original) && lines.length, '請選擇原銷售單')
  requireState(type !== '銷售作廢' || (!back.length && !memo(sale.ticket)), '已有退換交易，不可作廢')
  requireState(reason.trim(), '請選擇原因')
  requireState(
    Object.keys(qty).every((code) => lines.some((l) => l.code === code)),
    '品項不在這筆交易',
  )
  const refund: Line[] = []
  const selected: string[] = []
  const before = totals({ ...sale.ticket, lines: lines.map((l) => ({ ...l, qty: l.max })) })
  let gross = before.subtotal
  const net = (n: number) => Math.round((n * (100 - sale.ticket.discount)) / 100)
  // Each partial credit takes exactly its share of the original, whole-dollar discount.
  for (const l of lines) {
    const amount = type === '銷售作廢' ? l.max : (qty[l.code] ?? 0)
    requireState(Number.isInteger(amount) && amount >= 0 && amount <= l.max, '超過尚可退回件數')
    for (let i = 0; i < amount; i++) {
      const price = net(gross - l.item.price) - net(gross)
      gross -= l.item.price
      const last = refund.at(-1)
      if (last && codeOf(last) === l.code && last.item.price === price) last.qty++
      else refund.push(line({ ...l.item, price }, 1, l.variant))
      selected.push(l.code)
    }
  }
  requireState(selected.length, '請選擇退回件數')
  const value = before.total - net(gross)
  const creditPoints =
    memo(sale.ticket)?.assigned ?? Math.floor(before.total / 100) - Math.floor(net(gross) / 100)
  let extra = 0,
    sameStyle = false
  if (type === '換貨') {
    const next = replacement && flow.index[replacement]
    requireState(selected.length === 1, '換貨一次限一件')
    requireState(next && next.code !== selected[0] && next.count > next.held, '請選擇不同且可售的商品')
    sameStyle = next.item.name === sku(selected[0])!.item.name
    extra = sameStyle ? value : next.item.price
    refund.push(line({ ...next.item, price: extra }, 1, next.variant))
  }
  // Equal-style exchanges keep that unit's actual charge and its share of the original rewards.
  const assigned = sameStyle ? creditPoints : Math.floor(extra / 100)
  const pointChange = assigned - creditPoints
  const result: Adjusted = {
    ...ticket('R' + (401 + history.filter((r) => memo(r.ticket)).length), type, refund),
    guests: (type === '換貨' ? 1 : 0) - selected.length,
    note: '#' + original + '　' + reason,
    after: { original, type, reason, pointChange, assigned, sameStyle },
  }
  return { result, total: extra - value, value, extra, pointChange, sameStyle }
}
export function validate(data: Record<string, unknown>) {
  const orders = data.orders as Record<string, Ticket>,
    history = data.history as Receipt[]
  const transfers = data.outTransfers as Transfer[],
    manual = data.outMoves as Movement[]
  if (!Array.isArray(transfers) || !Array.isArray(manual)) return false
  if (new Set(transfers.map((v) => v.id)).size !== transfers.length) return false
  if (
    !transfers.every(
      (t) =>
        sku(t.code) &&
        Number.isInteger(t.qty) &&
        t.qty > 0 &&
        ['調貨中', '已點收', '已撤回'].includes(t.state),
    )
  )
    return false
  if (!manual.every((m) => Number.isInteger(m.qty) && m.qty > 0 && sku(m.item.id) && !m.automatic))
    return false
  if (new Set(history.map((s) => s.ticket.number)).size !== history.length) return false
  if (
    !Object.values(orders).every((order) =>
      order.lines.every((l) => sku(codeOf(l))?.item.price === l.item.price),
    )
  )
    return false
  if (
    !history.every(
      (s) =>
        remaining(s, history).lines.every((l) => l.max >= 0) &&
        s.ticket.lines.every((l) => !!sku(codeOf(l))),
    )
  )
    return false
  const state = inventory(orders, history, transfers, manual)
  return Object.values(state.index).every((s) => s.warehouse >= 0 && s.count >= s.held)
}
