import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  CookingPot,
  Inbox,
  LayoutDashboard,
} from 'lucide-react'
import { cost, money, totals, type Product, type Ticket } from '../../../features/pos'
import { useRegister, type Register } from '../useRegister'
import { TillSession, useTillState } from '../TillSession'
import { DemoBar, Modal, Photo, RegisterActions, Stepper } from '../Common'
import { Dialogs } from '../Dialogs'
import { useOperations } from '../admin/useOperations'
import { StoreOffice } from '../admin/BackOffice'
import { seeds } from '../admin/data'
import { minutes, type Section } from '../admin/business'
import { navigation } from '../admin/sections'
import { seats } from './menu'
import {
  all,
  courses,
  defaultCourse,
  edit,
  fire,
  move,
  place,
  seatName,
  split,
  startOrders,
  tables,
  validate,
  type Check as Table,
  type Dish,
  type Batch,
  type Course,
} from './service'
import { Floor, Menu, Kitchen, Waves } from './Rooms'
import { CheckPanel, PaymentSplit } from './CheckPanel'
import {
  start as opening,
  meal,
  end,
  current,
  zone,
  clockAt,
  canSeat,
  change as updateBooking,
  advanceTo,
  type Reception,
} from './reservations'
import { ReceptionContext } from './Reception'
import { Guest } from './Guest'
import './restaurant.css'
import './dining.css'

const screens = ['floor', 'menu', 'bill', 'split', 'kitchen', 'admin', 'reserve', 'mine'] as const
type View = (typeof screens)[number]
export type Desk = {
  r: Register
  order?: Table
  orders: Record<string, Table>
  ops: ReturnType<typeof useOperations>
  reception: Reception
  batches: Batch[]
  go: (v: View, id?: string) => void
  admin: (tab: Section) => void
  view: View
  seat: number
  pick: (s: number) => void
  course: Course | ''
  plan: (s: Course | '') => void
  send: (course: Course) => void
  move: () => void
  edit: (item: Product, previous?: Dish) => void
}
export type WithCheck = Desk & { order: Table }

