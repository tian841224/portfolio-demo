import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { Plus, RotateCcw, X } from 'lucide-react'
import { Emblem } from './Coast'
import { currency, lastNight, nights, price, roomByNo, rooms, shortDate, weekday } from './desk'
import {
  summary,
  sections,
  arrivals,
  departures,
  bookingIssue,
  guests,
  notes,
  paid,
  moveIssue,
  type Booking,
  type Command,
  type Panel,
  type View,
  type Workspace,
} from './hotel'
import { Calendar, Front, Service } from './Reception'
import { Folio } from './Folio'
import './tide.css'

import { init, persist } from './session'
export { sessionKey } from './session'

function BookingForm({ state, stay, apply, panel }: Workspace & { panel: Panel }) {
  const fresh = panel.type === 'new'
  const [b, set] = useState<Booking>(
    fresh
      ? { room: panel.room, from: panel.from, to: panel.from + 1, guests: 2, name: guests[0], note: '' }
      : {
          room: stay.room,
          from: stay.from,
          to: stay.to,
          guests: stay.guests,
          name: stay.name,
          note: stay.note,
        },
  )
  const update = (p: Partial<Booking>) => set({ ...b, ...p })
  const issue = bookingIssue(state, b, fresh ? undefined : stay)
  const cost = roomByNo(b.room).rate * (b.to - b.from)
  return (
    <form
      className="td-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!issue) apply({ type: 'reserve', data: b, id: fresh ? undefined : stay.id })
      }}
    >
      <label className="td-full">
        房號與房型
        <select value={b.room} onChange={(e) => update({ room: +e.target.value })}>
          {rooms.map((r) => (
            <option key={r.no} value={r.no}>
              {r.no}　{r.name}　{currency(r.rate)} / 晚
            </option>
          ))}
        </select>
      </label>
      <label>
        入住日
        <select
          value={b.from}
          onChange={(e) =>
            update({
              from: +e.target.value,
              to: Math.min(lastNight + 1, +e.target.value + b.to - b.from),
            })
          }
        >
          {nights(state.day, lastNight - state.day + 1).map((d) => (
            <option key={d} value={d}>
              {shortDate(d)}（{weekday(d)}）
            </option>
          ))}
        </select>
      </label>
      <label>
        退房日
        <select value={b.to} onChange={(e) => update({ to: +e.target.value })}>
          {nights(b.from + 1, lastNight + 1 - b.from).map((d) => (
            <option key={d} value={d}>
              {shortDate(d)}（{weekday(d)}）
            </option>
          ))}
        </select>
      </label>
      <label>
        示範旅客
        <select value={b.name} disabled={!fresh} onChange={(e) => update({ name: e.target.value })}>
          {[...new Set([...guests, b.name])].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        入住人數
        <select value={b.guests} onChange={(e) => update({ guests: +e.target.value })}>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} 位
            </option>
          ))}
        </select>
      </label>
      <label className="td-full">
        旅客需求
        <select value={b.note} onChange={(e) => update({ note: e.target.value })}>
          {[...new Set([...notes, !fresh ? stay.note : ''])].map((n) => (
            <option key={n} value={n}>
              {n || '無特殊需求'}
            </option>
          ))}
        </select>
      </label>
      {issue ? (
        <p role="alert" className="td-full td-warning">
          {issue}
        </p>
      ) : (
        <div className="td-full td-charge">
          {b.to - b.from} 晚房費 <strong>{currency(cost)}</strong>
        </div>
      )}
      {!fresh && !issue && (
        <p className="td-full">
          與原房費相差 {currency(cost - price(stay))}。已收訂金保留，溢收請於帳務辦理退款。
        </p>
      )}
      <button className="td-primary td-full" disabled={!!issue}>
        {fresh ? '確認訂房' : '儲存訂房'}
      </button>
    </form>
  )
}

