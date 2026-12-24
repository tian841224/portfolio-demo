import { lastNight, nights, roomByNo, rooms } from '../../dashboard/tide/desk'
import {
  balance,
  change,
  clash,
  methods,
  paid,
  rent,
  tender,
  type Booking,
  type Command,
  type Hotel,
  type Stay,
} from '../../dashboard/tide/hotel'

export type Search = Pick<Booking, 'from' | 'to' | 'guests'>

export function validDates(day: number, q: Search) {
  return (
    [q.from, q.to, q.guests].every(Number.isInteger) &&
    q.from >= day &&
    q.from < q.to &&
    q.to <= lastNight + 1 &&
    q.guests >= 1 &&
    q.guests <= 4
  )
}
export const options = (s: Hotel, q: Search, floor: number, edit?: Stay) => {
  if (!validDates(s.day, q)) return []
  return rooms
    .filter(
      (r) => r.floor === floor && r.capacity >= q.guests && !clash(s, r.no, q.from, q.to, edit?.id),
    )
    .sort((a, b) => Number(b.no === edit?.room) - Number(a.no === edit?.room))
}
export function nextDate(s: Hotel, q: Search, floor: number, edit?: Stay) {
  const span = q.to - q.from
  const days = nights(s.day, lastNight + 2 - s.day - span).sort(
    (a, b) => Math.abs(a - q.from) - Math.abs(b - q.from) || b - a,
  )
  return days
    .map((from) => ({ ...q, from, to: from + span }))
    .find((alt) => options(s, alt, floor, edit).length)
}
export const visitor = (s: Hotel, id: number) => s.visits.find((t) => t.direct && t.id === id)
export function editable(s: Hotel, id: number) {
  const stay = visitor(s, id)
  if (!stay || stay.state !== 'booked') throw new Error('這筆訂房已結束或已入住，請查看最新狀態。')
  return stay
}
export const deposit = (amount: number) => Math.round(amount * 0.3)
export function proposal(s: Hotel, data: Booking, editId?: number) {
  const old = editId === undefined ? undefined : editable(s, editId)
  if (old && old.name !== data.name) throw new Error('變更訂房需保留原訂房人。')
  if (!roomByNo(data.room)) throw new Error('請重新選擇房型。')
  const reserve: Command = { type: 'reserve', direct: true, data, id: editId }
  const booked = change(s, reserve)
  const id = booked.stay!
  const t = visitor(booked.state, id)!
  const commands: Command[] = [reserve]
  const cost = rent(t)
  const net = paid(t)
  const collect = Math.max(0, deposit(cost) - net)
  const excess = Math.max(0, -balance(t))
  if (collect) commands.push({ type: 'pay', id, amount: collect, method: '信用卡' })
  let left = excess
  for (const method of methods) {
    const amount = Math.min(left, tender(t, method))
    if (amount > 0) commands.push({ type: 'refund', id, amount, method })
    left -= amount
  }
  const unchanged =
    old && (['room', 'from', 'to', 'guests', 'note'] as const).every((key) => old[key] === data[key])
  return {
    commands,
    id,
    cost,
    net,
    collect,
    excess,
    extras: balance(t) + net - cost,
    due: balance(t) + excess - collect,
    unchanged,
  }
}

export function authorize(order: ReturnType<typeof proposal>, decline: boolean) {
  if (order.unchanged) throw new Error('尚未修改訂房內容。')
  if (decline && order.collect > 0)
    throw new Error('示範卡授權失敗。未扣款，房況沒有變動。請換卡重試。')
  return order.commands
}