function Options({
  desk,
  item,
  previous,
  close,
  save,
}: {
  desk: WithCheck
  item: Product
  previous?: Dish
  close: () => void
  save: (line: Dish) => void
}) {
  const [qty, count] = useState(previous?.qty ?? 1)
  const [variant, choose] = useState(previous?.variant ?? 0)
  const [extra, add] = useState(previous?.extra ?? false)
  const [seat, pick] = useState(previous?.seat ?? desk.seat)
  const [course, plan] = useState<Course>(previous?.course ?? (desk.course || defaultCourse(item)))
  const line = place({ item, qty, variant, extra }, seat, course)
  return (
    <Modal title={item.name} close={close}>
      <div className="pos-choice-head">
        <Photo item={item} />
        <div>
          <b>{money(cost({ ...line, qty: 1 }))}</b>
          <p>{item.category}</p>
        </div>
      </div>
      <div className="sm-entry">
        <label>
          席位
          <select value={seat} onChange={(e) => pick(+e.target.value)}>
            {Array.from({ length: desk.order.guests! + 1 }, (_, i) => (
              <option value={i} key={i}>
                {seatName(i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          出餐順序
          <select value={course} onChange={(e) => plan(e.target.value as Course)}>
            {courses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <h3>選擇規格</h3>
      <div className="pos-options">
        {item.variants.map(([name, fee], i) => (
          <button key={name} aria-pressed={i === variant} onClick={() => choose(i)}>
            {name}
            {!!fee && ' +' + money(fee)}
          </button>
        ))}
      </div>
      {item.extra && (
        <>
          <h3>加購選項</h3>
          <button className="pos-extra" aria-pressed={extra} onClick={() => add(!extra)}>
            <span>{extra && <Check size={15} />}</span>
            {item.extra[0]}
            <b>+{money(item.extra[1])}</b>
          </button>
        </>
      )}
      <div className="pos-option-submit">
        <Stepper name={item.name} qty={qty} onChange={count} min={1} max={99} />
        <button className="pos-primary" onClick={() => save(line)}>
          {previous ? '更新' : '加入訂單'} {money(cost(line))}
        </button>
      </div>
    </Modal>
  )
}
function Restaurant({ reset }: { reset: () => void }) {
  const r = useRegister({
    kind: 'restaurant',
    brand: '澄川 SUMI',
    start: 'A03',
    orders: startOrders,
    sequence: 47,
  })
  const ops = useOperations(seeds.restaurant, r)
  const [arrivals, link] = useTillState<Record<string, number>>('sumiArrivals', {})
  const [now, tick] = useTillState('sumiClock', opening)
  const [departures, leaveBy] = useTillState<Record<string, number>>('sumiDue', {})
  // Keep the current table attached to one reservation, not every guest previously seated there today.
  const reserve: typeof ops.reserve = (change) => {
    const reservations = typeof change === 'function' ? change(ops.reservations) : change
    const entry = reservations.find(
      (b) =>
        b.status === '已入座' && !ops.reservations.some((v) => v.id === b.id && v.status === '已入座'),
    )
    if (entry) {
      link({ ...arrivals, [entry.table]: entry.id })
      leaveBy({ ...departures, [entry.table]: minutes(entry.time) + meal })
    }
    ops.reserve(reservations)
  }
  const [batches, update] = useTillState<Batch[]>('sumiBatches', [])
  const [url, navigate] = useSearchParams()
  const location = useLocation(),
    action = useNavigationType()
  const [preview, route] = useState<URLSearchParams>()
  const params = preview || url
  const orders = r.orders as Record<string, Table>
  const reception: Reception = {
    now,
    bookings: ops.reservations,
    occupied: Object.fromEntries(
      Object.keys(orders).map((id) => [id, departures[id] ?? opening + meal]),
    ),
    advance(to) {
      if (!r.access.can('booking') || !Number.isInteger(to) || to <= now || to > end) return
      tick(to)
      ops.reserve(advanceTo(ops.reservations, to))
    },
    guest: () => visit({ view: 'mine' }),
  }
  const upcoming = current(reception)
  const selection = params.get('table')
  const requested = screens.find((v) => v === params.get('view')) || 'floor'
  const active =
    !['admin', 'reserve', 'mine'].includes(requested) && selection && tables.includes(selection)
      ? selection
      : r.active
  const order = orders[active] as Table | undefined
  const view =
    (!order && (requested === 'menu' || requested === 'split')) ||
    (requested === 'split' && !order?.lines.length)
      ? 'floor'
      : requested
  const [moving, transfer] = useState(false)
  const [item, choose] = useState<{ item: Product; previous?: Dish }>()
  const [section, plan] = useState<Course | ''>('')
  const [seat, pick] = useState(0)
  const [error, warn] = useState('')
  const [portion, divide] = useState<number[]>([])
  const [preferred, select] = useState('')
  const payment = useRef<string>('')
  const adminVisible = view === 'admin'
  const tab = params.get('tab')
  const sectionId = navigation('restaurant').find(([id]) => id === tab && id !== 'detail')?.[0]
  const page = sectionId && sectionId !== 'detail' ? sectionId : r.section
  useLayoutEffect(() => {
    if (action === 'POP' || url.toString() === preview?.toString()) route(undefined)
    if (action === 'POP') {
      r.show(null)
      choose(undefined)
      transfer(false)
      warn('')
    }
  }, [location.key])
  useLayoutEffect(() => {
    if (active !== r.active) r.select(active)
  }, [active, r.active])
  useLayoutEffect(() => {
    pick(0)
    plan('')
    divide([])
  }, [order?.number])
  function visit(next: Record<string, string>, replace = false) {
    r.show(null)
    warn('')
    choose(undefined)
    transfer(false)
    const q = new URLSearchParams(next)
    if (q.toString() === params.toString()) return
    route(q)
    navigate(next, { state: location.state, replace })
  }
  function go(v: View, id = active) {
    if (v === 'split') divide([])
    if (id !== active) {
      pick(0)
      plan('')
      r.select(id)
    }
    visit({ view: v, table: id })
  }
  function admin(tab: Section) {
    r.go(tab)
    visit({ view: 'admin', tab })
  }
  function start() {
    go('menu')
  }
  function replace(next: Table) {
    r.setOrders({ ...orders, [active]: next })
  }
  function change(line: Dish, old?: Dish) {
    if (order) replace(edit(order, line, old ? order.lines.indexOf(old) : -1))
  }
  const qty = order?.lines.length === portion.length ? portion : order?.lines.map(() => 0) || []
  const part = view === 'split' && qty.some((n) => n > 0)
  const due = order && part ? split(order, qty).due : order
  const settle: Register['settle'] = (method, paid, member, invoice) => {
    if (!order?.lines.length || !due || payment.current === due.number || paid < totals(due).total)
      return
    const next = fire(order, batches)
    const bill = split(next.order, part ? qty : all(order))
    payment.current = bill.due.number
    update(next.batches)
    const receipt = r.record({ ticket: bill.due, paid, method, member, invoice })
    const remaining = { ...orders }
    if (bill.remaining) remaining[active] = bill.remaining
    else {
      delete remaining[active]
      const id = unlink()
      if (id) ops.reserve(ops.reservations.map((b) => (b.id === id ? { ...b, status: '已結清' } : b)))
    }
    r.setOrders(remaining)
    divide([])
    r.show({ name: 'receipt', receipt })
  }
  function fireCourse(c: Course) {
    if (!order) return
    const next = fire(order, batches, c)
    replace(next.order)
    update(next.batches)
  }
  const openTable: Register['openTable'] = (guests) => {
    if (order && order.lines.some((l) => l.seat > guests)) {
      r.show(null)
      warn('仍有餐點指定較高席次。請先調整未送的餐點，或保留已送餐點的席次。')
      return
    }
    const reservation = !order && upcoming.find((b) => b.table === active)
    if (reservation) {
      const b = reservation
      r.show(null)
      if (!r.access.can('booking')) return warn('這桌已有訂位，請由有訂位權限的人員處理。')
      if (b.status === '待確認') return warn('請先在訂位管理確認或取消這筆訂位。')
      if (b.status !== '已確認') return warn('這桌已為候補客人保留，請先在訂位管理查看通知狀態。')
      if (!canSeat(reception, b)) return warn(b.time + ' 開始入座，可從訂位管理推進示範時間。')
      if (guests !== b.guests)
        return warn('這桌為 ' + b.name + ' 預留 ' + b.guests + ' 位。請以訂位人數開桌。')
      reserve(updateBooking(reception, b, '已入座'))
      r.seat(active, guests, b.member)
    } else {
      if (!order) leaveBy({ ...departures, [active]: now + meal })
      else if (arrivals[active] && order.guests !== guests) {
        if (!r.access.can('booking')) {
          r.show(null)
          return warn('這桌由訂位帶入，請由有訂位權限的人員調整人數。')
        }
        ops.reserve(ops.reservations.map((b) => (b.id === arrivals[active] ? { ...b, guests } : b)))
      }
      r.openTable(guests)
    }
    if (!order) start()
    if (seat > guests) pick(0)
  }
  function unlink(to?: string) {
    const dueTimes = { ...departures }
    if (to) dueTimes[to] = reception.occupied[active]
    delete dueTimes[active]
    leaveBy(dueTimes)
    const linked = { ...arrivals }
    const id = linked[active]
    delete linked[active]
    if (id && to) linked[to] = id
    link(linked)
    return id
  }
  function cancelTable() {
    if (!order || order.parts || order.lines.some((l) => l.batch) || !r.access.can('cancel')) return
    const id = unlink()
    if (id)
      ops.reserve(
        advanceTo(
          ops.reservations.map((b) => (b.id === id ? { ...b, status: '已確認' } : b)),
          now,
        ),
      )
    r.leaveCurrent()
    go('floor')
  }
  const close: Register['show'] = (layer) => {
    if (!layer && r.layer?.name === 'receipt' && payment.current) {
      payment.current = ''
      if (!order) go('floor')
    }
    r.show(layer)
  }
  const desk: Desk = {
    r: { ...r, change: (l, old) => change(l as Dish, old as Dish) },
    order,
    orders,
    batches,
    ops,
    reception,
    move: () => {
      if (arrivals[active] && !r.access.can('booking'))
        return warn('這桌由訂位帶入，請由有訂位權限的人員協助轉桌。')
      select('')
      transfer(true)
    },
    edit: (item, previous) => choose({ item, previous }),
    seat: seat <= (order?.guests || 0) ? seat : 0,
    pick,
    course: section,
    plan,
    view,
    go,
    admin,
    send: fireCourse,
  }
  const blocked = (id: string) => upcoming.some((b) => b.table === id)
  const locations = tables.filter(
    (id) => !orders[id] && seats(id) >= (order?.guests || 0) && !blocked(id),
  )
  const target = locations.includes(preferred) ? preferred : locations[0]
  function moveTable() {
    if (!target || !order) return
    const moved = move(orders, batches, active, target)
    r.setOrders(moved.orders)
    update(moved.batches)
    const id = unlink(target)
    if (id)
      ops.reserve(
        ops.reservations.map((b) =>
          b.id === id ? { ...b, table: target, guests: order.guests ?? b.guests, area: zone(target) } : b,
        ),
      )
    go(view, target)
  }
  const office: Register = {
    ...r,
    section: page,
    go: (t) => admin(typeof t === 'function' ? t(page) : t),
    orders: page === 'kitchen' ? Object.fromEntries(batches.map((t) => [t.number, t])) : orders,
  }
  const shell = !['kitchen', 'split', 'admin'].includes(view)
  if (view === 'mine' || view === 'reserve') {
    return (
      <Guest
        reception={reception}
        register={r}
        mine={view === 'mine'}
        editId={Number(params.get('edit')) || undefined}
        save={ops.reserve}
        switchTo={(v, id) => visit(id ? { view: v, edit: String(id) } : { view: v })}
        host={() => (r.access.can('booking') ? admin('bookings') : visit({ view: 'floor' }))}
        reset={reset}
      />
    )
  }
  return (
    <div className="pos pos-restaurant" data-view={view}>
      <DemoBar register={r} onReturn={adminVisible ? () => visit({ view: 'floor' }) : undefined}>
        {!adminVisible && (
          <button className="sm-guest-site" onClick={() => visit({ view: 'reserve' })}>
            顧客訂位
          </button>
        )}
        <a
          href={import.meta.env.BASE_URL + 'POS-Layouts.html'}
          target="_blank"
          rel="noopener noreferrer"
        >
          比較三種版面
          <BookOpen size={13} />
        </a>
      </DemoBar>
      <ReceptionContext.Provider value={reception}>
        <StoreOffice
          kind="restaurant"
          r={office}
          ops={{ ...ops, reserve }}
          visible={adminVisible}
          close={() => visit({ view: 'floor' })}
        />
      </ReceptionContext.Provider>
      {!adminVisible && (
        <>
          <header className="sumi-head">
            <div>
              <Waves />
              澄川<small>SUMI</small>
            </div>
            <nav aria-label="餐廳功能">
              <button aria-pressed={view === 'floor' || view === 'bill'} onClick={() => go('floor')}>
                <LayoutDashboard size={18} />
                桌位
              </button>
              <button
                aria-pressed={view === 'menu'}
                onClick={() => (order ? start() : r.show({ name: 'guests' }))}
              >
                <BookOpen size={18} />
                點餐
              </button>
              <button aria-pressed={view === 'kitchen'} onClick={() => go('kitchen')}>
                <CookingPot size={18} />
                廚房
              </button>
              <button onClick={() => admin('bookings')}>
                <CalendarDays size={18} />
                訂位
              </button>
              <button onClick={() => admin('orders')}>
                <Inbox size={18} />
                接單{ops.pending > 0 && <b>{ops.pending}</b>}
              </button>
              <RegisterActions register={r} openAdmin={() => admin('overview')} size={18} />
            </nav>
            <span>信義店</span>
            <time className="pos-clock" title="示範時間">
              <Clock3 size={16} />
              {clockAt(now)}
            </time>
          </header>
          {error && (
            <button role="alert" className="sm-error" onClick={() => warn('')}>
              {error}　關閉
            </button>
          )}
          {shell && (
            <main className="pos-work">
              <section className="pos-main">
                {view === 'menu' && order ? <Menu desk={desk as WithCheck} /> : <Floor desk={desk} />}
              </section>
              <CheckPanel desk={desk} />
              <div className="pos-dock">
                <button className="pos-primary" onClick={() => go('bill')}>
                  <ClipboardList size={18} />
                  {active} 桌　{order ? '查看訂單 · NT' + money(totals(order).total) : '開桌'}
                  <ArrowRight size={17} />
                </button>
              </div>
            </main>
          )}
          {view === 'split' && order && (
            <PaymentSplit desk={desk as WithCheck} qty={qty} change={divide} />
          )}
          {view === 'kitchen' && <Kitchen desk={desk} />}
        </>
      )}
      {item && order && (
        <Options
          desk={desk as WithCheck}
          {...item}
          close={() => choose(undefined)}
          save={(l) => {
            change(l, item.previous)
            pick(l.seat)
            choose(undefined)
          }}
        />
      )}
      {moving && order && (
        <Modal title={'轉桌 · ' + active + ' 桌'} close={() => transfer(false)}>
          <p>保留 {order.guests} 位的餐點、出單進度與已收款項。</p>
          {target ? (
            <label className="sm-location">
              可用桌位
              <select value={target} onChange={(e) => select(e.target.value)}>
                {locations.map((id) => (
                  <option value={id} key={id}>
                    {id} 桌 · {seats(id)} 人座
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>沒有足夠座位且未訂位的空桌，請先返回桌位總覽。</p>
          )}
          <button className="pos-primary" disabled={!target} onClick={moveTable}>
            確認轉桌
          </button>
        </Modal>
      )}
      <Dialogs
        r={{
          ...r,
          order: r.layer?.name === 'payment' ? due : order,
          openTable,
          show: close,
          settle,
          leaveCurrent: cancelTable,
        }}
        reset={() => {
          navigate({ view: 'floor', table: 'A03' }, { state: location.state, replace: true })
          reset()
        }}
        capacity={seats(active)}
      />
    </div>
  )
}
export default function RestaurantPage() {
  return (
    <TillSession kind="restaurant" validate={validate}>
      {(reset) => <Restaurant reset={reset} />}
    </TillSession>
  )
}