function Move({ state, stay, apply }: Workspace) {
  const choices = rooms.filter((r) => !moveIssue(state, stay, r.no))
  const [to, pick] = useState(choices[0]?.no)
  const diff = to ? (roomByNo(to).rate - roomByNo(stay.room).rate) * (stay.to - state.day) : 0
  return (
    <div className="td-move">
      <p>
        {stay.name}　{stay.room} 房 · {shortDate(state.day)} 起剩 {stay.to - state.day} 晚
      </p>
      <label>
        新房號
        <select value={to ?? ''} onChange={(e) => pick(+e.target.value)}>
          {!choices.length && <option value="">沒有已就緒的適用客房</option>}
          {rooms.map((r) => {
            const msg = moveIssue(state, stay, r.no)
            return (
              <option key={r.no} value={r.no} disabled={!!msg}>
                {r.no} {r.name} · {msg || currency(r.rate) + '/晚'}
              </option>
            )
          })}
        </select>
      </label>
      {to ? (
        <>
          <p>原房將排入清掃，已住晚數保留原房價。</p>
          <div className="td-charge">
            剩餘房費差額 <strong>{currency(diff)}</strong>
          </div>
        </>
      ) : (
        <p className="td-warning">請先檢查房務驗收狀態或預訂衝突。</p>
      )}
      <button
        className="td-primary"
        disabled={!to}
        onClick={() => apply({ type: 'move', id: stay.id, room: to })}
      >
        確認換房
      </button>
    </div>
  )
}
const labels = {
  new: '新增訂房',
  edit: '變更訂房',
  move: '在住換房',
  cancel: '取消訂房',
  reset: '重設示範',
  advance: '櫃檯交班',
  checkout: '辦理退房',
}
function ShiftReport({ state, go, open, apply }: Workspace) {
  const [day, select] = useState(state.day)
  const now = day === state.day
  const report = state.history.find((row) => row.day === day) ?? summary(state)
  const pending = [...departures(state), ...arrivals(state)]
  return (
    <div className="td-audit">
      <label>
        營業日
        <select value={day} onChange={(e) => select(+e.target.value)}>
          {[state.day, ...state.history.map((r) => r.day).reverse()].map((d) => (
            <option key={d} value={d}>
              {shortDate(d)}　{d === state.day ? '當日' : '已交班'}
            </option>
          ))}
        </select>
      </label>
      <dl>
        <div>
          <dt>訂金</dt>
          <dd>{currency(report.deposits)}</dd>
        </div>
        <div>
          <dt>收款</dt>
          <dd>{currency(report.receipts)}</dd>
        </div>
        <div>
          <dt>退回</dt>
          <dd>{currency(report.refunds)}</dd>
        </div>
        <div>
          <dt>當日淨收</dt>
          <dd>
            <b>{currency(report.net)}</b>
          </dd>
        </div>
      </dl>
      <div className="td-breakdown">
        {report.byMethod.map((m) => (
          <span key={m.method}>
            {m.method}
            <b>{currency(m.net)}</b>
          </span>
        ))}
      </div>
      <dl>
        <div>
          <dt>續住房</dt>
          <dd>{report.occupied.join('、') || '無'}</dd>
        </div>
        <div>
          <dt>待清掃或驗收</dt>
          <dd>{report.unready.join('、') || '無'}</dd>
        </div>
        <div>
          <dt>待退房</dt>
          <dd>{report.departing.join('、') || '無'}</dd>
        </div>
        <div>
          <dt>待入住</dt>
          <dd>{report.arriving.join('、') || '無'}</dd>
        </div>
      </dl>
      {!now ? (
        <button className="td-primary" onClick={() => select(state.day)}>
          查看當日交班
        </button>
      ) : pending.length ? (
        <>
          <p>請先完成 {pending.length} 筆入住及退房。</p>
          <button className="td-primary" onClick={() => go('front', pending[0].id)}>
            返回櫃檯處理
          </button>
        </>
      ) : state.day > lastNight ? (
        <>
          <p>已完成最後營業日，可重設回到 10/07。</p>
          <button className="td-primary" onClick={() => open({ type: 'reset' })}>
            還原首日
          </button>
        </>
      ) : (
        <button className="td-primary" onClick={() => apply({ type: 'advance' })}>
          確認交班至 {shortDate(state.day + 1)}
        </button>
      )}
    </div>
  )
}
function Sheet({
  panel,
  close,
  reset,
  error,
  ...props
}: Workspace & { panel: Panel; close: () => void; reset: () => void; error: string }) {
  const { state, stay, apply } = props
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="td-dialog"
      aria-label={labels[panel.type]}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div className="td-sheet">
        <header>
          <h2>{labels[panel.type]}</h2>
          <button onClick={close} aria-label="關閉">
            <X size={18} />
          </button>
        </header>
        {error && (
          <p role="alert" className="td-warning">
            {error}
          </p>
        )}
        {(panel.type === 'new' || panel.type === 'edit') && <BookingForm {...props} panel={panel} />}
        {panel.type === 'move' && <Move {...props} />}
        {panel.type === 'advance' && <ShiftReport {...props} />}
        {panel.type === 'reset' && (
          <>
            <p>同時清除本分頁的旅客直訂與櫃檯操作，還原 10 月 7 日的訂房、客帳與清潔進度。</p>
            <button className="td-primary" onClick={reset}>
              確認重設
            </button>
          </>
        )}
        {panel.type === 'cancel' && (
          <>
            <p>
              {stay.name}　{stay.room} 房 · {shortDate(stay.from)} 至 {shortDate(stay.to)}
              <br />
              取消後釋出房晚與加購。
              {paid(stay) > 0 ? '已收款 ' + currency(paid(stay)) + ' 將全數原路退回。' : ''}
            </p>
            <button className="td-primary" onClick={() => apply({ type: 'cancel', id: stay.id })}>
              確認取消訂房
            </button>
          </>
        )}
        {panel.type === 'checkout' && (
          <>
            <p>
              {stay.name}　{stay.room} 房已結清。退房後將鎖定帳務並通知房務清掃。
            </p>
            <button className="td-primary" onClick={() => apply({ type: 'checkout', id: stay.id })}>
              確認退房
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}

export default function Tide() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [data, setData] = useState(init)
  const last = useRef(data)
  const [revision, bump] = useState(0)
  const [panel, open] = useState<Panel>()
  const [message, say] = useState('')
  const [error, warn] = useState('')
  const { state } = data
  const view = (Object.keys(sections) as View[]).find((v) => v === params.get('view')) ?? 'calendar'
  const stay =
    state.visits.find((t) => String(t.id) === params.get('stay')) ??
    arrivals(state)[0] ??
    departures(state)[0] ??
    state.visits.find((t) => t.state === 'in') ??
    state.visits[0]
  const room = rooms.find((r) => String(r.no) === params.get('room'))?.no ?? stay.room
  const close = () => {
    open(undefined)
    warn('')
  }
  function go(view: View, id = stay.id, no?: number) {
    close()
    say('')
    setParams(
      { view, stay: String(id), ...(no ? { room: String(no) } : {}) },
      { state: location.state },
    )
    document.documentElement.scrollTop = 0
  }
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => say(''), 2600)
    return () => clearTimeout(id)
  }, [message])
  function save(commands: Command[] | 'reset') {
    const result = persist(last.current, commands)
    last.current = result.next
    setData(result.next)
    close()
    if (result.changed) {
      warn('櫃檯或旅客已更新訂房，已載入最新資料，請重新確認。')
      return
    }
    return result
  }
  function apply(c: Command) {
    try {
      const result = save([c])
      if (!result) return
      const { state } = result.next
      const entry = state.log.at(-1)!
      if (c.type === 'reserve' || c.type === 'move') go('front', entry.stay)
      if (c.type === 'advance') go('front', (departures(state)[0] ?? arrivals(state)[0])?.id)
      say(
        c.type === 'tick' && result.saved
          ? ''
          : entry.detail + (result.saved ? '' : '，本分頁無法儲存變更'),
      )
    } catch (e) {
      warn(e instanceof Error ? e.message : '操作未完成')
    }
  }
  function reset() {
    const result = save('reset')
    if (!result) return
    go('calendar', 3102)
    bump((n) => n + 1)
    say(result.saved ? '已還原示範資料' : '已重設，但瀏覽器無法儲存變更')
  }
  const work = { state, stay, view, room, go, apply, open }
  const first = rooms.find(
    (r) =>
      !state.visits.some(
        (t) => t.room === r.no && t.from <= state.day && t.to > state.day && t.state !== 'cancelled',
      ),
  )
  return (
    <div className="tide">
      <header className="td-bar">
        <Link
          className="td-logo"
          state={location.state}
          to={'/demos/booking/stay' + (stay.direct ? '?view=trip&id=' + stay.id : '')}
        >
          <Emblem />
          <b>TIDE</b>
          <span>
            泊岸旅宿<small>旅客直訂 ↗</small>
          </span>
        </Link>
        <div className="td-date">
          櫃檯營業日　<b>{shortDate(state.day)}</b>　週{weekday(state.day)}
        </div>
        <button className="td-reset" onClick={() => open({ type: 'reset' })} aria-label="重設示範">
          <RotateCcw size={14} />
          重設
        </button>
        {state.day > lastNight ? (
          <button className="td-primary" onClick={() => open({ type: 'reset' })}>
            還原首日
          </button>
        ) : (
          <button
            className="td-primary"
            onClick={() => open({ type: 'new', room: first?.no ?? 201, from: state.day })}
          >
            <Plus size={17} />
            新增訂房
          </button>
        )}
      </header>
      <nav aria-label="旅宿功能">
        {(Object.keys(sections) as View[]).map((key) => (
          <button key={key} aria-current={key === view ? 'page' : undefined} onClick={() => go(key)}>
            {sections[key]}
          </button>
        ))}
        <button onClick={() => open({ type: 'advance' })}>交班</button>
      </nav>
      <main key={revision + '-' + view} className="td-main">
        {(message || error) && !panel && (
          <div className="td-result" role={error ? 'alert' : 'status'}>
            {error || message}
            <button
              aria-label="關閉訊息"
              onClick={() => {
                warn('')
                say('')
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {view === 'calendar' ? (
          <Calendar {...work} />
        ) : view === 'service' ? (
          <Service {...work} />
        ) : view === 'folio' ? (
          <Folio key={stay.id} {...work} />
        ) : (
          <Front {...work} />
        )}
      </main>
      {panel && <Sheet {...work} panel={panel} error={error} close={close} reset={reset} />}
    </div>
  )
}
