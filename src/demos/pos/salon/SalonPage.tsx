import { useLayoutEffect, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Plus,
  Scissors,
  Tags,
  Trash2,
} from 'lucide-react'
import { cost, money, totals } from '../../../features/pos'
import { DemoBar, RegisterActions, Modal } from '../Common'
import { Dialogs } from '../Dialogs'
import { StoreOffice } from '../admin/BackOffice'
import { seeds } from '../admin/data'
import { navigation } from '../admin/sections'
import type { Section } from '../admin/business'
import { useOperations } from '../admin/useOperations'
import { useRegister, type Register } from '../useRegister'
import { TillSession } from '../TillSession'
import { BookingEditor } from './BookingEditor'
import {
  dateOf,
  extensionFor,
  inactive,
  lengthOf,
  orders,
  period,
  today,
  useSalon,
  validate,
} from './model'
import { Schedule, Portrait } from './Schedule'
import { Customer, Journal } from './Journey'
import './salon.css'

const workspace = ['desk', 'pending', 'client', 'visits', 'admin'] as const
type View = (typeof workspace)[number]
function useDesk() {
  const r = useRegister({ kind: 'salon', start: 'L023', sequence: 35, brand: 'LUNE 髮藝', orders })
  const s = useSalon(r)
  const ops = useOperations(seeds.salon, r)
  const location = useLocation()
  const navigationType = useNavigationType()
  const [url, navigate] = useSearchParams()
  const [pending, set] = useState<URLSearchParams>()
  const params = pending || url
  const view = workspace.find((v) => v === params.get('view')) || 'desk'
  const tab = navigation('salon').find(([id]) => id === params.get('tab') && id !== 'detail')?.[0]
  const page = tab && tab !== 'detail' ? tab : r.section
  const [add, more] = useState(false)
  useLayoutEffect(() => {
    if (navigationType === 'POP' || url.toString() === pending?.toString()) set(undefined)
    if (navigationType === 'POP') {
      r.show(null)
      r.openBasket(false)
      s.open(null)
      s.ask(null)
      more(false)
      const selected = s.bookings.find((b) => b.id === url.get('booking') && !inactive(b))
      const day = url.get('date')
      if (url.get('view') === 'desk' || url.get('view') === 'pending' || !url.get('view')) {
        if (selected) s.selectDay(dateOf(selected), selected.id)
        else if (day) s.selectDay(day)
      }
    }
  }, [location.key])
  useLayoutEffect(() => {
    if ((s.pending.length || r.active) && !s.pending.some((b) => b.id === r.active))
      r.select(s.pending[0]?.id || '')
  }, [s.pending, r.active])
  function go(view: View, extra: Record<string, string> = {}) {
    r.show(null)
    r.openBasket(false)
    s.open(null)
    s.ask(null)
    more(false)
    const target = { view, ...extra }
    const next = new URLSearchParams(target)
    if (next.toString() === params.toString()) return
    set(next)
    navigate(target, { state: location.state })
  }
  function admin(tab: Section) {
    r.go(tab)
    go('admin', { tab })
  }
  function select(id: string, date = s.date) {
    const receipt = r.history.find((sale) => sale.ticket.number === id)
    if (receipt) return r.show({ name: 'receipt', receipt })
    s.selectDay(date, id)
    go(view === 'pending' ? 'pending' : 'desk', { date, booking: id })
    if (window.matchMedia?.('(max-width: 900px)').matches) r.openBasket(true)
  }
  const showDay = (date: string) => {
    if (!date || date < today()) return
    s.selectDay(date)
    go(view === 'pending' ? 'pending' : 'desk', { date })
  }
  const record = (id: string) => go('visits', { booking: id })
  const book = (id?: string) => go('client', id ? { from: id } : {})
  const office: Register = {
    ...r,
    section: page,
    go: (tab) => admin(typeof tab === 'function' ? tab(page) : tab),
  }
  const confirm = (id: string, date: string) => {
    go('desk', { date, booking: id })
    r.select(id)
  }
  return {
    r,
    s,
    ops,
    office,
    view,
    go,
    params,
    admin,
    select,
    showDay,
    record,
    book,
    add,
    more,
    confirm,
  }
}
export type Desk = ReturnType<typeof useDesk>
function Service({ desk }: { desk: Desk }) {
  const { r, s, more, record } = desk
  const { order } = r
  const b = s.active
  if (!order || !b)
    return (
      <div className="pos-empty">
        <CalendarDays />
        這一天沒有待收款的服務單
        <button disabled={!r.access.can('booking')} onClick={() => s.open('new')}>
          預約時段
        </button>
      </div>
    )
  const { total, saving } = totals(order)
  const current = dateOf(b) === today()
  const started = b.status === '服務中',
    arrived = b.status === '已到店'
  const can = r.access.can('booking')
  return (
    <>
      <div className="lu-head">
        <h2>服務單</h2>
        <button onClick={() => record(b.id)}>
          #{b.id}　履歷
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="lu-client">
        <Portrait index={b.stylist} name={s.team[b.stylist].name} />
        <div>
          <strong>{b.name}</strong>
          <small>
            {s.team[b.stylist].name}　{period(b)}
          </small>
        </div>
        <span>{b.status || '已預約'}</span>
      </div>
      <div className="lu-edit">
        <button disabled={!can || started} onClick={() => s.open(b)}>
          修改預約
        </button>
        <button disabled={!r.access.can('cancel') || started} onClick={() => s.ask(b)}>
          取消預約
        </button>
        {current && (
          <button disabled={!can || started} onClick={() => s.status(b, arrived ? '服務中' : '已到店')}>
            {started ? '服務中' : arrived ? '開始服務' : '顧客到店'}
          </button>
        )}
      </div>
      <div className="lu-lines">
        {order.lines.map((entry, i) => {
          const hours = i ? extensionFor(entry.item.photo) : lengthOf(b) - (b.extension || 0)
          return (
            <div className="lu-line" key={entry.item.photo}>
              <div>
                <b>{entry.item.name}</b>
                <small>
                  {i ? '加購 · ' : '主要服務 · '}
                  {hours ? hours * 60 + ' 分鐘' : '同時進行'}
                </small>
              </div>
              <strong>{money(cost(entry))}</strong>
              {i > 0 && (
                <button
                  disabled={!can || !current}
                  aria-label={'移除' + entry.item.name}
                  onClick={() => s.addon(b, entry.item, true)}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )
        })}
        {current && (
          <button className="lu-plus" onClick={() => more(true)} disabled={!can}>
            <Plus size={18} />
            加購服務
          </button>
        )}
        <button className="lu-note" onClick={() => r.show({ name: 'note' })}>
          <b>髮況與服務備註　{order.note ? '修改' : '新增'}</b>
          {order.note && <span>{order.note}</span>}
        </button>
      </div>
      <div className="lu-total">
        <button disabled={!r.access.can('discount')} onClick={() => r.show({ name: 'discount' })}>
          <Tags size={16} />
          折扣{saving ? ' −' + money(saving) : ''}
        </button>
        <span>合計</span>
        <strong>NT{money(total)}</strong>
      </div>
      <button
        className="pos-primary ticket-pay"
        disabled={!current}
        onClick={() => r.show({ name: 'payment' })}
      >
        {current ? '結帳' : '服務當日開放結帳'}
        <ArrowRight size={17} />
      </button>
    </>
  )
}
function Addons({ desk }: { desk: Desk }) {
  const { s, r, more } = desk
  const b = s.active!
  return (
    <Modal title="加購服務" close={() => more(false)}>
      <p className="lu-caption">本次時段 {period(b)}。延長服務會一併檢查下一筆預約。</p>
      {!s.services.some((item) => !item.length && item.enabled) && <p>目前沒有可用的加購服務。</p>}
      {s.services
        .filter((item) => !item.length && item.enabled)
        .map((item) => {
          const included = r.order?.lines.some((entry) => entry.item.photo === item.photo)
          const extra = extensionFor(item.photo)
          const conflict =
            !!extra &&
            (!s.slots(dateOf(b), b.stylist, lengthOf(b) + extra, b.id).includes(b.start) ||
              s.memberBusy(b.member, dateOf(b), b.start, lengthOf(b) + extra, b.id))
          return (
            <button
              key={item.photo}
              className="lu-addon"
              disabled={included || conflict}
              onClick={() => {
                s.addon(b, item)
                more(false)
              }}
            >
              <span>
                {item.name}
                <small>
                  {included
                    ? '已加入'
                    : conflict
                      ? '需多 30 分鐘，空檔不足'
                      : extra
                        ? '延長 30 分鐘'
                        : '與主服務同時進行'}
                </small>
              </span>
              <strong>{money(item.price)}</strong>
              <Plus size={17} />
            </button>
          )
        })}
    </Modal>
  )
}
function Salon({ reset }: { reset: () => void }) {
  const desk = useDesk()
  const { r, s, view, go, admin, book } = desk
  const isOffice = view === 'admin'
  const deskMode = view === 'desk' || view === 'pending'
  const can = r.access.can('booking')
  const service = <Service desk={desk} />
  const settle: Register['settle'] = (method, paid, member, invoice, rate) => {
    const b = s.active
    if (
      !b ||
      !r.order ||
      dateOf(b) !== today() ||
      r.history.some((h) => h.ticket.number === b.id) ||
      paid < totals(r.order).total
    )
      return
    s.record(b.id, '完成服務　' + method + ' ' + money(totals(r.order).total))
    r.settle(method, paid, member, invoice, rate)
  }
  return (
    <div className="pos pos-salon">
      <DemoBar register={r} onReturn={isOffice ? () => go('desk') : undefined} />
      <StoreOffice
        kind="salon"
        ops={desk.ops}
        salon={s}
        r={desk.office}
        visible={isOffice}
        close={() => go('desk', { date: s.date })}
      />
      {!isOffice && (
        <>
          <header className="lu-mast">
            <div>
              <svg viewBox="0 0 42 42" fill="currentColor" aria-hidden="true">
                <path d="M22 2A19 19 0 1 0 40 25 17 17 0 0 1 22 2Z" />
                <path d="M31 3Q31 13 41 14 31 15 31 25 30 15 20 14 30 13 31 3Z" />
              </svg>
              <strong>LUNE</strong>
              <span>敦南店</span>
            </div>
            <nav aria-label="櫃檯功能">
              <button aria-pressed={view === 'desk'} onClick={() => go('desk', { date: s.date })}>
                日程表
              </button>
              <button aria-pressed={view === 'pending'} onClick={() => go('pending', { date: s.date })}>
                待收款
              </button>
              <button aria-pressed={view === 'client'} onClick={() => book()}>
                顧客預約
              </button>
              <button aria-pressed={view === 'visits'} onClick={() => go('visits')}>
                服務紀錄
              </button>
              <button onClick={() => admin('designers')}>設計師</button>
              <button onClick={() => admin('settlement')}>結算</button>
              <RegisterActions register={r} openAdmin={() => admin('overview')} size={16} />
            </nav>
          </header>
          {deskMode ? (
            <main className="pos-work">
              <section className="pos-main lu-work">
                <Schedule desk={desk} />
              </section>
              <aside aria-label="服務單" className="pos-basket">
                {service}
              </aside>
              <div className="pos-dock">
                {r.order && s.active ? (
                  <button className="pos-primary" onClick={() => r.openBasket(true)}>
                    <Scissors size={18} />
                    {s.active.name} · 服務單<b>NT{money(totals(r.order).total)}</b>
                    <ChevronRight size={17} />
                  </button>
                ) : (
                  <button className="pos-primary" disabled={!can} onClick={() => s.open('new')}>
                    選擇預約時段
                  </button>
                )}
              </div>
              {r.basket && s.active && (
                <Modal title="服務單" sheet close={() => r.openBasket(false)}>
                  <button className="pos-close-sheet" onClick={() => r.openBasket(false)}>
                    <ChevronDown size={18} />
                    收起服務單
                  </button>
                  <div className="pos-basket">{service}</div>
                </Modal>
              )}
            </main>
          ) : view === 'client' ? (
            <Customer key={desk.params.toString()} desk={desk} />
          ) : (
            <Journal desk={desk} />
          )}
          {desk.add && s.active && <Addons desk={desk} />}
        </>
      )}
      {(s.editor || s.cancel) && <BookingEditor s={s} r={r} admin={isOffice} onSave={desk.confirm} />}
      <Dialogs
        r={{ ...r, settle }}
        rate={s.active && s.team[s.active.stylist].rate}
        reset={() => {
          go('desk')
          reset()
        }}
      />
    </div>
  )
}
export default function SalonPage() {
  return (
    <TillSession kind="salon" validate={validate}>
      {(reset) => <Salon reset={reset} />}
    </TillSession>
  )
}
