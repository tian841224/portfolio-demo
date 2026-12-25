import { useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Settings2,
} from 'lucide-react'
import type { Ledger } from './booking'
import { departures, periods, ordering, searchOn, type OrderBy } from './board'
import {
  at,
  count,
  km,
  lastDay,
  money,
  monthDay,
  plusDay,
  stationCode,
  stops,
  today,
  together,
  turnMinutes,
  validSearch,
  weekday,
  type Search,
  type Train,
} from './timetable'
import coast from './coast.svg'

export function Landscape({ query, change }: { query: Search; change: (q: Search) => void }) {
  const { from, to } = query
  return (
    <div className="rp-landscape">
      <div className="rp-coast" data-west={from > to}>
        <img src={coast} alt="紅色列車駛過高架橋，遠方是山海線的漁村、落日和稻田" />
        <h1>
          山海線<small>SANHAI LINE</small>
        </h1>
      </div>
      <div className="rp-stations" role="group" aria-label="山海線站序，點選車站設定到站">
        {stops.map((station, i) => (
          <button
            key={station}
            title={from === i ? '出發站 ' + station : to === i ? '抵達站 ' + station : '到站設為' + station}
            className={i >= Math.min(from, to) && i < Math.max(from, to) ? 'rp-on' : ''}
            aria-label={
              from === i ? '起 ' + station + '，出發站' : to === i ? '迄 ' + station + '，抵達站' : '到站設為' + station
            }
            aria-pressed={to === i}
            disabled={from === i}
            onClick={() => change({ ...query, to: i })}
          >
            <span>{from === i ? '起' : to === i ? '迄' : ''}</span>
            {station}
          </button>
        ))}
      </div>
    </div>
  )
}

type Props = {
  book: Ledger
  now: number
  first?: Train
  change: (next: Search) => void
  select: (train: Train) => void
  back: () => void
  details: (train: Train) => void
}

function LocalDate({
  label,
  day,
  min,
  max,
  change,
}: {
  label: string
  day: string
  min: string
  max: string
  change: (day: string) => void
}) {
  const [year, month, date] = day.split('-')
  return (
    <label className="rp-local-date">
      <span>{label}</span>
      <span className="rp-date-value">
        <input
          aria-label={label}
          type="date"
          min={min}
          max={max}
          value={day}
          onChange={(e) => change(e.target.value)}
        />
        <b aria-hidden>
          {year}年{Number(month)}月{Number(date)}日
        </b>
        <CalendarDays size={16} aria-hidden />
      </span>
    </label>
  )
}

