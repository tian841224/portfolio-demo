import { useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronRight, Minus, Plus, Wrench } from 'lucide-react'
import { homes, hour, localDay, roomCode, rooms, shortDate, slotLabel, type Booking } from './model'
import { agenda, bookingAt, bookingStatus, openSlot, points, starts, stopAt, upcoming } from './rooms'
import { Days, Picture, Trail, type Controls } from './shared'

type Reservation = Controls & { b: Booking }

export function BookingRow({ b, s, open, desk }: Reservation) {
  return (
    <button className="ct-book-row" onClick={() => open('booking', b.id)}>
      <Picture room={b.room} />
      <span>
        <b>
          {rooms[b.room].name} · {b.party} 人
        </b>
        <small>
          {slotLabel(b.at)}
          {desk ? ' · ' + homes[b.unit].key : ''}
        </small>
      </span>
      <span>{bookingStatus(s, b)}</span>
      <ChevronRight size={17} />
    </button>
  )
}

function Available({ room, s, unit, day, open }: Controls) {
  return (
    <div className="ct-slots">
      {starts(day).map((at) => {
        const issue = openSlot(s, unit, room, at)
        const existing = bookingAt(s, room, at)
        const mine = existing && unit === existing.unit
        return (
          <button
            key={at}
            disabled={!!issue && !mine}
            onClick={() => (mine ? open('booking', existing.id) : open('book', undefined, { at }))}
            data-mine={!!mine}
          >
            <b>{hour(at)}</b>
            <small>{mine ? '本戶預約' : issue || '可預約'}</small>
          </button>
        )
      })}
    </div>
  )
}
export function Spaces(c: Controls) {
  const { s, room, unit, day, set, open } = c
  const place = rooms[room],
    balance = points(s, unit)
  const mine = agenda(s, unit)
  const prior = s.bookings.filter((b) => b.unit === unit && (!!b.cancel || b.at < s.now))
  const [old, display] = useState(false)
  return (
    <>
      <div className="ct-heading">
        <h1>預約公設</h1>
        <span className="ct-points">
          本戶剩餘 <b>{balance}</b> 點
        </span>
      </div>
      <div className="ct-rooms">
        {rooms.map((r, i) => (
          <button aria-pressed={room === i} key={i} onClick={() => set({ room: i })}>
            <Picture room={i} />
            <span>
              <b>{r.name}</b>
              <small>
                {r.cost} 點 · {r.size} 人上限
              </small>
            </span>
            {room === i && (
              <i>
                <Check size={16} />
              </i>
            )}
          </button>
        ))}
      </div>
      <div className="ct-book-grid">
        <div>
          <div className="ct-sub">
            <h2>{place.name}</h2>
            <span>
              {place.location} · {place.cost} 點 / 小時
            </span>
          </div>
          <p className="ct-muted">
            {place.features}。{place.rule}
          </p>
          <Days s={s} day={day} onChange={(day) => set({ day })} />
          {balance < place.cost && <p className="ct-warning">本戶點數不足，改約已訂的時段不另扣點。</p>}
          <Available {...c} />
          <button className="ct-link" onClick={() => open('report')}>
            <Wrench size={16} />
            通報{place.name}問題
          </button>
        </div>
        <aside>
          <div className="ct-sub">
            <h2>我的預約</h2>
            {prior.length > 0 && <button onClick={() => display((v) => !v)}>{old ? '即將使用' : '過去與取消'}</button>}
          </div>
          {(old ? prior : mine).map((b) => (
            <BookingRow {...c} b={b} key={b.id} />
          ))}
          {!(old ? prior : mine).length && (
            <div className="ct-empty">
              <CalendarDays size={18} />
              目前沒有預約
            </div>
          )}
        </aside>
      </div>
    </>
  )
}

