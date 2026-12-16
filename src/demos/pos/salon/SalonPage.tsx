import { useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, ChevronRight, Clock3, History, ListChecks, PencilLine, Plus, Scissors, Store, Tags, Trash2, UserRoundPlus } from 'lucide-react'
import { cost, line, money, ticket, totals, type Product } from '../../../features/pos.ts'
import { Clock, DemoBar, Modal } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
import { useRegister, type Register } from '../useRegister.ts'
import './salon.css'

const staff = ['Nina', 'Kai', 'Zoe']
const hours = Array.from({ length: 9 }, (_, i) => 10 + i)
const time = (hour: number) => Math.floor(hour) + (hour % 1 ? ':30' : ':00')
const day = () => new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date())
const menu = [
  ['設計剪髮', 900, 1, '剪髮'], ['質感染髮', 2400, 2, '染髮'], ['柔霧燙髮', 3200, 2, '燙髮'],
  ['深層護髮', 1400, 1.5, '護理'], ['頭皮養護', 1200, 1, '護理'], ['洗髮造型', 650, 1, '造型'],
] as const
const services = [...menu, ['結構修護', 650, 0, '護理'], ['頭皮舒壓', 350, 0, '護理'], ['護色髮膜', 450, 0, '護理']] as const
const products: Product[] = services.map(([name, price, , category], photo) => ({ name, price, photo, category, variants: [['單次', 0]] }))

interface Booking { id: string, name: string, start: number, stylist: number, service: number }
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
const period = (b: Booking) => time(b.start) + ' – ' + time(b.start + duration(b.service))
const customer = (b: Booking) => b.name + ' · ' + staff[b.stylist]
const orders = Object.fromEntries(sample.map(b => [b.id, ticket(b.id, customer(b), [
  line(products[b.service]), ...(b.id === 'L023' ? [line(products[6])] : []),
])]))

function Mark() {
  return <svg viewBox="0 0 42 42" fill="currentColor" aria-hidden="true">
    <path d="M22 2A19 19 0 1 0 40 25 17 17 0 0 1 22 2Z" />
    <path d="M31 3Q31 13 41 14 31 15 31 25 30 15 20 14 30 13 31 3Z" />
  </svg>
}

function NewService({ bookings, create }: { bookings: Booking[], create: (info: Omit<Booking,'id'>) => void }) {
  const [name, setName] = useState('')
  const [stylist, choose] = useState(0)
  const [service, select] = useState(0)
  const [start, setStart] = useState(0)
  const available = hours.flatMap(hour => [hour, hour + .5]).filter(hour => {
    const end = hour + duration(service)
    return end <= 19 && !bookings.some(b => b.stylist === stylist && b.start < end && hour < b.start + duration(b.service))
  })
  const selected = available.includes(start) ? start : available[0]
  return <form className="lune-form" onSubmit={e => {
    e.preventDefault()
    if (selected) create({ name: name.trim() || '現場客', service, stylist, start: selected })
  }}>
    <label>顧客稱呼<input value={name} placeholder="現場客" maxLength={12} onChange={e => setName(e.target.value)} /></label>
    <label>設計師<select value={stylist} onChange={e => choose(Number(e.target.value))}>
      {staff.map((s,i) => <option key={s} value={i}>{s}</option>)}
    </select></label>
    <label>主要服務<select value={service} onChange={e => select(Number(e.target.value))}>
      {menu.map(([title,price,hours],i) => <option key={title} value={i}>{title} · {hours * 60} 分 · {money(price)}</option>)}
    </select></label>
    <label>今日空檔<select value={selected ?? ''} disabled={!selected} onChange={e => setStart(Number(e.target.value))}>
      {!selected && <option value="">沒有足夠空檔，請改選其他設計師</option>}
      {available.map(h => <option key={h} value={h}>{time(h)} – {time(h + duration(service))}</option>)}
    </select></label>
    <button type="submit" disabled={!selected} className="pos-primary">建立服務單</button>
  </form>
}