function Conditions({
  query: q,
  change,
  now,
  first,
}: {
  query: Search
  change: (q: Search) => void
  now: number
  first?: Train
}) {
  const [expanded, setExpanded] = useState(false)
  const stopCaption = (key: 'from' | 'to') =>
    first ? (key === 'from' ? '去程起站' : '去程迄站') : key === 'from' ? '出發站' : '抵達站'
  const makeStop = (key: 'from' | 'to') => (
    <label>
      <span>
        {stopCaption(key)} <b aria-hidden>{stationCode(q[key])}</b>
      </span>
      <select aria-label={stopCaption(key)} value={q[key]} onChange={(e) => change({ ...q, [key]: +e.target.value })}>
        {stops.map((s, i) => (
          <option key={s} value={i} disabled={q[key === 'from' ? 'to' : 'from'] === i}>
            {s}
          </option>
        ))}
      </select>
      <ChevronDown size={18} />
    </label>
  )
  const date = (key: 'day' | 'back') => (
    <LocalDate
      label={key === 'day' ? '去程日期' : '回程日期'}
      day={q[key]}
      min={key === 'day' ? today(now) : q.day}
      max={lastDay(now)}
      change={(day) => {
        const next = searchOn(q, day, key === 'back')
        if (validSearch(next, now)) change(next)
      }}
    />
  )
  const passenger = (key: 'adults' | 'children') => (
    <label>
      {key === 'adults' ? '全票' : '兒童半票'}
      <select
        aria-label={key === 'adults' ? '全票' : '兒童半票'}
        value={q[key]}
        onChange={(e) => change({ ...q, [key]: +e.target.value })}
      >
        {(key === 'adults' ? [1, 2, 3, 4] : [0, 1, 2, 3]).map((n) => (
          <option key={n} value={n} disabled={n + q[key === 'adults' ? 'children' : 'adults'] > 4}>
            {n} 人
          </option>
        ))}
      </select>
      <ChevronDown size={17} />
    </label>
  )
  return (
    <section aria-label="行程條件" className="rp-fields">
      <div className="rp-ends" data-outbound={!!first}>
        {makeStop('from')}
        <button className="rp-swap" aria-label="對調起迄站" onClick={() => change({ ...q, from: q.to, to: q.from })}>
          <ArrowLeftRight key={q.from} size={21} />
        </button>
        {makeStop('to')}
      </div>
      <button
        className="rp-adjust"
        aria-expanded={expanded}
        aria-controls="rp-options"
        onClick={() => setExpanded(!expanded)}
      >
        <Settings2 size={17} />
        <span>
          {q.round ? '來回' : '單程'} · 全票 {q.adults}
          {q.children > 0 ? '、兒童 ' + q.children : ''}
        </span>
        <b>{expanded ? '收合選項' : '更改行程'}</b>
        <ChevronDown size={16} />
      </button>
      <div className="rp-options" id="rp-options" data-open={expanded}>
        <div className="rp-switch">
          <button
            aria-pressed={!q.round}
            onClick={() => {
              if (q.round) change({ ...q, round: false })
            }}
          >
            單程
          </button>
          <button
            aria-pressed={q.round}
            onClick={() => {
              if (!q.round) change({ ...q, round: true })
            }}
          >
            來回
          </button>
          <span>{Math.abs(km[q.to] - km[q.from])} km</span>
        </div>
        <div className="rp-pair rp-travel-dates">
          {date('day')}
          {q.round && date('back')}
        </div>
        <div className="rp-pair">
          {passenger('adults')}
          {passenger('children')}
        </div>
        <small>每筆最多 4 人，至少 1 張全票。6 至 11 歲適用兒童半票。</small>
        {first && <small>變更去程、起訖站或人數，需重選去程。</small>}
        <button
          className="rp-show"
          onClick={() => {
            setExpanded(false)
            document.getElementById('rp-board')?.focus({ preventScroll: true })
          }}
        >
          查看{first ? '回程' : '去程'}班次 <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}

export function LineDetail({ train: t }: { train: Train }) {
  const indices = stops.map((_, i) => i)
  if (t.from > t.to) indices.reverse()
  return (
    <div className="rp-details">
      <p>
        {monthDay(t.day)}（{weekday(t.day)}）　{t.arrival - t.departure} 分鐘
      </p>
      <ol>
        {indices.map((i, n) => (
          <li key={i} data-on={n >= indices.indexOf(t.from) && n <= indices.indexOf(t.to)}>
            <b>{at(t.times[i])}</b>
            <i />
            {stops[i]}
            <span>{stationCode(i)}</span>
            <strong>{i === t.from ? '上車' : i === t.to ? '下車' : ''}</strong>
          </li>
        ))}
      </ol>
      <p>
        全票 {money(t.fare)}　兒童 {money(t.fare / 2)}
      </p>
    </div>
  )
}

export default function SearchPage({ book, now, first, change, select, back, details }: Props) {
  const q = book.draft.query
  const n = count(q)
  const [availableOnly, filter] = useState(false)
  const [sort, sortBy] = useState<OrderBy>('time')
  const [period, setPeriod] = useState(0)
  const { min, max, day, dates, active, options, blocked, canWiden } = departures(
    book,
    now,
    first,
    period,
    sort,
    availableOnly,
  )
  const { from, to } = active.all[0]
  const show = (date: string) => {
    if (date === day) return
    const next = searchOn(q, date, !!first)
    if (validSearch(next, now)) change(next)
  }
  const missed =
    first && first.day === day ? options.filter((train) => train.departure < first.arrival + turnMinutes) : []
  const visible = missed.length ? options.filter((train) => !missed.includes(train)) : options
  function row(train: Train) {
    const why = blocked(train)
    const spread =
      !why && n > 1 && !train.seats.some((_, i) => i + n <= train.seats.length && together(train.seats.slice(i, i + n)))
    return (
      <div className="rp-line" key={train.code}>
        <button
          className="rp-map-link"
          aria-label={train.kind + ' ' + train.code + ' 停靠資訊'}
          onClick={() => details(train)}
        >
          <span data-rapid={train.kind === '山海快'}>{train.kind}</span>
          <small>
            {train.code} <MapPin size={12} />
          </small>
        </button>
        <button className="rp-service" disabled={!!why} onClick={() => select(train)}>
          <strong>{at(train.departure)}</strong>
          <small>
            {train.arrival - train.departure} 分<i />
          </small>
          <strong>{at(train.arrival)}</strong>
          <span>
            {money(train.total)}
            <b data-warning={spread}>{why || [train.seats.length + ' 席', spread ? '・散座' : '']}</b>
          </span>
          <ChevronRight size={19} />
        </button>
      </div>
    )
  }
  return (
    <main className="rp-search">
      <div className="rp-control">
        <Landscape query={q} change={change} />
        <Conditions query={q} change={change} now={now} first={first} />
      </div>
      <section className="rp-board" id="rp-board" aria-labelledby="rp-board-title" tabIndex={-1}>
        {first && (
          <div className="rp-first">
            <span>
              去程 {first.kind} {first.code}　{monthDay(first.day)} {at(first.arrival)} 抵達{stops[first.to]}
            </span>
            <button onClick={back}>重選去程</button>
          </div>
        )}
        <header>
          <h2 id="rp-board-title">{first ? '回程' : '去程'}班次</h2>
          <div className="rp-section-label">
            {stops[from]}
            <ArrowRight size={18} />
            {stops[to]}
          </div>
          <span>{n} 人總票價</span>
        </header>
        <div className="rp-dates" role="group" aria-label="比較日期、可訂班次與合計餘席">
          <button aria-label="前一天" disabled={day <= min} onClick={() => show(plusDay(day, -1))}>
            <ChevronLeft size={18} />
          </button>
          <div>
            {dates.map((item) => (
              <button
                key={item.date}
                data-compact={item.compact}
                title={
                  item.date.replaceAll('-', '/') +
                  ' 週' +
                  weekday(item.date) +
                  '，可訂 ' +
                  item.available.length +
                  ' 班，合計剩餘 ' +
                  item.seats +
                  ' 席'
                }
                aria-pressed={day === item.date}
                onClick={() => show(item.date)}
              >
                <b>
                  {monthDay(item.date)}
                  <span>{item.date === today(now) ? '今' : weekday(item.date)}</span>
                </b>
                <small>
                  {item.available.length ? item.available.length + ' 班 · ' + item.seats + ' 席' : '無可訂班次'}
                </small>
              </button>
            ))}
          </div>
          <button aria-label="後一天" disabled={day >= max} onClick={() => show(plusDay(day, 1))}>
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="rp-filter">
          <label>
            <select aria-label="出發時段" value={period} onChange={(e) => setPeriod(+e.target.value)}>
              {periods.map((p, i) => (
                <option key={p.label} value={i}>
                  {p.label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
          <label>
            <select aria-label="班次排序" value={sort} onChange={(e) => sortBy(e.target.value as OrderBy)}>
              {Object.entries(ordering).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
          <label>
            <input type="checkbox" checked={availableOnly} onChange={() => filter(!availableOnly)} />
            只看可訂
          </label>
        </div>
        {first && day === first.day && (
          <p>
            預留 {turnMinutes} 分鐘換月台，可搭 {at(first.arrival + turnMinutes)} 起的列車。
          </p>
        )}
        {!active.available.length && (
          <div className="rp-alert" role="alert">
            {canWiden ? '這個時段沒有合適班次。' : '當天沒有合適班次，請改選日期或調整行程。'}
            {canWiden ? (
              <button onClick={() => setPeriod(0)}>
                顯示全天班次 <ArrowRight size={16} />
              </button>
            ) : (
              day < max && (
                <button onClick={() => show(plusDay(day, 1))}>
                  查看隔日班次
                  <ArrowRight size={16} />
                </button>
              )
            )}
          </div>
        )}
        <div className="rp-list" key={[day, period, sort, q.from, q.to].join('-')}>
          {visible.map(row)}
          {!!missed.length && (
            <details className="rp-missed">
              <summary>
                無法銜接的 {missed.length} 班 <ChevronDown size={17} />
              </summary>
              <p>這些列車照常行駛，發車時你還沒到站或換月台時間不足 {turnMinutes} 分鐘。點車次可查各站時刻。</p>
              {missed.map(row)}
            </details>
          )}
        </div>
        <footer>
          <span>
            <Clock3 size={15} />
            台灣時間　點車次看停靠站
          </span>
          <span role="status" aria-atomic="true">
            <span className="rp-description">
              {day.replaceAll('-', '/')}，{stops[from]}到{stops[to]}，{periods[period].label}，{ordering[sort]}，{n}{' '}
              人。
            </span>
            可訂 {active.available.length} 班<span className="rp-description">，總餘席 {active.seats} 席。</span>
          </span>
        </footer>
      </section>
    </main>
  )
}
