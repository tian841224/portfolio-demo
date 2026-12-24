import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight, Clock3, Plus, UserRoundPlus } from 'lucide-react'
import { money, totals } from '../../../features/pos'
import { hours, lengthOf, next, period, time, today } from './model'
import type { Desk } from './SalonPage'

export function Portrait({ index, name }: { index: number; name: string }) {
  return (
    <span aria-hidden="true" className={'lune-person stylist-' + index}>
      {index > 2 && name.slice(0, 1)}
    </span>
  )
}
function Calendar({ desk }: { desk: Desk }) {
  const { s, r, select } = desk
  const [person, set] = useState(s.active?.stylist ?? 0)
  const current = s.team[person] ? person : 0
  const [phone, narrow] = useState(() => !!window.matchMedia?.('(max-width: 680px)').matches)
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const media = window.matchMedia?.('(max-width: 680px)')
    const update = () => narrow(!!media?.matches)
    media?.addEventListener('change', update)
    update()
    return () => media?.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const b = s.active
    if (b) set(b.stylist)
    const selected = sheet.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
    const panel = sheet.current
    if (panel && selected) {
      if (
        selected.offsetTop < panel.scrollTop + 85 ||
        selected.offsetTop + selected.offsetHeight > panel.scrollTop + panel.clientHeight
      )
        panel.scrollTop = Math.max(0, selected.offsetTop - 100)
      if (!phone)
        panel.scrollLeft = Math.max(0, selected.offsetLeft + selected.offsetWidth - panel.clientWidth)
    }
  }, [s.active?.id, s.date, phone])
  const team = s.team.map((p, i) => ({ ...p, i })).filter((p) => !phone || p.i === current)
  const halfHours = hours.flatMap((h) => [h, h + 0.5])
  const can = r.access.can('booking')
  const slot = (col: number, start: number, length: number) => ({
    gridColumn: col + 2,
    gridRow: (start - 10) * 2 + 2 + ' / span ' + length * 2,
  })
  return (
    <>
      {phone && (
        <div className="lu-mobile-staff">
          {s.team.map((p, i) => (
            <button
              key={p.name}
              aria-pressed={i === current}
              onClick={() => {
                set(i)
                sheet.current?.scrollTo?.(0, 0)
                const first = s.pending.find((b) => b.stylist === i)
                if (first) r.select(first.id)
              }}
            >
              <Portrait index={i} name={p.name} />
              {p.name}
            </button>
          ))}
        </div>
      )}
      <div className="lu-grid" ref={sheet} style={{ '--count': team.length } as React.CSSProperties}>
        <div className="lu-corner">
          <Clock3 size={17} />
        </div>
        {hours.map((h, i) => (
          <div className="lu-hour" key={h} style={{ gridRow: i * 2 + 2 + ' / span 2' }}>
            <time>{time(h)}</time>
          </div>
        ))}
        {team.map((p, index) => {
          const entries = s.visible.filter((b) => b.stylist === p.i)
          const off = !p.active || p.off.includes(s.date)
          const availability = s.services.map((entry) =>
            entry.enabled && entry.length ? s.slots(s.date, p.i, entry.length) : [],
          )
          return (
            <div key={p.name} className="lu-column">
              <div className="lu-designer" style={{ gridColumn: index + 2 }}>
                <Portrait index={p.i} name={p.name} />
                <span>
                  {p.name}
                  <small>{off ? '休假' : time(p.from) + ' – ' + time(p.to)}</small>
                </span>
                <b>{entries.length} 位</b>
              </div>
              {halfHours.map((start) => {
                const free = availability.findIndex((slots) => slots.includes(start))
                if (entries.some((b) => start >= b.start && start < b.start + lengthOf(b))) return null
                const busy = off || start < p.from || start >= p.to
                const props = { className: 'lu-gap', style: slot(index, start, 0.5) }
                return busy || !can || free < 0 ? (
                  <div {...props} key={start} data-blocked={busy}>
                    {busy && start === 10 ? '休息' : ''}
                  </div>
                ) : (
                  <button
                    {...props}
                    key={start}
                    aria-label={time(start) + ' ' + p.name + ' 空檔預約'}
                    onClick={() => s.open('new', { stylist: p.i, start, service: free })}
                  >
                    <Plus size={15} />
                    <time>{time(start)}</time>
                  </button>
                )
              })}
              {entries.map((b) => {
                const paid = !r.orders[b.id]
                const service = s.services[b.service]
                return (
                  <button
                    key={b.id}
                    className="lu-slot"
                    style={slot(index, b.start, lengthOf(b))}
                    data-service={service.category}
                    data-paid={paid}
                    aria-pressed={r.active === b.id}
                    onClick={() => select(b.id)}
                  >
                    <b>
                      {b.name} <span className="lu-hidden">· {p.name}</span>
                    </b>{' '}
                    <time>{period(b)}</time>{' '}
                    <span>
                      {service.name}
                      {paid ? ' · 已收款' : b.status && b.status !== '已預約' ? ' · ' + b.status : ''}
                    </span>
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </>
  )
}
export function Schedule({ desk }: { desk: Desk }) {
  const { s, r, view, showDay, select } = desk
  const list = view === 'pending'
  const can = r.access.can('booking')
  return (
    <>
      <div className="lu-day">
        <div>
          <h1>{list ? '待收款' : s.date === today() ? '今日預約' : '預約日程'}</h1>
          <small>{list ? s.pending.length : s.visible.length} 位顧客</small>
        </div>
        <div className="lu-dates">
          <button
            disabled={s.date <= today()}
            onClick={() => showDay(next(s.date, -1))}
            aria-label="前一天"
          >
            <ChevronLeft size={17} />
          </button>
          <input
            type="date"
            aria-label="日程日期"
            value={s.date}
            min={today()}
            onChange={(e) => showDay(e.target.value)}
          />
          <button aria-label="後一天" onClick={() => showDay(next(s.date, 1))}>
            <ChevronRight size={17} />
          </button>
          {s.date !== today() && <button onClick={() => showDay(today())}>今天</button>}
        </div>
        <button disabled={!can} onClick={() => s.open('walk')}>
          <UserRoundPlus size={16} />
          現場開單
        </button>
        <button className="lu-dark" disabled={!can} onClick={() => s.open('new')}>
          <CalendarPlus size={16} />
          新增預約
        </button>
      </div>
      {list ? (
        <div className="lu-list">
          {s.pending.map((b) => (
            <button key={b.id} aria-pressed={r.active === b.id} onClick={() => select(b.id)}>
              <time>{time(b.start)}</time>
              <span>
                <b>{b.name}</b>
                <small>
                  {s.team[b.stylist].name} · {s.services[b.service].name} · {b.status || '已預約'}
                </small>
              </span>
              <strong>{money(totals(r.orders[b.id]).total)}</strong>
              <ChevronRight size={17} />
            </button>
          ))}
          {!s.pending.length && <div className="pos-empty">沒有待收款的服務單</div>}
        </div>
      ) : (
        <Calendar desk={desk} />
      )}
    </>
  )
}
