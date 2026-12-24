import { colleagues, cups, details, drink, initial, subtotal, total, type Line, type Recipe } from './tea'

export const stores = [
  {
    name: '中山北店',
    area: '中山',
    address: '中山北路二段 36 巷 7 號',
    capacity: [8, 0, 15, 12, 20, 30],
    sold: ['30'],
  },
  {
    name: '大安森林店',
    area: '大安',
    address: '新生南路二段 18 巷 3 號',
    capacity: [0, 10, 6, 22, 18, 25],
    sold: ['12', '21'],
  },
  {
    name: '民生社區店',
    area: '松山',
    address: '民生東路五段 24 巷 2 號',
    capacity: [5, 12, 0, 16, 8, 24],
    sold: ['00', '32'],
  },
]
export const period = [880, 890, 900, 910, 920, 940]
export const clock = (minute: number) => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0')
export const itemCode = (r: Recipe) => String(r.tea) + r.style
export const photo = (r: Recipe) => import.meta.env.BASE_URL + 'sip/' + itemCode(r) + '.webp'
export const hasMilk = (r: Recipe) => r.style === 1
export const fixed = (r: Recipe) => r.style === 2 && r.tea === 3
export const sold = (branch: number, r: Recipe) => stores[branch].sold.includes(itemCode(r))
export const staff = ['我', ...colleagues.map((c) => c.owner)]
export const series = ['全部', '鮮奶茶', '鮮檸茶', '原葉茶']
export const menu = [1, 2, 0].flatMap((style) =>
  [0, 1, 2, 3].map((tea) => {
    const extras = style === 1 ? [[0], [], [1], [2]][tea] : style === 2 && tea === 1 ? [1] : []
    return { ...initial, tea, style, extras, sugar: style === 2 ? 2 : 1 }
  }),
)
export const normalize = (r: Recipe) => (fixed(r) ? { ...r, sugar: 2 } : r)
export const summary = (lines: Line[]) => cups(lines) + ' 杯 · $' + total(lines)
export const lineName = (r: Recipe) => drink(r) + ' × ' + r.quantity
export type Group = { name: string; deadline: number; closed: boolean }
export type OrderStage = '待接單' | '製作中' | '可取餐' | '已取餐' | '已取消'
export type Draft = { branch: number; pickup: number; group: Group | null; lines: Line[]; owner: string }
export type Ticket = Omit<Draft, 'owner'> & {
  id: string
  stage: OrderStage
  paid: string[]
  made: string[]
  sent: number
}
export type Shop = { draft: Draft; now: number; orders: Ticket[] }
const draft: Draft = { branch: 0, pickup: 910, group: null, lines: [], owner: '我' }
export const start: Shop = { draft, now: 850, orders: [] }
export const locked = (s: Shop) => !!s.draft.group && (s.draft.group.closed || s.now >= s.draft.group.deadline)
export const owns = (d: Draft, line: Line) => d.owner === '我' || d.owner === line.owner
export const receipt = (order: Ticket) =>
  order.lines.flatMap((r) =>
    Array.from({ length: r.quantity }, (_, n) => ({
      key: r.id + '-' + n,
      owner: r.owner,
      drink: drink(r),
      recipe: details(r),
    })),
  )
