import { useState } from 'react'
import { useTillState } from '../TillSession'
import { line, ticket, type Product, type Ticket, type Receipt } from '../../../features/pos.ts'
import type { Register } from '../useRegister.ts'

const staff = ['Nina', 'Kai', 'Zoe']
export const hours = Array.from({ length: 9 }, (_, i) => 10 + i)
export const time = (hour: number) => Math.floor(hour) + (hour % 1 ? ':30' : ':00')
export const menu = [
  ['設計剪髮', 900, 1, '剪髮'],
  ['質感染髮', 2400, 2, '染髮'],
  ['柔霧燙髮', 3200, 2, '燙髮'],
  ['深層護髮', 1400, 1.5, '護理'],
  ['頭皮養護', 1200, 1, '護理'],
  ['洗髮造型', 650, 1, '造型'],
] as const
const services = [
  ...menu,
  ['結構修護', 650, 0, '護理'],
  ['頭皮舒壓', 350, 0, '護理'],
  ['護色髮膜', 450, 0, '護理'],
] as const
export const products: Product[] = services.map(([name, price, , category], photo) => ({
  name,
  price,
  photo,
  category,
  variants: [['單次', 0]],
}))

export interface Booking {
  id: string
  name: string
  start: number
  stylist: number
  service: number
  date?: string
  length?: number
  status?: '已預約' | '已到店' | '服務中' | '已取消' | '未到店'
  phone?: string
  member?: string
  extension?: number
  origin?: '網路預約' | '櫃檯' | '現場開單' | '回訪'
  from?: string
}
export type Stylist = {
  name: string
  specialty: string
  from: number
  to: number
  rate: number
  initialRate: number
  active: boolean
  off: string[]
}
export const today = () => localDate(new Date())
export function localDate(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function next(date: string, delta: number) {
  const day = new Date(date + 'T12:00:00')
  day.setDate(day.getDate() + delta)
  return localDate(day)
}
const sample: Booking[] = [
  { id: 'L023', name: '陳佳穎', start: 10, stylist: 0, service: 1 },
  { id: 'L024', name: '林予安', start: 10.5, stylist: 1, service: 0 },
  { id: 'L025', name: '張舒涵', start: 10, stylist: 2, service: 3 },
  { id: 'L026', name: '吳家豪', start: 12, stylist: 1, service: 2 },
  { id: 'L027', name: '王詩雅', start: 12.5, stylist: 0, service: 0 },
  { id: 'L028', name: '劉宛庭', start: 12, stylist: 2, service: 5 },
  { id: 'L029', name: '宋佩珊', start: 14, stylist: 0, service: 3 },
  { id: 'L030', name: '江哲宇', start: 14.5, stylist: 1, service: 0 },
  { id: 'L031', name: '黃語彤', start: 13.5, stylist: 2, service: 1 },
  { id: 'L032', name: '李文靜', start: 16, stylist: 1, service: 4 },
  { id: 'L033', name: '蔡雨潔', start: 16.5, stylist: 0, service: 2 },
  { id: 'L034', name: '何子晴', start: 17, stylist: 2, service: 0 },
]
const duration = (service: number) => menu[service][2]
export const baseLength = (b: Booking) => b.length ?? duration(b.service)
export const lengthOf = (b: Booking) => baseLength(b) + (b.extension ?? 0)
export const extensionFor = (photo: number) => (photo === 8 ? 0.5 : 0)
export const period = (b: Booking) => time(b.start) + ' – ' + time(b.start + lengthOf(b))
const customer = (b: Booking) => b.name + ' · ' + staff[b.stylist]
export const orders = Object.fromEntries(
  sample.map((b) => [
    b.id,
    {
      ...ticket(b.id, customer(b), [
        line(products[b.service]),
        ...(b.id === 'L023' ? [line(products[6])] : []),
      ]),
      stylist: staff[b.stylist],
    },
  ]),
)

export const inactive = (b: Booking) => b.status === '已取消' || b.status === '未到店'
export const dateOf = (b: Booking) => b.date || today()
export type Service = Product & { length: number; enabled: boolean }
export type Draft = Omit<Booking, 'id'>
export type Opening = { stylist: number; start: number; service: number }
type Log = { id: string; date: string; actor: string; text: string }
export const validDate = (day: string) => /^\d{4}-\d\d-\d\d$/.test(day) && next(day, 0) === day

export function slotsFor(
  day: string,
  staff: Stylist | undefined,
  busy: Booking[],
  length: number,
  except?: string,
) {
  if (
    !validDate(day) ||
    day < today() ||
    !staff?.active ||
    staff.off.includes(day) ||
    !Number.isInteger(length * 2) ||
    length <= 0
  )
    return []
  return hours
    .flatMap((h) => [h, h + 0.5])
    .filter(
      (start) =>
        start >= staff.from &&
        start + length <= staff.to &&
        !busy.some(
          (b) =>
            b.id !== except &&
            dateOf(b) === day &&
            !inactive(b) &&
            b.start < start + length &&
            start < b.start + lengthOf(b),
        ),
    )
}
export function validate(data: Record<string, unknown>) {
  const team = data.luneTeam as Stylist[],
    services = data.luneMenu as Service[],
    bookings = data.luneBookings as Booking[]
  const orders = data.orders as Record<string, Ticket>,
    history = data.history as Receipt[]
  if (
    !Array.isArray(team) ||
    !team.length ||
    !team.every(
      (p) =>
        p.name &&
        p.from >= 10 &&
        p.to <= 19 &&
        p.to > p.from &&
        p.rate >= 0 &&
        p.rate <= 100 &&
        Array.isArray(p.off),
    )
  )
    return false
  if (
    !Array.isArray(services) ||
    !services.some((s) => s.enabled && s.length > 0) ||
    !services.every(
      (s, i) =>
        s.photo === i &&
        s.price > 0 &&
        s.length >= 0 &&
        Number.isInteger(s.length * 2) &&
        s.variants?.length,
    )
  )
    return false
  if (
    !Array.isArray(bookings) ||
    !Array.isArray(data.luneLog) ||
    typeof data.luneDay !== 'string' ||
    !validDate(data.luneDay)
  )
    return false
  if (
    !data.luneLog.every(
      (l) =>
        typeof l.text === 'string' &&
        typeof l.actor === 'string' &&
        typeof l.id === 'string' &&
        typeof l.date === 'string',
    )
  )
    return false
  if (
    !bookings.every(
      (b) =>
        /^L[0-9]+$/.test(b.id) &&
        Number(b.id.slice(1)) < Number(data.sequence) &&
        typeof b.name === 'string',
    )
  )
    return false
  if (
    new Set(bookings.map((b) => b.id)).size !== bookings.length ||
    Object.keys(orders).some((id) => !bookings.some((b) => b.id === id))
  )
    return false
  return bookings.every((b) => {
    const receipt = history.find((h) => h.ticket.number === b.id)
    const ticket = receipt?.ticket || orders[b.id]
    if (!b.name || !team[b.stylist] || !services[b.service]?.length || !validDate(dateOf(b)))
      return false
    if (inactive(b)) return !ticket
    if (
      !ticket ||
      ticket.number !== b.id ||
      ticket.lines.some((l) => !services[l.item.photo]) ||
      (b.extension || 0) !==
        ticket.lines.slice(1).reduce((sum, l) => sum + extensionFor(l.item.photo), 0) ||
      ticket.lines[0]?.item.photo !== b.service ||
      !!receipt === !!orders[b.id]
    )
      return false
    return (
      b.start >= 10 &&
      b.start + lengthOf(b) <= 19 &&
      Number.isInteger(b.start * 2) &&
      Number.isInteger(lengthOf(b) * 2) &&
      !bookings.some(
        (v) =>
          v !== b &&
          !inactive(v) &&
          v.stylist === b.stylist &&
          dateOf(v) === dateOf(b) &&
          b.start < v.start + lengthOf(v) &&
          v.start < b.start + lengthOf(b),
      )
    )
  })
}

export function useSalon(r: Register) {
  const [team, setTeam] = useTillState<Stylist[]>('luneTeam', () =>
    staff.map((name, i) => ({
      name,
      specialty: ['剪髮・染髮', '燙髮・造型', '護理・頭皮養護'][i],
      from: 10,
      to: 19,
      rate: [45, 40, 38][i],
      initialRate: [45, 40, 38][i],
      active: true,
      off: [],
    })),
  )
  const [bookings, setBookings] = useTillState<Booking[]>('luneBookings', () =>
    sample.map((b) => ({ ...b, date: today(), length: duration(b.service) })),
  )
  const [menuItems, saveServices] = useTillState<Service[]>('luneMenu', () =>
    products.map((item, i) => ({ ...item, length: services[i][2], enabled: true })),
  )
  const [date, pickDate] = useTillState('luneDay', today)
  const [log, append] = useTillState<Log[]>('luneLog', [])
  const [editor, edit] = useState<Booking | 'new' | 'walk' | null>(null)
  const [suggestion, suggest] = useState<Opening>()
  const [cancel, ask] = useState<Booking | null>(null)
  const [designer, selectDesigner] = useState<number | 'new'>(0)
  const active = bookings.find((b) => b.id === r.active && !inactive(b) && dateOf(b) === date)
  const onDay = (day: string) => bookings.filter((b) => dateOf(b) === day && !inactive(b))
  const customer = (b: Booking) => b.name + ' · ' + team[b.stylist].name
  const visible = onDay(date)
  const pending = visible.filter((b) => r.orders[b.id]).sort((a, b) => a.start - b.start)
  function record(id: string, text: string, actor = r.access.user) {
    append((rows) => [
      { id, text, date: new Date().toLocaleString('zh-TW', { hour12: false }), actor },
      ...rows,
    ])
  }
  function open(entry: typeof editor, slot?: Opening) {
    suggest(slot)
    edit(entry)
  }
  function selectDay(day: string, id?: string) {
    if (!validDate(day)) return
    pickDate(day)
    const choices = onDay(day).filter((b) => r.orders[b.id])
    r.select(choices.find((b) => b.id === id)?.id || choices[0]?.id || '')
    r.openBasket(false)
  }
  function slots(day: string, stylist: number, len: number, except?: string) {
    return slotsFor(
      day,
      team[stylist],
      bookings.filter((b) => b.stylist === stylist),
      len,
      except,
    )
  }
  function memberBusy(
    member: string | undefined,
    date: string,
    start: number,
    length: number,
    except?: string,
  ) {
    return (
      !!member &&
      bookings.some(
        (b) =>
          b.id !== except &&
          b.member === member &&
          !inactive(b) &&
          dateOf(b) === date &&
          b.start < start + length &&
          start < b.start + lengthOf(b),
      )
    )
  }
  function save(info: Draft, previous?: Booking) {
    const person = team[info.stylist]
    const service = menuItems[info.service]
    const original = previous && r.orders[previous.id]
    const unchanged = previous?.service === info.service
    const length = unchanged ? baseLength(previous) : service?.length
    const extension = previous?.extension || 0
    const date = info.date || today()
    if (
      !r.access.can('booking') ||
      !info.name.trim() ||
      !service?.length ||
      (!unchanged && !service.enabled) ||
      !slots(date, info.stylist, length + extension, previous?.id).includes(info.start)
    )
      return
    if (memberBusy(info.member, date, info.start, length + extension, previous?.id)) return
    if (!previous && info.origin === '現場開單' && date !== today()) return
    if (
      !previous &&
      info.from &&
      (!bookings.some((b) => b.id === info.from && !r.orders[b.id]) ||
        bookings.some((b) => b.from === info.from && !inactive(b)))
    )
      return
    const next = { ...info, length, extension, date }
    const label = info.name + ' · ' + person.name
    const extra = { stylist: person.name, member: info.member }
    let id: string
    if (previous) {
      if (!original || previous.status === '服務中' || inactive(previous)) return
      id = previous.id
      const main = unchanged ? original.lines[0] : line(service)
      r.setOrders({
        ...r.orders,
        [id]: { ...original, ...extra, service: label, lines: [main, ...original.lines.slice(1)] },
      })
      const entry = {
        ...previous,
        ...next,
        id,
        status: previous.status === '已到店' && date !== today() ? ('已預約' as const) : next.status,
      }
      setBookings(bookings.map((b) => (b.id === id ? entry : b)))
      record(
        id,
        '調整預約　' +
          dateOf(previous) +
          ' ' +
          period(previous) +
          ' ' +
          team[previous.stylist].name +
          ' → ' +
          date +
          ' ' +
          period(entry) +
          ' ' +
          person.name,
      )
      r.select(id)
    } else {
      id = r.openService(label, line(service), extra)
      setBookings([...bookings, { ...next, id }])
      record(
        id,
        (info.origin || '櫃檯') + '　' + date + ' ' + time(info.start) + ' ' + person.name,
        info.origin === '網路預約' ? '顧客' : r.access.user,
      )
      if (info.from) record(info.from, '預約下次回訪　' + date + ' ' + time(info.start) + ' #' + id)
    }
    pickDate(date)
    open(null)
    return id
  }
  function status(b: Booking, state: NonNullable<Booking['status']>) {
    if (!r.orders[b.id] || inactive(b) || b.status === '服務中') return
    const cancel = state === '已取消' || state === '未到店'
    if (cancel ? !r.access.can('cancel') : !r.access.can('booking')) return
    if (state !== '已取消' && dateOf(b) !== today()) return
    if (state === '未到店' && b.status === '已到店') return
    setBookings(bookings.map((entry) => (entry.id === b.id ? { ...entry, status: state } : entry)))
    record(b.id, state)
    if (cancel) {
      const remaining = { ...r.orders }
      delete remaining[b.id]
      r.setOrders(remaining)
      if (r.active === b.id) {
        r.select(pending.find((p) => p.id !== b.id)?.id || '')
        r.openBasket(false)
      }
      ask(null)
    }
  }
  function addon(b: Booking, item: Product, remove = false) {
    const order = r.orders[b.id]
    if (!order || !r.access.can('booking') || inactive(b) || dateOf(b) !== today()) return
    const hasItem = order.lines.some((l) => l.item.photo === item.photo)
    if (
      hasItem !== remove ||
      menuItems[item.photo].length > 0 ||
      (!remove && !menuItems[item.photo].enabled)
    )
      return
    const lines = remove
      ? order.lines.filter((l) => l.item.photo !== item.photo)
      : [...order.lines, line(item)]
    const extension = lines.slice(1).reduce((sum, l) => sum + extensionFor(l.item.photo), 0)
    if (
      !slots(dateOf(b), b.stylist, baseLength(b) + extension, b.id).includes(b.start) ||
      memberBusy(b.member, dateOf(b), b.start, baseLength(b) + extension, b.id)
    )
      return
    setBookings(bookings.map((entry) => (entry.id === b.id ? { ...entry, extension } : entry)))
    r.setOrders({ ...r.orders, [b.id]: { ...order, lines } })
    record(b.id, (remove ? '移除加購　' : '加入服務　') + item.name)
  }
  return {
    team,
    setTeam,
    bookings,
    services: menuItems,
    saveServices,
    date,
    selectDay,
    editor,
    open,
    cancel,
    ask,
    active,
    customer,
    visible,
    pending,
    slots,
    memberBusy,
    save,
    status,
    designer,
    selectDesigner,
    suggestion,
    log,
    record,
    addon,
  }
}
export type SalonModel = ReturnType<typeof useSalon>
