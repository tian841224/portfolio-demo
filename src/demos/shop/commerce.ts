import type { Product } from './products.ts'

export const money = (n: number) => 'NT$' + n.toLocaleString('en-US')
export type Line = { item: Product; variant: number; qty: number }
export const lineId = (line: Line) => line.item.id + '-' + line.variant
export const lineAmount = (line: Line) => line.item.variants[line.variant].price * line.qty

export const delivery = {
  home: {
    label: '宅配到府',
    fee: 100,
    eta: '2–3 個工作天',
    places: ['台北市大安區示範路 8 號', '台中市西區日光巷 15 號 3 樓'],
  },
  store: { label: '門市取貨', fee: 0, eta: '1–2 個工作天', places: ['台北信義店', '台中草悟店', '高雄港灣店'] },
}
export const methods = { card: '信用卡 •••• 4242', cash: '取貨付款', decline: '測試卡 •••• 0002（模擬拒付）' }
export const recipients = ['林小安　0900-000-001', '許小夏　0900-000-002']
export const freeAt = 2000
export const coupon = 'DEMO10'

export interface Checkout {
  shipping: keyof typeof delivery
  place: number
  recipient: number
  method: keyof typeof methods
  wrapping?: string
  message?: string
  departure?: string
}
export const initial: Checkout = { shipping: 'home', place: 0, recipient: 0, method: 'card' }

export function totals(lines: Line[], applied: boolean, shipping: Checkout['shipping']) {
  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0)
  const discount = applied ? Math.round(subtotal * 0.1) : 0
  // 運費門檻以折扣前小計計算。
  const freight = subtotal === 0 || subtotal >= freeAt ? 0 : delivery[shipping].fee
  return { subtotal, discount, freight, total: subtotal - discount + freight }
}

export interface Order {
  id: string
  lines: Line[]
  checkout: Checkout
  cost: ReturnType<typeof totals>
  cancelled: boolean
}

export function units(lines: Line[], item: Product, variant: number) {
  return lines.find((line) => line.item.id === item.id && line.variant === variant)?.qty ?? 0
}

export function remaining(orders: Order[], item: Product, variant: number) {
  return orders.reduce(
    (left, order) => left - (order.cancelled ? 0 : units(order.lines, item, variant)),
    item.variants[variant].stock,
  )
}

export function setUnits(lines: Line[], orders: Order[], item: Product, variant: number, qty: number) {
  if (!Number.isInteger(qty) || qty < 0 || qty > remaining(orders, item, variant)) return lines
  const line = { item, variant, qty }
  const matches = (row: Line) => lineId(row) === lineId(line)
  if (!qty) return lines.filter((row) => !matches(row))
  return lines.some(matches) ? lines.map((row) => (matches(row) ? line : row)) : [...lines, line]
}

// 套組按 SKU 合併。任何一項庫存不足就保留原購物車，避免只加入半套。
export function addLines(cart: Line[], orders: Order[], items: Line[]) {
  let next = cart
  for (const { item, variant, qty } of items) {
    if (!Number.isInteger(qty) || qty <= 0 || !item.variants[variant]) return cart
    const added = setUnits(next, orders, item, variant, units(next, item, variant) + qty)
    if (added === next) return cart
    next = added
  }
  return next
}