export const stillOpen = (order: Ticket) => order.stage !== '已取餐' && order.stage !== '已取消'
export function capacity(s: Shop, branch: number, pickup: number) {
  const remaining = s.orders
    .filter((o) => o.stage !== '已取消' && o.branch === branch && o.pickup === pickup)
    .reduce((sum, o) => sum + cups(o.lines), 0)
  return Math.max(0, (stores[branch]?.capacity[period.indexOf(pickup)] ?? 0) - remaining)
}
export function slotError(s: Shop, branch: number, pickup: number, count: number) {
  if (s.now + 15 > pickup) return '已過接單時間'
  const left = capacity(s, branch, pickup)
  if (!left) return '已額滿'
  if (left < count) return '僅剩 ' + left + ' 杯'
  return ''
}
export function draftError(s: Shop, d: Draft = s.draft) {
  if (!d.lines.length) return '請先選一杯茶。'
  if (d.lines.some((r) => sold(d.branch, r))) return '有飲品在這間門市已售完，請修改品項。'
  const slot = slotError(s, d.branch, d.pickup, cups(d.lines))
  return slot ? clock(d.pickup) + ' ' + slot + '，請更換時段。' : ''
}
export function nextPickup(s: Shop, branch: number, count: number, preferred: number) {
  if (!slotError(s, branch, preferred, count)) return preferred
  return period.find((t) => !slotError(s, branch, t, count)) ?? preferred
}
export function deadlines(s: Shop, pickup: number) {
  return [30, 25, 20, 15].map((delta) => pickup - delta).filter((t) => t > s.now)
}
export function validGroup(s: Shop, pickup: number, group: Group) {
  return !!group.name.trim() && group.name.length <= 18 && deadlines(s, pickup).includes(group.deadline)
}
export function configure(s: Shop, branch: number, pickup: number, group: Group | null) {
  const d = s.draft
  if (
    d.owner !== '我' ||
    !stores[branch] ||
    slotError(s, branch, pickup, cups(d.lines)) ||
    d.lines.some((r) => sold(branch, r)) ||
    (d.group && (!group || branch !== d.branch)) ||
    (group && !validGroup(s, pickup, group))
  )
    return s
  return { ...s, draft: { ...d, branch, pickup, group } }
}
export function upsert(s: Shop, recipe: Recipe, editId?: number, owner = s.draft.owner): Shop {
  const d = s.draft,
    r = normalize(recipe)
  if (
    locked(s) ||
    !staff.includes(owner) ||
    (!d.group && owner !== '我') ||
    !Number.isInteger(r.quantity) ||
    r.quantity < 1 ||
    r.quantity > 9 ||
    r.extras.length > 2 ||
    new Set(r.extras).size !== r.extras.length ||
    sold(d.branch, r)
  )
    return s
  const old = d.lines.find((i) => i.id === editId)
  if ((editId !== undefined && (!old || !owns(d, old))) || (d.owner !== '我' && owner !== d.owner)) return s
  const item = { ...r, id: old?.id ?? Math.max(0, ...d.lines.map((l) => l.id)) + 1, owner: old?.owner ?? owner }
  const lines = old ? d.lines.map((l) => (l === old ? item : l)) : [...d.lines, item]
  if (cups(lines) > Math.max(...stores[d.branch].capacity)) return s
  return { ...s, draft: { ...d, lines } }
}
export function remove(s: Shop, id: number) {
  if (locked(s)) return s
  const d = s.draft
  return { ...s, draft: { ...d, lines: d.lines.filter((i) => i.id !== id || !owns(d, i)) } }
}
export function closeGroup(s: Shop, closed: boolean) {
  const d = s.draft
  if (!d.group || d.owner !== '我' || (!closed && s.now >= d.group.deadline)) return s
  return { ...s, draft: { ...d, group: { ...d.group, closed } } }
}
export function advance(s: Shop) {
  if (!s.draft.group || s.draft.owner !== '我' || locked(s)) return s
  return { ...s, now: s.draft.group.deadline }
}
export function submit(s: Shop) {
  const d = s.draft
  if (d.owner !== '我' || draftError(s) || (d.group && !locked(s))) return s
  const ticket: Ticket = {
    id: 'T' + String(s.orders.length + 31).padStart(3, '0'),
    branch: d.branch,
    pickup: d.pickup,
    group: d.group,
    lines: d.lines,
    stage: '待接單',
    paid: [],
    made: [],
    sent: s.now,
  }
  const updated = { ...s, orders: [ticket, ...s.orders] }
  return { ...updated, draft: { ...draft, branch: d.branch, pickup: nextPickup(updated, d.branch, 1, d.pickup) } }
}
type Service =
  { action: '接單' | '叫號' | '取餐' | '取消' } | { action: '收款'; owner: string } | { action: '出杯'; key: string }
const toggle = (list: string[], key: string) => (list.includes(key) ? list.filter((i) => i !== key) : [...list, key])
export function transition(o: Ticket, op: Service): Ticket {
  switch (op.action) {
    case '接單':
      return o.stage === '待接單' ? { ...o, stage: '製作中' } : o
    case '取消':
      return o.stage === '待接單' ? { ...o, stage: '已取消', paid: [] } : o
    case '叫號':
      return o.stage === '製作中' && receipt(o).every((c) => o.made.includes(c.key)) ? { ...o, stage: '可取餐' } : o
    case '取餐':
      return o.stage === '可取餐' ? { ...o, stage: '已取餐' } : o
    case '收款':
      return o.stage !== '已取消' && op.owner !== '我' && o.lines.some((l) => l.owner === op.owner)
        ? { ...o, paid: toggle(o.paid, op.owner) }
        : o
    case '出杯':
      return o.stage === '製作中' && receipt(o).some((c) => c.key === op.key)
        ? { ...o, made: toggle(o.made, op.key) }
        : o
  }
}
export function serve(s: Shop, id: string, op: Service) {
  return { ...s, orders: s.orders.map((o) => (o.id === id ? transition(o, op) : o)) }
}
export function reorder(s: Shop, o: Ticket): Shop {
  const pickup = nextPickup(s, o.branch, cups(o.lines), o.pickup)
  const choices = deadlines(s, pickup)
  const group = o.group ? { ...o.group, closed: false, deadline: choices.at(-1) ?? pickup - 15 } : null
  if (!capacity(s, o.branch, pickup) || (group && !validGroup(s, pickup, group))) return s
  return { ...s, draft: { ...draft, branch: o.branch, pickup, group, lines: o.lines } }
}
export function byOwner(lines: Line[], name: string) {
  return lines.filter((l) => l.owner === name)
}
export const costBy = (lines: Line[], name: string) => byOwner(lines, name).reduce((sum, l) => sum + subtotal(l), 0)