export function ChooseBooking({ s, room, unit, at, commit, b }: Controls & { b?: Booking }) {
  const selected = b?.room ?? room
  const place = rooms[selected]
  const [when, pick] = useState(b?.at ?? at)
  const [party, set] = useState(b?.party ?? 1)
  const [day, date] = useState(localDay(when))
  const balance = points(s, unit)
  const why = openSlot(s, unit, selected, when, b?.id)
  const issue = b
    ? !upcoming(s, b) || b.unit !== unit
      ? '已無法更改這筆預約。'
      : why
    : balance < place.cost
      ? '本戶點數不足。'
      : why
  const unchanged = !!b && b.at === when && b.party === party
  return (
    <>
      <div className="ct-room-info">
        <Picture room={selected} />
        <div>
          <h3>{place.name}</h3>
          <p>
            {place.location} · {place.size} 人上限
          </p>
          <small>每次一小時 · {place.cost} 點</small>
        </div>
      </div>
      {b && (
        <>
          <Days s={s} day={day} onChange={date} />
          <div className="ct-slots">
            {starts(day).map((t) => {
              const clash = openSlot(s, unit, selected, t, b.id)
              return (
                <button key={t} aria-pressed={t === when} disabled={!!clash} onClick={() => pick(t)}>
                  <b>{hour(t)}</b>
                  <small>{clash || (t === b.at ? '原預約' : '可預約')}</small>
                </button>
              )
            })}
          </div>
        </>
      )}
      <div className="ct-line">
        <span>{b ? '調整為' : '使用時段'}</span>
        <b>{slotLabel(when)}</b>
      </div>
      <div className="ct-line">
        <span>使用人數</span>
        <div className="ct-stepper">
          <button aria-label="減少人數" onClick={() => set((n) => n - 1)} disabled={party === 1}>
            <Minus size={16} />
          </button>
          <b>{party} 人</b>
          <button aria-label="增加人數" onClick={() => set((n) => n + 1)} disabled={party >= place.size}>
            <Plus size={16} />
          </button>
        </div>
      </div>
      <p className="ct-muted">
        {b
          ? '同額調整，保留原扣點紀錄。'
          : '將扣除 ' + place.cost + ' 點，剩餘 ' + Math.max(0, balance - place.cost) + ' 點。'}
        開始前取消全額退點。
      </p>
      {!!issue && <p className="ct-warning">{issue}</p>}
      <div className="ct-actions">
        <button
          className="ct-btn ct-dark"
          disabled={!!issue || unchanged}
          onClick={() =>
            b
              ? commit({ type: 'reschedule', unit, id: b.id, at: when, party }, '已更新時段與人數', {
                  sheet: 'booking',
                  id: b.id,
                  day: localDay(when),
                })
              : commit({ type: 'book', unit, room: selected, at: when, party }, '已預約 ' + place.name, {
                  sheet: 'booking',
                  id: s.bookings[0].id + 1,
                })
          }
        >
          {b ? '確認變更' : '確認預約'}
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

export function BookingSheet({ s, b, open, go, commit, unit, desk, close, cancel }: Reservation & { cancel: boolean }) {
  const place = rooms[b.room],
    valid = upcoming(s, b)
  return (
    <>
      <div className="ct-room-info">
        <Picture room={b.room} />
        <div>
          <h3>
            {place.name} · {b.party} 人
          </h3>
          <p>{place.location}</p>
          <small>
            {roomCode(b.id)} · {bookingStatus(s, b)}
          </small>
        </div>
      </div>
      <div className="ct-line">
        <span>{homes[b.unit].key}</span>
        <b>{slotLabel(b.at)}</b>
      </div>
      {cancel && valid && !desk ? (
        <>
          <p className="ct-muted">
            取消後釋出時段，退還 {place.cost} 點，本戶可用 {points(s, unit) + place.cost} 點。
          </p>
          <div className="ct-actions">
            <button className="ct-btn" onClick={close}>
              保留原預約
            </button>
            <button
              className="ct-btn ct-red"
              onClick={() => commit({ type: 'cancel', id: b.id, unit }, '已取消，退回 ' + place.cost + ' 點')}
            >
              確認取消
            </button>
          </div>
        </>
      ) : (
        <>
          {valid && !desk && (
            <div className="ct-actions">
              <button className="ct-btn" onClick={() => open('cancel', b.id)}>
                取消預約
              </button>
              <button className="ct-btn ct-dark" onClick={() => open('change', b.id)}>
                改時段或人數
              </button>
            </div>
          )}
          {valid && desk && (
            <button
              className="ct-btn ct-block-btn"
              onClick={() => open('block', undefined, { room: b.room, at: b.at, day: localDay(b.at) })}
            >
              安排此時段保養
            </button>
          )}
          {!desk && (
            <button className="ct-link" onClick={() => open('report', undefined, { room: b.room })}>
              <Wrench size={16} />
              通報{place.name}問題
            </button>
          )}
          {desk && (
            <button
              className="ct-link"
              onClick={() => go('spaces', { unit: b.unit, room: b.room, sheet: 'booking', id: b.id })}
            >
              切換住戶查看
              <ArrowRight size={17} />
            </button>
          )}
          <Trail items={b.trail} />
        </>
      )}
    </>
  )
}
export function Calendar(c: Controls) {
  const { s, day, set, open } = c
  return (
    <>
      <div className="ct-heading">
        <h1>公設管理</h1>
        <button className="ct-btn ct-dark" onClick={() => open('block', undefined, { at: undefined })}>
          <Wrench size={16} />
          安排保養
        </button>
      </div>
      <Days s={s} day={day} onChange={(d) => set({ day: d })} />
      <div className="ct-calendar">
        <div className="ct-space-head">
          <b>{shortDate(day)}</b>
          {rooms.map((r, i) => (
            <div key={i}>
              <Picture room={i} />
              <span>{r.name}</span>
            </div>
          ))}
        </div>
        {starts(day).map((t) => (
          <div key={t}>
            <b>{hour(t)}</b>
            {rooms.map((r, i) => {
              const stop = stopAt(s, i, t),
                booked = bookingAt(s, i, t)
              const state = stop ? 'off' : booked ? 'booked' : t <= s.now ? 'past' : 'free'
              return (
                <button
                  key={i}
                  data-state={state}
                  disabled={state === 'past'}
                  title={r.name + ' · ' + slotLabel(t)}
                  onClick={() =>
                    stop
                      ? open('stop', stop.id)
                      : booked
                        ? open('booking', booked.id)
                        : open('block', undefined, { room: i, at: t })
                  }
                >
                  {stop ? (stop.job ? '排修' : '保養') : booked ? homes[booked.unit].key : t <= s.now ? '已過' : '可用'}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <p className="ct-muted">每格一小時。點戶別查看預約，點可用格安排保養，點停用格可查看重新開放方式。</p>
    </>
  )
}
