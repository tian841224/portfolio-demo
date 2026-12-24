import { useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarCheck2, ChevronRight, Clock3, RotateCcw } from 'lucide-react'
import { money, totals } from '../../../features/pos'
import { SearchField } from '../Common'
import { dateOf, inactive, next, period, time, today, type Booking } from './model'
import { Portrait } from './Schedule'
import type { Desk } from './SalonPage'

export function Customer({ desk }: { desk: Desk }) {
  const { r, s, go, params, select } = desk
  const previous = s.bookings.find((b) => b.id === params.get('from') && !r.orders[b.id])
  const booked = s.bookings.find(
    (b) => b.id === params.get('booking') || (previous && b.from === previous.id && !inactive(b)),
  )
  const initial = next(today(), previous ? 42 : 1)
  const [date, day] = useState(initial)
  const [service, setService] = useState(
    previous && s.services[previous.service]?.enabled
      ? previous.service
      : s.services.findIndex((p) => p.enabled && p.length > 0),
  )
  const [preferred, pick] = useState(previous?.stylist ?? -1)
  const [start, choose] = useState('')
  const [name, write] = useState(previous?.name || '')
  const [issue, warn] = useState('')
  const item = s.services[service]
  const staff = s.team.map((p, i) => ({ ...p, i, slots: s.slots(date, i, item.length) }))
  const choices = staff
    .filter((p) => preferred < 0 || p.i === preferred)
    .flatMap((p) => p.slots.map((hour) => ({ p, hour, key: p.i + '-' + hour })))
    .sort((a, b) => a.hour - b.hour)
  const selected = choices.find((o) => o.key === start)
  const times = [...new Set(choices.map((o) => o.hour))]
  const can = r.access.can('booking')
  const update = (nextDate: string) => {
    choose('')
    day(nextDate)
    warn('')
  }
  if (booked) {
    const paid = r.history.find((h) => h.ticket.number === booked.id)
    const order = r.orders[booked.id] || paid?.ticket
    const artist = s.team[booked.stylist]
    return (
      <main className="lu-success">
        <div>
          <CalendarCheck2 size={32} />
          <h1>
            {paid
              ? '已完成服務'
              : inactive(booked) || booked.status === '服務中' || booked.status === '已到店'
                ? booked.status
                : '預約完成'}
          </h1>
          <p>
            {booked.name}　#{booked.id}
          </p>
          <section>
            <Portrait index={booked.stylist} name={artist.name} />
            <div>
              <h2>
                {artist.name} · {s.services[booked.service].name}
              </h2>
              <p>
                {dateOf(booked)}　{period(booked)}
              </p>
            </div>
            <b>{order && money(totals(order).total)}</b>
          </section>
          {r.orders[booked.id] && (
            <button className="pos-primary" onClick={() => select(booked.id, dateOf(booked))}>
              查看櫃檯服務單
              <ArrowRight size={17} />
            </button>
          )}
          <button className="lu-link" onClick={() => go('client')}>
            再約其他時段
          </button>
        </div>
      </main>
    )
  }
  return (
    <main className="lu-customer">
      <section className="lu-pick">
        <h1>{previous ? '安排回訪' : '預約敦南店'}</h1>
        <p>服務費用依所選項目計算，到店後付款。</p>
        <h2>01　選擇服務</h2>
        <div className="lu-catalog">
          {s.services.map(
            (p, i) =>
              p.length > 0 &&
              p.enabled && (
                <button
                  key={p.name}
                  aria-pressed={i === service}
                  onClick={() => {
                    choose('')
                    setService(i)
                  }}
                >
                  <span>
                    {p.name}
                    <small>{p.length * 60} 分鐘</small>
                  </span>
                  <b>{money(p.price)}</b>
                </button>
              ),
          )}
        </div>
        <h2>02　指定設計師</h2>
        <div className="lu-choose">
          <button
            aria-pressed={preferred === -1}
            onClick={() => {
              choose('')
              pick(-1)
            }}
          >
            不指定
          </button>
          {staff.map((p) => (
            <button
              key={p.name}
              aria-pressed={preferred === p.i}
              onClick={() => {
                pick(p.i)
                choose('')
              }}
            >
              <Portrait index={p.i} name={p.name} />
              <span>
                {p.name}
                <small>{!p.active || p.off.includes(date) ? '當日休假' : p.specialty}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="lu-date-field">
          <h2>03　可約時段</h2>
          <input
            aria-label="希望日期"
            type="date"
            min={today()}
            value={date}
            onChange={(e) => update(e.target.value)}
          />
        </div>
        <div className="lu-days">
          {Array.from({ length: 7 }, (_, i) => {
            const value = next(date || today(), i)
            const wd = '日一二三四五六'[new Date(value + 'T12:00:00').getDay()]
            return (
              <button key={value} aria-pressed={value === date} onClick={() => update(value)}>
                <small>週{wd}</small>
                {value.slice(5).replace('-', '/')}
              </button>
            )
          })}
        </div>
        {!times.length ? (
          <p className="lu-empty">這一天沒有足夠的連續空檔。請改選日期或不指定設計師。</p>
        ) : (
          <div className="lu-times">
            {times.map((hour) => {
              const options = choices.filter((o) => o.hour === hour)
              return (
                <button
                  key={hour}
                  aria-pressed={selected?.hour === hour}
                  onClick={() => choose(options[0].key)}
                >
                  <b>{time(hour)}</b>
                  <small>{options[0].p.name}</small>
                </button>
              )
            })}
          </div>
        )}
      </section>
      <form
        className="lu-summary"
        onSubmit={(e) => {
          e.preventDefault()
          if (!selected || !name.trim() || !can) return
          const id = s.save({
            name: name.trim(),
            date,
            start: selected.hour,
            service,
            stylist: selected.p.i,
            status: '已預約',
            origin: previous ? '回訪' : '網路預約',
            member: previous?.name === name.trim() ? previous.member : undefined,
            from: previous?.id,
          })
          if (id) go('client', { booking: id })
          else warn('時段已被占用或與會員預約重疊，請重新選擇。')
        }}
      >
        <h2>確認預約</h2>
        <dl>
          <div>
            <dt>服務</dt>
            <dd>{item.name}</dd>
          </div>
          <div>
            <dt>設計師</dt>
            <dd>{selected?.p.name || staff[preferred]?.name || '不指定'}</dd>
          </div>
          <div>
            <dt>日期</dt>
            <dd>{date || '待選擇'}</dd>
          </div>
          <div>
            <dt>到店時間</dt>
            <dd>
              {selected ? time(selected.hour) + ' – ' + time(selected.hour + item.length) : '請選時段'}
            </dd>
          </div>
          <div>
            <dt>費用</dt>
            <dd>{money(item.price)}</dd>
          </div>
        </dl>
        <label>
          顧客稱呼
          <input
            readOnly={!!previous}
            value={name}
            required
            maxLength={12}
            placeholder="暱稱即可"
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <button className="pos-primary" disabled={!selected || !name.trim() || !can}>
          送出預約 <ArrowRight size={17} />
        </button>
        <p>
          {!can ? '目前的體驗身分沒有預約權限。' : issue || '僅供流程體驗，不會送出個人資料或收費。'}
        </p>
      </form>
    </main>
  )
}

function Visit({ desk, b }: { desk: Desk; b: Booking }) {
  const { s, r, book, go, select } = desk
  const receipt = r.history.find((h) => h.ticket.number === b.id)
  const sale = r.orders[b.id] || receipt?.ticket
  const follow = s.bookings.find((entry) => entry.from === b.id && !inactive(entry))
  const status = receipt ? '已收款' : b.status || '已預約'
  const person = s.team[b.stylist]
  return (
    <section className="lu-file">
      <button className="lu-link" onClick={() => go('visits')}>
        <ArrowLeft size={16} />
        所有紀錄
      </button>
      <div className="lu-file-name">
        <h1>{b.name}</h1>
        <span>
          {status} · #{b.id}
        </span>
      </div>
      <p>
        {dateOf(b)}　{period(b)}　{person.name}
      </p>
      <h2>服務內容</h2>
      {sale ? (
        sale.lines.map((l) => (
          <div className="lu-file-price" key={l.item.photo}>
            {l.item.name}
            <b>{money(l.item.price)}</b>
          </div>
        ))
      ) : (
        <p>{s.services[b.service].name}</p>
      )}
      {sale && !!totals(sale).saving && (
        <div className="lu-file-price">
          折扣<b>−{money(totals(sale).saving)}</b>
        </div>
      )}
      {sale && (
        <div className="lu-file-price">
          合計<b>{money(totals(sale).total)}</b>
        </div>
      )}
      {sale?.note && <p className="lu-hair">{sale.note}</p>}
      {receipt ? (
        <button className="lu-link" onClick={() => r.show({ name: 'receipt', receipt })}>
          查看收據
          <ChevronRight size={14} />
        </button>
      ) : (
        !inactive(b) && (
          <button className="lu-link" onClick={() => select(b.id, dateOf(b))}>
            回到服務單
            <ChevronRight size={14} />
          </button>
        )
      )}
      <h2>預約歷程</h2>
      {!b.origin && <p className="lu-trail">櫃檯預約　#{b.id}</p>}
      {s.log
        .filter((l) => l.id === b.id)
        .reverse()
        .map((l, i) => (
          <div className="lu-trail" key={i}>
            {l.text}
            <small>
              {l.date}　{l.actor}
            </small>
          </div>
        ))}
      {b.from && (
        <button className="lu-link" onClick={() => desk.record(b.from!)}>
          前次服務 #{b.from}
        </button>
      )}
      {follow ? (
        <button className="pos-primary" onClick={() => desk.record(follow.id)}>
          回訪預約　{dateOf(follow)}
          <ArrowRight size={16} />
        </button>
      ) : (
        (receipt || inactive(b)) && (
          <button
            className="pos-primary"
            disabled={!r.access.can('booking')}
            onClick={() => book(b.id)}
          >
            <RotateCcw size={16} />
            預約下次回訪
          </button>
        )
      )}
    </section>
  )
}

export function Journal({ desk }: { desk: Desk }) {
  const { r, s, params, record } = desk
  const [value, search] = useState('')
  const selected = s.bookings.find((b) => b.id === params.get('booking'))
  const rows = s.bookings
    .filter((b) =>
      (b.name + b.id + s.team[b.stylist].name)
        .toLowerCase()
        .includes(value.trim().toLowerCase().replace(/^#/, '')),
    )
    .reverse()
  return (
    <main className="lu-journal" data-open={!!selected}>
      <section className="lu-files">
        <h1>服務紀錄</h1>
        <SearchField value={value} set={search} placeholder="搜尋顧客、設計師或編號" />
        {!rows.length && <p>查無相符的預約。</p>}
        {rows.map((b) => (
          <button key={b.id} aria-pressed={b === selected} onClick={() => record(b.id)}>
            <span>
              <strong>
                {b.name}　#{b.id}
              </strong>
              <small>
                {dateOf(b)}　{s.services[b.service].name} · {s.team[b.stylist].name}
              </small>
            </span>
            <span>{inactive(b) ? b.status : r.orders[b.id] ? b.status || '已預約' : '已收款'}</span>
            <ChevronRight size={15} />
          </button>
        ))}
      </section>
      {selected ? (
        <Visit key={selected.id} b={selected} desk={desk} />
      ) : (
        <div className="lu-wait">
          <Clock3 size={32} />
          選擇一筆預約查看服務內容及回訪紀錄
        </div>
      )}
    </main>
  )
}