function Service({ r, booking, add, create }: { r: Register, booking?: Booking, add: () => void, create: () => void }) {
  const { order } = r
  if (!order || !booking) return <div className="pos-empty"><Check />所有服務單都已結帳<button onClick={create}>現場開單</button></div>
  const { subtotal, total, saving } = totals(order)
  return <>
    <div className="lune-order-head"><h2>服務單</h2><span>#{order.number}</span></div>
    <div className="lune-client">
      <span>{booking.name.slice(0, 1)}</span>
      <div><strong>{booking.name}</strong><small><Clock3 size={14} />{period(booking)} · {staff[booking.stylist]}</small></div>
    </div>
    <div className="lune-lines">
      {order.lines.map((entry,i) => <div className="lune-row" key={entry.item.photo}>
        <span data-service={entry.item.category}><b>{entry.item.name}</b><small>{i === 0 ? '預約時段 · ' + duration(booking.service) * 60 + ' 分鐘' : '加購服務'}</small></span>
        <strong>{money(cost(entry))}</strong>
        {i > 0 && <button aria-label={'移除' + entry.item.name} onClick={() => r.change({ ...entry, qty: 0 }, entry)}><Trash2 size={16} /></button>}
      </div>)}
      <button className="lune-more" onClick={add}><Plus size={18} />加購服務</button>
    </div>
    <div className="ticket-actions">
      <button onClick={() => r.show({ name: 'discount' })} aria-pressed={!!saving}><Tags size={17} />折扣</button>
      <button onClick={() => r.show({ name: 'note' })} aria-pressed={!!order.note}><PencilLine size={16} />備註</button>
    </div>
    {order.note && <button className="ticket-note" onClick={() => r.show({ name: 'note' })}>{order.note}</button>}
    <div className="ticket-summary">
      <div>小計<b>{money(subtotal)}</b></div><div>折扣{saving ? ' ' + order.discount + '%' : ''}<b>{saving ? '−' : ''}{money(saving)}</b></div>
      <div>合計<strong>NT{money(total)}</strong></div>
    </div>
    <button className="pos-primary ticket-pay" onClick={() => r.show({ name: 'payment' })}>結帳 <ArrowRight size={20} /></button>
  </>
}

