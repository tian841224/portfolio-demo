import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, ChevronRight, Clock3, History, ChevronLeft, UsersRound, Calculator, CalendarPlus, ListChecks, PencilLine, Plus, Scissors, Store, Tags, Trash2, UserRoundPlus } from 'lucide-react'
import { cost, line, money, totals } from '../../../features/pos.ts'
import { Clock, DemoBar, Modal } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
import { useRegister, type Register } from '../useRegister.ts'
import { BookingEditor } from './BookingEditor.tsx'
import './salon.css'

import { hours, time, today, next, orders, period, lengthOf, useSalon, type Booking, type SalonModel } from './model.ts'

function Mark() {
  return <svg viewBox="0 0 42 42" fill="currentColor" aria-hidden="true">
    <path d="M22 2A19 19 0 1 0 40 25 17 17 0 0 1 22 2Z" />
    <path d="M31 3Q31 13 41 14 31 15 31 25 30 15 20 14 30 13 31 3Z" />
  </svg>
}

function Service({ r, s, booking, add, create }: { r: Register, s: SalonModel, booking?: Booking, add: () => void, create: () => void }) {
  const { order } = r
  if (!order || !booking) return <div className="pos-empty"><Check />尚無待收款的服務單<button disabled={!r.access.can('booking')} onClick={create}>預約時段</button></div>
  const { subtotal, total, saving } = totals(order)
  return <>
    <div className="lune-order-head"><h2>服務單</h2><span>#{order.number}</span></div>
    <div className="lune-client">
      <span>{booking.name.slice(0, 1)}</span>
      <div><strong>{booking.name}</strong><small><Clock3 size={14} />{period(booking)} · {s.team[booking.stylist].name}</small></div>
    </div>
    <div className="lune-edit">
      <button disabled={!r.access.can('booking')} onClick={()=>s.open(booking)}>修改預約</button>
      <button disabled={!r.access.can('cancel')} onClick={()=>s.ask(booking)}>取消預約</button>
      <button disabled={!r.access.can('booking')||booking.status==='服務中'} onClick={()=>s.status(booking,booking.status==='已到店'?'服務中':'已到店')}>{booking.status==='已到店'?'開始服務':booking.status==='服務中'?'服務中':'顧客到店'}</button>
    </div>
    <div className="lune-lines">
      {order.lines.map((entry,i) => <div className="lune-row" key={entry.item.photo}>
        <span data-service={entry.item.category}><b>{entry.item.name}</b><small>{i === 0 ? '預約時段 · ' + lengthOf(booking) * 60 + ' 分鐘' : '加購服務'}</small></span>
        <strong>{money(cost(entry))}</strong>
        {i > 0 && <button aria-label={'移除' + entry.item.name} onClick={() => r.change({ ...entry, qty: 0 }, entry)}><Trash2 size={16} /></button>}
      </div>)}
      <button className="lune-more" onClick={add}><Plus size={18} />加購服務</button>
    </div>
    <div className="ticket-actions">
      <button disabled={!r.access.can('discount')} onClick={() => r.show({ name: 'discount' })} aria-pressed={!!saving}><Tags size={17} />折扣</button>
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
  const s=useSalon(r)
  const [list,setList]=useState(false)
  const [add,setAdd]=useState(false)
  const {active,customer,pending,visible:bookings}=s
  const menu=s.services
  const staff=s.team.map(p=>p.name)
  const manage=(tab:'designers'|'settlement'|'calendar')=>{
    r.openBasket(false);r.go(tab);setAdmin(true)
  }
  useEffect(()=>{
    if (!pending.some(b=>b.id===r.active)) r.select(pending[0]?.id||'')
  }, [r.active,pending,r.select])
  const select = (id: string) => {
    const receipt = r.history.find(entry => entry.ticket.number === id)
    if (receipt) return r.show({ name: 'receipt', receipt })
    r.select(id)
    if (window.matchMedia?.('(max-width: 900px)').matches) r.openBasket(true)
  }
  const create = () => s.open('new')
  const service = <Service r={r} s={s} booking={active} add={() => setAdd(true)} create={create} />
  return <div className="pos pos-salon">
    <DemoBar register={r} admin={!!admin} toggleAdmin={() => setAdmin(!admin)} />
    {admin !== null && <BackOffice salon={s} kind="salon" r={r} visible={admin} close={() => setAdmin(false)} />}
    {!admin && <>
    <header className="lune-head">
      <div><Mark /><strong>LUNE</strong><span>髮藝</span></div>
      <span><Store size={16} />敦南店</span>
      <Clock />
      <button className="lune-walk" disabled={!r.access.can('booking')} onClick={()=>s.open('walk')}><UserRoundPlus size={17}/>現場開單</button>
      <button disabled={!r.access.can('booking')} onClick={create}><CalendarPlus size={17}/>新增預約</button>
    </header>
    <div className="lune-shell">
      <nav aria-label="櫃檯功能">
        <button aria-pressed={!list} onClick={() => setList(false)}><CalendarDays />日程表</button>
        <button aria-pressed={list} onClick={() => setList(true)}><ListChecks />待收款</button>
        <button onClick={()=>manage('designers')}><UsersRound/>設計師</button>
        <button onClick={()=>manage('settlement')}><Calculator/>結算</button>
        <button onClick={() => r.show({ name: 'history' })}><History />交易紀錄</button>
      </nav>
      <main className="pos-work">
        <section className="pos-main">
          <div className="lune-tools">
            <h1>{list ? '待收款' : s.date===today()?'今日預約':'預約日程'}<span>{list ? pending.length : bookings.length}</span></h1>
            <div className="lune-date">
              <button disabled={s.date<=today()} onClick={()=>s.selectDay(next(s.date,-1))} aria-label="前一天"><ChevronLeft size={16}/></button>
              <input type="date" aria-label="日程日期" min={today()} value={s.date} onChange={e=>s.selectDay(e.target.value)}/>
              <button onClick={()=>s.selectDay(next(s.date,1))} aria-label="後一天"><ChevronRight size={16}/></button>
              {s.date!==today()&&<button onClick={()=>s.selectDay(today())}>今天</button>}
            </div>
          </div>
          {list ? <div className="lune-list">
            {pending.map(b => <button key={b.id} aria-pressed={r.active === b.id} onClick={() => select(b.id)}>
              <time>{time(b.start)}</time>
              <span data-service={menu[b.service].category}><b>{b.name}</b><small>{staff[b.stylist]} · {menu[b.service].name}</small></span>
              <strong>{money(totals(r.orders[b.id]).total)}</strong><ChevronRight size={17} />
            </button>)}
            {!pending.length && <div className="pos-empty">今日服務單已全數結清</div>}
          </div> : <>
            <div className="lune-board" style={{'--people':staff.length} as React.CSSProperties}>
            <div className="lune-people">
              <Clock3 size={17} />
              {staff.map((name,i) => <div key={name}><span className={'lune-person stylist-' + i}>{i>2&&name[0]}</span>
                <span>{name}{(!s.team[i].active||s.team[i].off.includes(s.date))&&<small>休假</small>}</span></div>)}
            </div>
            <div className="lune-scroll" aria-label="今日預約時段">
              <div className="lune-schedule">
                {s.team.flatMap((p,i)=>{
                  const dayOff=!p.active||p.off.includes(s.date)
                  const gaps=dayOff?[[10,19]]:[[10,p.from],[p.to,19]]
                  return gaps.filter(([start,end])=>end>start).map(([start,end])=><div key={i+'-'+start} className="lune-off" style={{gridColumn:i+2,gridRow:((start-10)*2+1)+' / span '+(end-start)*2}}>休息</div>)
                })}
                {hours.map((h,i) => <div className="lune-hour" key={h} style={{ gridRow: (i*2+1) + ' / span 2' }}><time>{time(h)}</time></div>)}
                {bookings.map(b => {
                  const paid = !r.orders[b.id]
                  return <button key={b.id} className="lune-slot" data-service={menu[b.service].category} data-paid={paid}
                    aria-pressed={r.active === b.id} aria-label={customer(b) + ' ' + period(b) + ' ' + menu[b.service].name + (paid ? ' 已收款' : '')}
                    style={{ gridColumn: b.stylist + 2, gridRow: ((b.start - 10) * 2 + 1) + ' / span ' + lengthOf(b) * 2 }}
                    onClick={() => select(b.id)}>
                    <small>{period(b)}</small>
                    <b>{b.name}</b>
                    <span>{paid ? '已收款' : menu[b.service].name}{!paid&&b.status&&b.status!=='已預約'&&' · '+b.status}</span>
                    {(paid || r.active === b.id) && <Check size={16} />}
                  </button>
                })}
              </div>
            </div>
            </div>
          </>}
        </section>
        <aside className="pos-basket" aria-label="服務單">{service}</aside>
        <div className="pos-dock">
          {r.order ? <button className="pos-primary" onClick={() => r.openBasket(true)}>
            <Scissors size={18} /><span>{active?.name} · 服務單</span> <b>NT{money(totals(r.order).total)}</b><ChevronRight size={17} /></button>
            : <button className="pos-primary" disabled={!r.access.can('booking')} onClick={create}>新增預約</button>}
        </div>
        {r.basket && <Modal title="服務單" sheet close={() => r.openBasket(false)}>
          <button className="pos-close-sheet" onClick={() => r.openBasket(false)}><ChevronDown size={18} />收起服務單</button>
          <div className="pos-basket">{service}</div>
        </Modal>}
      </main>
    </div>
    {add && <Modal title="加購服務" close={() => setAdd(false)}>
      <div className="lune-addons">
        {!menu.some(item=>!item.length&&item.enabled)&&<p className="pos-explain">目前沒有可用的加購服務。</p>}
        {menu.filter(item=>!item.length&&item.enabled).map(item => {
          const selected = r.order?.lines.some(entry => entry.item.photo === item.photo)
          return <button key={item.photo} disabled={selected} onClick={() => { r.change(line(item)); setAdd(false) }}>
            {item.name}<strong>{money(item.price)}</strong>{selected ? <Check size={18} /> : <Plus size={18} />}
          </button>
        })}
      </div>
    </Modal>}
    </>}
    {(s.editor||s.cancel)&&<BookingEditor s={s} r={r} admin={!!admin}/>}
    <Dialogs r={r} rate={active&&s.team[active.stylist].rate} reset={reset} />
  </div>
}

export default function SalonPage() {
  const [version, set] = useState(0)
  return <Salon key={version} reset={() => set(version + 1)} />
}
