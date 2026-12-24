export type Option = [label: string, surcharge: number]
export interface Product {
  photo: number
  image?: number
  name: string
  price: number
  category: string
  variants: Option[]
  extra?: Option
  stock?: number[]
  color?: string
}

export interface Line {
  item: Product
  variant: number
  extra: boolean
  qty: number
}

export interface Ticket {
  number: string
  service: string
  lines: Line[]
  discount: number
  rounding?: number
  note: string
  stylist?: string
  rate?: number
  guests?: number
  member?: string
}

export interface Receipt {
  ticket: Ticket
  method: '現金' | '信用卡' | '行動支付'
  source?: string
  member?: string
  invoice?: string
  usage?: Record<string, number>
  clerk?: string
  paid: number
  time: string
  timestamp?: number
}

export function line(item: Product, qty = 1, variant = 0, extra = false): Line {
  return { item, qty, variant, extra }
}

export function ticket(number: string, service: string, lines: Line[] = [], guests?: number): Ticket {
  return { number, service, lines, guests, discount: 0, note: '' }
}

export const money = (n: number) => '$' + n.toLocaleString('zh-TW')
export const barcode = (item: Product, variant: number) => '47' + String(item.photo + 1).padStart(3, '0') + (variant + 1)
export const description = ({ item, variant, extra }: Line) =>
  [item.color, item.variants[variant][0], extra && item.extra?.[0]].filter(Boolean).join(' · ')

export function cost({ item, variant, extra, qty }: Line) {
  return (item.price + item.variants[variant][1] + (extra && item.extra ? item.extra[1] : 0)) * qty
}

export function totals({ lines, discount, rounding = 0 }: Ticket) {
  const subtotal = lines.reduce((sum, entry) => sum + cost(entry), 0)
  const total = Math.round(subtotal * (100 - discount) / 100) + rounding
  return { count: lines.reduce((sum, entry) => sum + entry.qty, 0), subtotal, saving: subtotal - total, total }
}

// 修改規格後若與另一列相同，合併數量。修改前的訂單仍可作為收據快照。
export function replaceLine(lines: Line[], next: Line, previous?: Line) {
  const match = lines.find(entry => entry !== previous && entry.item.photo === next.item.photo && entry.item.price === next.item.price
    && entry.variant === next.variant && entry.extra === next.extra)
  if (next.qty === 0) return lines.filter(entry => entry !== previous)
  if (!match && !previous) return [...lines, next]
  return lines.flatMap(entry => {
    if (entry === previous) return match ? [] : [next]
    if (entry === match) return [{ ...entry, qty: entry.qty + next.qty }]
    return [entry]
  })
}

// 已結帳及暫存中的品項都佔用該尺寸的庫存。編輯時先扣除原列的佔用。
export function available(item: Product, variant: number, tickets: Ticket[], previous?: Line) {
  if (!item.stock) return Infinity
  return tickets.reduce((left, order) => order.lines.reduce((remaining, entry) =>
    entry !== previous && entry.item === item && entry.variant === variant ? remaining - entry.qty : remaining,
  left), item.stock[variant])
}

export function paymentError(input: string, total: number) {
  if (!/^[0-9]{1,9}$/.test(input)) return '請輸入有效的整數金額'
  if (Number(input) < total) return '金額不足，還差 ' + money(total - Number(input))
  return ''
}
