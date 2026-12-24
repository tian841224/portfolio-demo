import { cost, totals, type Ticket, type Line } from '../../../features/pos'
import { stations, prepKey, stationOf } from '../admin/business'
import { areas, initial, seats } from './menu'

export const courses = ['前菜', '主菜', '飲品甜點'] as const
export type Course = (typeof courses)[number]
export type Dish = Line & { seat: number; course: Course; batch?: string }
export type Check = Omit<Ticket, 'lines'> & { lines: Dish[]; parts?: number; rounding?: number }
export type Batch = Omit<Ticket, 'lines'> & { lines: Dish[]; parent: string; course: Course }
export const tables = areas.flat()
export function defaultCourse(item: Line['item']): Course {
  return item.category === '前菜' ? '前菜' : item.category === '甘味飲品' ? '飲品甜點' : '主菜'
}
export function place(dish: Line, seat: number, course = defaultCourse(dish.item)): Dish {
  return { ...dish, seat, course }
}
export const seatName = (seat: number) => (seat ? '第 ' + seat + ' 席' : '全桌共享')
export const startOrders: Record<string, Check> = Object.fromEntries(
  Object.entries(initial).map(([id, t]) => [
    id,
    { ...t, lines: t.lines.map((l, i) => place(l, (i % (t.guests ?? 1)) + 1)) },
  ]),
)

function check(ok: unknown, text: string): asserts ok {
  if (!ok) throw Error(text)
}
export function edit(order: Check, line: Dish, index = -1): Check {
  check(Number.isInteger(line.qty) && line.qty >= 0 && line.qty <= 99, '單一品項最多 99 份')
  check(
    Number.isInteger(line.seat) && line.seat >= 0 && line.seat <= order.guests!,
    '席位不在用餐人數內',
  )
  check(index === -1 || (order.lines[index] && !order.lines[index].batch), '送出後不可修改，請另行加點')
  check(courses.includes(line.course) && !line.batch, '餐點狀態有誤')
  const lines = [...order.lines]
  if (index === -1) {
    check(line.qty > 0, '請指定數量')
    lines.push(line)
  } else if (line.qty) lines[index] = line
  else lines.splice(index, 1)
  check(!order.parts || lines.length, '尚有分帳紀錄，請以結帳完成收款')
  return { ...order, lines }
}

export function fire(order: Check, batches: Batch[], course?: Course) {
  const jobs = [...batches],
    lines = [...order.lines]
  for (const stage of courses) {
    if (course && course !== stage) continue
    const count = jobs.filter((job) => job.parent === order.number).length + 1
    const number = order.number + '.' + count
    const dispatched: Dish[] = []
    lines.forEach((l, i) => {
      if (l.batch || l.course !== stage) return
      lines[i] = { ...l, batch: number }
      dispatched.push(lines[i])
    })
    if (dispatched.length)
      jobs.push({ ...order, number, parent: order.number, course: stage, lines: dispatched })
  }
  return { order: { ...order, lines }, batches: jobs }
}
export const stationJobs = (batches: Batch[]) =>
  batches.flatMap((batch) =>
    stations.flatMap((name, i) => {
      const lines = batch.lines.filter((line) => stationOf(line.item.category) === i)
      return lines.length ? [{ batch, name, lines, key: prepKey(batch, i) }] : []
    }),
  )
export function status(line: Dish, batches: Batch[], prepared: Record<string, Ticket>) {
  if (!line.batch) return '未送'
  const batch = batches.find((b) => b.number === line.batch)
  return batch && prepared[prepKey(batch, stationOf(line.item.category))] ? '已出餐' : '製作中'
}
export function move(orders: Record<string, Check>, batches: Batch[], from: string, to: string) {
  const order = orders[from]
  check(order && tables.includes(to) && !orders[to], '請選擇空桌')
  check(order.guests && order.guests <= seats(to), '目標桌位人數不足')
  const next = { ...orders, [to]: { ...order, service: to } }
  delete next[from]
  return {
    orders: next,
    batches: batches.map((job) => (job.parent === order.number ? { ...job, service: to } : job)),
  }
}
export const all = (order: Check) => order.lines.map((line) => line.qty)
export const forSeat = (order: Check, seat: number) =>
  order.lines.map((line) => (line.seat === seat ? line.qty : 0))
export function split(order: Check, qty: number[]) {
  check(qty.length === order.lines.length, '餐點已變更，請重新選擇')
  const selected: Dish[] = [],
    rest: Dish[] = []
  order.lines.forEach((l, i) => {
    const n = qty[i]
    check(Number.isInteger(n) && n >= 0 && n <= l.qty, '分帳數量不能高於未付款數量')
    if (n) selected.push({ ...l, qty: n })
    if (n < l.qty) rest.push({ ...l, qty: l.qty - n })
  })
  check(selected.length > 0, '請先選擇要結帳的品項')
  const remaining: Check = { ...order, lines: rest, parts: (order.parts ?? 0) + 1 }
  const number = order.parts || rest.length ? order.number + '-' + remaining.parts : order.number
  const seats = [...new Set(selected.map((d) => seatName(d.seat)))]
  const due: Check = {
    ...order,
    number,
    lines: selected,
    note: [order.note, '席位 ' + seats.join('、')].filter(Boolean).join(' · '),
  }
  // Attribute the one-dollar rounding difference to this receipt, never the remaining table.
  const delta = totals(order).total - totals(remaining).total - totals(due).total
  if (delta) due.rounding = delta
  return { due, remaining: rest.length ? remaining : undefined }
}
export function validate(data: Record<string, unknown>) {
  const orders = data.orders as Record<string, Check>,
    batches = data.sumiBatches as Batch[]
  const dish = (l: Dish) =>
    Number.isInteger(l.seat) &&
    l.seat >= 0 &&
    l.seat <= 6 &&
    courses.includes(l.course) &&
    Number.isInteger(l.qty) &&
    l.qty > 0 &&
    l.qty <= 99 &&
    Number.isFinite(cost(l))
  if (
    !Array.isArray(batches) ||
    !tables.includes(String(data.active)) ||
    !data.sumiArrivals ||
    typeof data.sumiArrivals !== 'object' ||
    !Array.isArray(data.reservations) ||
    !data.reservations.every(
      (b) => typeof b.name === 'string' && typeof b.time === 'string' && tables.includes(b.table),
    ) ||
    new Set(batches.map((b) => b.number)).size !== batches.length
  )
    return false
  if (
    !batches.every(
      (j) =>
        tables.includes(j.service) &&
        typeof j.parent === 'string' &&
        typeof j.number === 'string' &&
        courses.includes(j.course) &&
        j.lines.length &&
        j.lines.every((l) => dish(l) && l.batch === j.number),
    )
  )
    return false
  return Object.entries(orders).every(
    ([id, t]) =>
      tables.includes(id) &&
      t.service === id &&
      !t.rounding &&
      [0, 5, 10, 20].includes(t.discount) &&
      Number.isInteger(t.guests) &&
      t.guests! > 0 &&
      t.guests! <= seats(id) &&
      t.lines.every(
        (l) =>
          dish(l) &&
          l.seat <= t.guests! &&
          (!l.batch || batches.some((job) => job.number === l.batch && job.parent === t.number)),
      ),
  )
}
