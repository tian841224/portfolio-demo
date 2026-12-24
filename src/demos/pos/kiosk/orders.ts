import { description, line, type Line, type Receipt, type Ticket, type Product } from '../../../features/pos'
import type { Ctx } from '../admin/BackOffice'
import { seeds } from '../admin/data'
import { ingredients, type Recipes } from '../admin/business'
import type { Portion } from '../counter'
import { groups, items, burgerUsage, mealOf } from './menu'

type Supply = {
  products: Product[]
  hidden: number[]
  recipes: Recipes
  history: Receipt[]
}
const stock = seeds.kiosk.stock
const byId = (id: string) => stock.find((s) => s.id === id)?.name ?? '原料'

export function inventory(r: Supply, moves: Ctx['moves']) {
  const left = Object.fromEntries(stock.map((s) => [s.id, s.stock]))
  for (const move of moves) left[move.item.id] += (move.kind === '進貨' ? 1 : -1) * move.qty
  for (const receipt of r.history) {
    for (const [key, qty] of Object.entries(receipt.usage ?? {})) left[key] -= qty
  }
  function paused(entry: Line) {
    const pair = mealOf(entry)
    const ids = [entry.item.photo]
    if (pair) ids.push(pair.side.id, pair.drink.id)
    if (entry.extra && entry.item.extra?.[0] === '加購薯條') ids.push(4)
    const blocked = ids.find((id) => r.hidden.includes(id))
    return blocked === undefined ? '' : r.products[blocked].name + ' 暫停供應'
  }
  function check(ticket: Ticket) {
    for (const entry of ticket.lines) {
      const reason = paused(entry)
      if (reason) return reason
    }
    const missing = Object.entries(ingredients(ticket, r.recipes)).find(([id, amount]) => amount > left[id] + 1e-7)
    return missing ? byId(missing[0]) + ' 數量不足' : ''
  }
  function room(ticket: Ticket, previous?: Line) {
    const remaining = { ...left }
    const current = ingredients({ ...ticket, lines: ticket.lines.filter((entry) => entry !== previous) }, r.recipes)
    for (const [key, qty] of Object.entries(current)) remaining[key] -= qty
    function limit(entry: Line) {
      const issue = paused(entry)
      if (issue) return { max: 0, issue }
      const formula = burgerUsage(entry, r.recipes)
      let max = 99
      let reason = ''
      for (const [id, qty] of Object.entries(formula)) {
        if (qty <= 0) continue
        const cap = Math.max(0, Math.floor((remaining[id] + 1e-7) / qty))
        if (cap < max) {
          max = cap
          reason = byId(id)
        }
      }
      return { max, issue: max === 0 ? reason + ' 數量不足' : max < entry.qty ? '最多可選 ' + max + ' 份' : '' }
    }
    function first(item: Product) {
      const v = item.variants.findIndex((_, i) => limit(line(item, 1, i)).max > 0)
      return { variant: Math.max(0, v), issue: v >= 0 ? '' : limit(line(item)).issue }
    }
    return { limit, first }
  }
  return { room, check, left, paused }
}
export type Stock = ReturnType<typeof inventory>

export const lanes = ['煎台', '炸台', '飲料吧']
export function stationTasks(entry: Line): Portion[] {
  const { item, extra, variant } = entry
  const pair = mealOf(entry)
  const label = extra && item.extra ? item.extra[0] : ''
  if (pair) {
    const title = item.name.replace(/套餐$/, '')
    return [
      { lane: lanes[0], title, detail: label || '標準配方' },
      { lane: lanes[1], title: items[pair.side.id].name, detail: title + ' · 中份' },
      { lane: lanes[2], title: items[pair.drink.id].name, detail: title + ' · 中杯' },
    ]
  }
  if (item.category === groups[4] && extra)
    return [
      { lane: lanes[2], title: item.name, detail: item.variants[variant][0] },
      { lane: lanes[1], title: items[4].name, detail: item.name + ' · 加購中份' },
    ]
  const lane = item.category === groups[4] ? lanes[2] : item.category === groups[3] ? lanes[1] : lanes[0]
  return [{ lane, title: item.name, detail: description(entry) }]
}
