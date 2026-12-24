import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import terrace from './terrace.webp'
import {
  currency,
  date,
  labels,
  lastNight,
  nights,
  occupant,
  pad,
  roomByNo,
  rooms,
  shortDate,
  types,
  weekday,
} from './desk'
import {
  arrivals,
  arriving,
  balance,
  blocked,
  checklist,
  clash,
  current,
  departures,
  failures,
  paid,
  rent,
  segments,
  staff,
  type Workspace,
  type Stay,
} from './hotel'

export function StayPicker({ state, view, go, stay }: Workspace) {
  return (
    <select
      className="td-picker"
      aria-label="目前訂房"
      value={stay.id}
      onChange={(e) => go(view, +e.target.value)}
    >
      {state.visits.map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}　{t.room} 房　#{t.id}
        </option>
      ))}
    </select>
  )
}
function Floor({ value, set }: { value: number; set: (n: number) => void }) {
  return (
    <select aria-label="篩選房型" value={value} onChange={(e) => set(+e.target.value)}>
      <option value={0}>全部房型</option>
      {types.map((t) => (
        <option key={t.floor} value={t.floor}>
          {t.name}
        </option>
      ))}
    </select>
  )
}
export function Calendar({ state, stay, go, open }: Workspace) {
  const [compact, resize] = useState(window.innerWidth < 700)
  useEffect(() => {
    const change = () => resize(window.innerWidth < 700)
    window.addEventListener('resize', change)
    change()
    return () => window.removeEventListener('resize', change)
  }, [])
  const today = state.day
  const size = compact ? 3 : 7
  const [offset, set] = useState(0)
  const [floor, filter] = useState(0)
  const start = Math.max(-2, Math.min(lastNight - size + 1, today - (compact ? 1 : 2) + offset))
  const days = nights(start, size)
  const end = start + size
  const shown = rooms.filter((r) => !floor || r.floor === floor)
  const occupied = rooms.filter((r) => clash(state, r.no, today, today + 1)).length
  const [queue, switchTo] = useState(0)
  const pending = queue ? departures(state) : arrivals(state)
  return (
    <div className="td-calendar">
      <section aria-label="房間排程">
        <div className="td-toolbar">
          <h1>
            {shortDate(start)} <i>—</i> {shortDate(end - 1)}
          </h1>
          <div className="td-pagination">
            <button
              onClick={() => set(offset - size)}
              aria-label={compact ? '前三天' : '上一週'}
              disabled={start === -2}
            >
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => set(0)}>今天</button>
            <button
              onClick={() => set(offset + size)}
              aria-label={compact ? '後三天' : '下一週'}
              disabled={end > lastNight}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <Floor value={floor} set={filter} />
        </div>
        <div
          className="td-grid"
          style={{ gridTemplateColumns: 'var(--room-width) repeat(' + size + ',minmax(0,1fr))' }}
        >
          <div className="td-key">客房　{shown.length} 間</div>
          {days.map((d) => (
            <div
              key={d}
              className="td-datecell"
              data-now={d === today}
              data-rest={'六日'.includes(weekday(d))}
            >
              <b>{pad(date(d).getUTCDate())}</b>
              <small>{d === today ? '今天' : '週' + weekday(d)}</small>
            </div>
          ))}
          {shown.map((r, i) => (
            <div className="td-row" key={r.no}>
              <div className="td-room" style={{ gridColumn: 1, gridRow: i + 2 }}>
                <b>{r.no}</b>
                <small>{r.name}</small>
              </div>
              {days.map((d, j) => (
                <div
                  className="td-cell"
                  key={d}
                  data-now={d === today}
                  style={{ gridColumn: j + 2, gridRow: i + 2 }}
                >
                  {d >= today && !clash(state, r.no, d, d + 1) && (
                    <button
                      onClick={() => open({ type: 'new', room: r.no, from: d })}
                      aria-label={r.no + ' 房 ' + shortDate(d) + ' 新增訂房'}
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </div>
              ))}
              {state.visits
                .filter((t) => t.state !== 'cancelled')
                .flatMap((t) =>
                  segments(t)
                    .filter((p) => p.room === r.no && p.to > start && p.from < end)
                    .map((p) => {
                      const left = Math.max(p.from, start),
                        len = Math.min(p.to, end) - left
                      const stage = p.to < t.to ? 'out' : current(t, today)
                      return (
                        <button
                          key={t.id + '-' + p.from}
                          className={'td-ribbon td-' + stage}
                          style={{ gridColumn: left - start + 2 + ' / span ' + len, gridRow: i + 2 }}
                          data-length={len}
                          data-past={p.from < start}
                          data-later={p.to > end}
                          aria-label={
                            r.no +
                            ' 房 ' +
                            t.name +
                            ' ' +
                            (p.to - p.from) +
                            ' 晚 ' +
                            labels[stage] +
                            ' ' +
                            shortDate(p.from) +
                            ' 至 ' +
                            shortDate(p.to)
                          }
                          onClick={() => go('front', t.id)}
                        >
                          <b>{t.name}</b>
                          {len > 1 && <small>{p.to - p.from} 晚</small>}
                        </button>
                      )
                    }),
                )}
            </div>
          ))}
          <div className="td-bottom">可訂空房</div>
          {days.map((d) => (
            <div key={d} className="td-free">
              {d < today ? '—' : shown.filter((r) => !clash(state, r.no, d, d + 1)).length}
            </div>
          ))}
        </div>
        <div className="td-legend">
          {(['in', 'arriving', 'booked', 'out'] as const).map((stage) => (
            <span key={stage} className={'td-' + stage}>
              {labels[stage]}
            </span>
          ))}
          <small>點選空格可新增訂房</small>
        </div>
      </section>
      <aside className="td-today">
        <img src={terrace} alt="泊岸旅宿的海景露台與泳池" />
        <header>
          <h2>今日櫃檯</h2>
          <span>
            {shortDate(today)}　週{weekday(today)}
          </span>
        </header>
        <p>
          今晚住房率 {Math.round((occupied / rooms.length) * 100)} %　・　空房 {rooms.length - occupied}{' '}
          間
        </p>
        <div className="td-tabs">
          <button aria-pressed={!queue} onClick={() => switchTo(0)}>
            待入住 {arrivals(state).length}
          </button>
          <button aria-pressed={!!queue} onClick={() => switchTo(1)}>
            待退房 {departures(state).length}
          </button>
        </div>
        {pending.map((t) => (
          <button className="td-arrival" key={t.id} onClick={() => go('front', t.id)}>
            <b>{t.room}</b>
            <span>
              {t.name}
              <small>
                {queue
                  ? balance(t)
                    ? '待結 ' + currency(balance(t))
                    : '帳務已結清'
                  : blocked(state, t) || '已備妥客房'}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
        {!pending.length && <div className="td-empty">今日已處理完畢</div>}
        <button className="td-link" onClick={() => go('front', pending[0]?.id ?? stay.id)}>
          查看櫃檯 <ArrowRight size={16} />
        </button>
      </aside>
    </div>
  )
}

export function StayActions({ state, stay: t, go, open, apply }: Workspace) {
  const prior = occupant(state.visits, t.room)
  const next = arriving(state, t.room)
  const stage = current(t, state.day)
  const no = t.room
  if (stage === 'arriving') {
    if (prior)
      return (
        <>
          <p className="td-warning">前一組旅客尚未退房。</p>
          <button className="td-primary" onClick={() => go('front', prior.id)}>
            查看待退房訂單
          </button>
        </>
      )
    if (blocked(state, t))
      return (
        <>
          <p className="td-warning">此房尚未清潔驗收。</p>
          <button className="td-primary" onClick={() => go('service', t.id, no)}>
            安排房務
          </button>
        </>
      )
    return (
      <button className="td-primary" onClick={() => apply({ type: 'checkin', id: t.id })}>
        辦理入住
      </button>
    )
  }
  if (stage === 'in' && t.to === state.day)
    return balance(t) ? (
      <button className="td-primary" onClick={() => go('folio')}>
        前往結帳 <ArrowRight size={16} />
      </button>
    ) : (
      <button className="td-primary" onClick={() => open({ type: 'checkout' })}>
        辦理退房
      </button>
    )
  if (stage === 'in')
    return (
      <button className="td-primary" onClick={() => open({ type: 'move' })}>
        在住換房
      </button>
    )
  if (stage === 'out' && t.to === state.day && !prior) {
    if (state.service[no].stage !== '已就緒')
      return (
        <button className="td-primary" onClick={() => go('service', t.id, no)}>
          安排房務
        </button>
      )
    if (next)
      return (
        <button className="td-primary" onClick={() => go('front', next.id)}>
          下一組入住 ・ {next.name}
        </button>
      )
  }
  return null
}

function Guest(props: Workspace) {
  const { stay: t, state, go, open } = props
  const stage = current(t, state.day)
  const r = roomByNo(t.room)
  return (
    <section className="td-guest">
      <header>
        <span>住宿單　#{t.id}{t.direct && ' · 官網直訂'}</span>
        <span className={'td-tag td-' + stage}>{labels[stage]}</span>
      </header>
      <h2>
        {t.name} <small>{t.guests} 位</small>
      </h2>
      <dl>
        <div>
          <dt>客房</dt>
          <dd>
            {t.room} 房　{r.name}
          </dd>
        </div>
        <div>
          <dt>入住日期</dt>
          <dd>
            {shortDate(t.from)} – {shortDate(t.to)}　{t.to - t.from} 晚
          </dd>
        </div>
        <div>
          <dt>需求</dt>
          <dd>{t.note || '無特殊需求'}</dd>
        </div>
        {t.state !== 'cancelled' && (
          <>
            <div>
              <dt>房費</dt>
              <dd>{currency(rent(t))}</dd>
            </div>
            <div>
              <dt>已收</dt>
              <dd>{currency(paid(t))}</dd>
            </div>
          </>
        )}
      </dl>
      <button className="td-account" onClick={() => go('folio')}>
        <span>
          {balance(t) < 0 ? '應退' : '待收'} <b>{currency(Math.abs(balance(t)))}</b>
        </span>
        住宿帳務 <ChevronRight size={15} />
      </button>
      <StayActions {...props} />
      {t.state === 'booked' && (
        <footer>
          <button className="td-secondary" onClick={() => open({ type: 'edit' })}>
            變更訂房
          </button>
          <button className="td-text" onClick={() => open({ type: 'cancel' })}>
            取消訂房
          </button>
        </footer>
      )}
      <History rows={state.log.filter((e) => e.stay === t.id)} />
    </section>
  )
}
export function History({ rows }: { rows: Workspace['state']['log'] }) {
  if (!rows.length) return null
  return (
    <details className="td-log">
      <summary>工作紀錄　{rows.length} 筆</summary>
      {rows
        .slice()
        .reverse()
        .map((row, i) => (
          <p key={i}>
            {shortDate(row.day)}　{row.detail}
          </p>
        ))}
    </details>
  )
}
export function Front(props: Workspace) {
  const { state, stay, view, go } = props
  const records = view === 'records'
  const [q, search] = useState('')
  const [tab, choose] = useState('全部')
  const [floor, setFloor] = useState(0)
  const active = state.visits.filter((t) =>
    !records
      ? current(t, state.day) === 'arriving' || t.state === 'in'
      : !floor || roomByNo(t.room).floor === floor,
  )
  function category(t: Stay) {
    if (t.state === 'in') return t.to === state.day ? '待退房' : '在住'
    return '待入住'
  }
  const filtered = active
    .filter(
      (t) =>
        [t.name, '#' + t.id, String(t.room)].some((word) => word.includes(q.trim())) &&
        (records || tab === '全部' || category(t) === tab),
    )
    .sort((a, b) => (records ? b.id - a.id : a.room - b.room))
  return (
    <>
      <div className="td-toolbar">
        <h1>{records ? '訂房紀錄' : '今日櫃檯'}</h1>
        <StayPicker {...props} />
      </div>
      <div className="td-desk">
        <div className="td-queue">
          <header>
            <label className="td-query">
              <Search size={16} />
              <input
                type="search"
                value={q}
                aria-label="搜尋訂房"
                placeholder="旅客、房號、住宿單號"
                onChange={(e) => search(e.target.value)}
              />
            </label>
            {records && <Floor value={floor} set={setFloor} />}
          </header>
          {!records && (
            <div className="td-tabs">
              {['全部', '待退房', '待入住', '在住'].map((key) => (
                <button key={key} aria-pressed={tab === key} onClick={() => choose(key)}>
                  {key} {active.filter((t) => key === '全部' || category(t) === key).length}
                </button>
              ))}
            </div>
          )}
          {!filtered.length && <p className="td-empty">沒有符合條件的訂房紀錄</p>}
          {filtered.map((t) => (
            <button
              className="td-person"
              key={t.id}
              onClick={() => go(view, t.id)}
              aria-pressed={t.id === stay.id}
            >
              <b>{t.room}</b>
              <span>
                {t.name}
                <small>
                  #{t.id} ・ {t.guests} 位
                </small>
              </span>
              <span>
                {shortDate(t.from)} – {shortDate(t.to)}
                <small>{roomByNo(t.room).name}</small>
              </span>
              <span className={'td-tag td-' + current(t, state.day)}>
                {records ? labels[current(t, state.day)] : category(t)}
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <Guest {...props} />
      </div>
    </>
  )
}
export function Service(props: Workspace) {
  const { state, stay, room, go, apply } = props
  const job = state.service[room]
  const next = arriving(state, room)
  const guest = occupant(state.visits, room)
  const [who, assign] = useState(staff[0])
  const [why, reason] = useState(failures[0])
  const [floor, filter] = useState(0)
  const rank = (no: number) =>
    state.service[no].stage !== '已就緒' ? (arriving(state, no) ? 0 : 1) : 2
  return (
    <>
      <div className="td-toolbar">
        <h1>房務管理</h1>
        <Floor value={floor} set={filter} />
      </div>
      <div className="td-desk">
        <section className="td-queue">
          {rooms
            .filter((r) => !floor || r.floor === floor)
            .sort((a, b) => rank(a.no) - rank(b.no))
            .map((r) => {
              const present = occupant(state.visits, r.no)
              const arrivingGuest = arriving(state, r.no)
              const item = state.service[r.no]
              return (
                <button
                  key={r.no}
                  className="td-person td-cleanroom"
                  aria-pressed={r.no === room}
                  onClick={() => go('service', stay.id, r.no)}
                >
                  <b>{r.no}</b>
                  <span>
                    {r.name}
                    <small>
                      {arrivingGuest
                        ? arrivingGuest.name + ' 今日抵達'
                        : present
                          ? present.name
                          : '空房'}
                    </small>
                  </span>
                  <span>{item.staff || '—'}</span>
                  <span
                    className={
                      'td-tag ' +
                      (present ? 'td-booked' : item.stage === '已就緒' ? 'td-in' : 'td-arriving')
                    }
                  >
                    {present ? '在住' : item.stage}
                  </span>
                  <ChevronRight size={16} />
                </button>
              )
            })}
        </section>
        <section className="td-guest td-service" key={room}>
          <header>
            {roomByNo(room).name}
            <span>{guest ? '在住' : job.stage}</span>
          </header>
          <h2>{room} 房</h2>
          <p>
            {next
              ? next.name + ' 今日入住，請優先整房。'
              : guest
                ? guest.name + ' 住宿中'
                : '今日沒有新入住。'}
          </p>
          {guest ? (
            <button className="td-primary" onClick={() => go('front', guest.id)}>
              查看在住旅客
            </button>
          ) : job.stage === '待清掃' ? (
            <>
              <label>
                房務人員
                <select value={who} onChange={(e) => assign(e.target.value)}>
                  {staff.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <button
                className="td-primary"
                onClick={() => apply({ type: 'assign', staff: who, room })}
              >
                指派清掃
              </button>
            </>
          ) : job.stage === '清掃中' ? (
            <>
              {job.failed && <p className="td-warning">驗收退回・{job.failed}</p>}
              <fieldset>
                <legend>{job.staff}　清掃檢查表</legend>
                {checklist.map((name, i) => (
                  <label key={name}>
                    <input
                      type="checkbox"
                      checked={job.done.includes(i)}
                      onChange={() => apply({ type: 'tick', room, index: i })}
                    />
                    {name}
                  </label>
                ))}
              </fieldset>
              <button
                className="td-primary"
                disabled={job.done.length !== checklist.length}
                onClick={() => apply({ type: 'ready', room })}
              >
                完成清掃，送交驗收
              </button>
            </>
          ) : job.stage === '待驗收' ? (
            <>
              <p>
                {job.staff} 已完成 {job.done.length} 項清掃。
              </p>
              <button className="td-primary" onClick={() => apply({ type: 'inspect', room })}>
                <Check size={16} />
                驗收通過
              </button>
              <label>
                退回原因
                <select value={why} onChange={(e) => reason(e.target.value)}>
                  {failures.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <button
                className="td-secondary"
                onClick={() => apply({ type: 'reject', room, reason: why })}
              >
                退回重掃
              </button>
            </>
          ) : next ? (
            <button className="td-primary" onClick={() => go('front', next.id)}>
              返回櫃檯 ・ {next.name}
            </button>
          ) : (
            <button className="td-secondary" onClick={() => go('calendar')}>
              查看排房日曆
            </button>
          )}
          <History rows={state.log.filter((e) => e.room === room)} />
        </section>
      </div>
    </>
  )
}