function Salon({ reset }: { reset: () => void }) {
  const r = useRegister({ kind: 'salon', start: 'L023', sequence: 35, brand: 'LUNE 髮藝', orders })
  const [admin, setAdmin] = useOffice()
  const [bookings, setBookings] = useState(sample)
  const [list, setList] = useState(false)
  const [panel, setPanel] = useState<'create' | 'add' | null>(null)
  const active = bookings.find(b => b.id === r.active)
  const pending = bookings.filter(b => r.orders[b.id]).sort((a,b) => a.start - b.start)
  const select = (id: string) => {
    const receipt = r.history.find(entry => entry.ticket.number === id)
    if (receipt) return r.show({ name: 'receipt', receipt })
    r.select(id)
    if (window.matchMedia?.('(max-width: 900px)').matches) r.openBasket(true)
  }
  const create = () => setPanel('create')
  const service = <Service r={r} booking={active} add={() => setPanel('add')} create={create} />
  return <div className="pos pos-salon">
    <DemoBar register={r} admin={!!admin} toggleAdmin={() => setAdmin(!admin)} />
    {admin !== null && <BackOffice kind="salon" receipts={r.history} visible={admin} />}
    {!admin && <>
    <header className="lune-head">
      <div><Mark /><strong>LUNE</strong><span>髮藝</span></div>
      <span><Store size={16} />敦南店</span>
      <Clock />
      <button onClick={create}><UserRoundPlus size={18} />現場開單</button>
    </header>
    <div className="lune-shell">
      <nav aria-label="櫃檯功能">
        <button aria-pressed={!list} onClick={() => setList(false)}><CalendarDays />日程表</button>
        <button aria-pressed={list} onClick={() => setList(true)}><ListChecks />待收款</button>
        <button onClick={() => r.show({ name: 'history' })}><History />交易紀錄</button>
      </nav>
      <main className="pos-work">
        <section className="pos-main">
          <div className="lune-tools">
            <h1>{list ? '待收款' : '今日預約'}<span>{list ? pending.length : bookings.length}</span></h1>
            <span><CalendarDays size={17} />{day()}</span>
          </div>
          {list ? <div className="lune-list">
            {pending.map(b => <button key={b.id} aria-pressed={r.active === b.id} onClick={() => select(b.id)}>
              <time>{time(b.start)}</time>
              <span data-service={menu[b.service][3]}><b>{b.name}</b><small>{staff[b.stylist]} · {menu[b.service][0]}</small></span>
              <strong>{money(totals(r.orders[b.id]).total)}</strong><ChevronRight size={17} />
            </button>)}
            {!pending.length && <div className="pos-empty">今日服務單已全數結清</div>}
          </div> : <>
            <div className="lune-people">
              <Clock3 size={17} />
              {staff.map((name,i) => <div key={name}><span className={'lune-person stylist-' + i} />{name}</div>)}
            </div>
            <div className="lune-scroll" aria-label="今日預約時段">
              <div className="lune-schedule">
                {hours.map((h,i) => <div className="lune-hour" key={h} style={{ gridRow: (i*2+1) + ' / span 2' }}><time>{time(h)}</time></div>)}
                {bookings.map(b => {
                  const paid = !r.orders[b.id]
                  return <button key={b.id} className="lune-slot" data-service={menu[b.service][3]} data-paid={paid}
                    aria-pressed={r.active === b.id} aria-label={customer(b) + ' ' + period(b) + ' ' + menu[b.service][0] + (paid ? ' 已收款' : '')}
                    style={{ gridColumn: b.stylist + 2, gridRow: ((b.start - 10) * 2 + 1) + ' / span ' + duration(b.service) * 2 }}
                    onClick={() => select(b.id)}>
                    <small>{period(b)}</small>
                    <b>{b.name}</b>
                    <span>{paid ? '已收款' : menu[b.service][0]}</span>
                    {(paid || r.active === b.id) && <Check size={16} />}
                  </button>
                })}
              </div>
            </div>
          </>}
        </section>
        <aside className="pos-basket" aria-label="服務單">{service}</aside>
        <div className="pos-dock">
          {r.order ? <button className="pos-primary" onClick={() => r.openBasket(true)}>
            <Scissors size={18} /><span>{active?.name} · 服務單</span> <b>NT{money(totals(r.order).total)}</b><ChevronRight size={17} /></button>
            : <button className="pos-primary" onClick={create}>新增現場客</button>}
        </div>
        {r.basket && <Modal title="服務單" sheet close={() => r.openBasket(false)}>
          <button className="pos-close-sheet" onClick={() => r.openBasket(false)}><ChevronDown size={18} />收起服務單</button>
          <div className="pos-basket">{service}</div>
        </Modal>}
      </main>
    </div>
    {panel === 'create' && <Modal title="現場開單" close={() => setPanel(null)}>
      <NewService bookings={bookings} create={info => {
        const id = r.openService(info.name + ' · ' + staff[info.stylist], line(products[info.service]))
        setBookings([...bookings, { ...info, id }])
        setPanel(null)
        select(id)
      }} />
    </Modal>}
    {panel === 'add' && <Modal title="加購服務" close={() => setPanel(null)}>
      <div className="lune-addons">
        {products.slice(6).map(item => {
          const selected = r.order?.lines.some(entry => entry.item === item)
          return <button key={item.photo} disabled={selected} onClick={() => { r.change(line(item)); setPanel(null) }}>
            {item.name}<strong>{money(item.price)}</strong>{selected ? <Check size={18} /> : <Plus size={18} />}
          </button>
        })}
      </div>
    </Modal>}
    </>}
    <Dialogs r={r} reset={reset} />
  </div>
}

export default function SalonPage() {
  const [version, set] = useState(0)
  return <Salon key={version} reset={() => set(version + 1)} />
}
