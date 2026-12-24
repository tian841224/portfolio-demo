import { useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  TrainFront,
} from 'lucide-react'
import { runs, type Ledger } from './booking'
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
  unavailable,
  weekday,
  type Search,
  type Train,
} from './timetable'
import coast from './coast.svg'

export function Landscape({ query, change }: { query: Search; change: (q: Search) => void }) {
  const { from, to } = query
  return (
    <div className="rp-landscape">
      <div className="rp-coast">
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
              from === i
                ? '起 ' + station + '，出發站'
                : to === i
                  ? '迄 ' + station + '，抵達站'
                  : '到站設為' + station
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

function Conditions({ query: q, change, now }: { query: Search; change: (q: Search) => void; now: number }) {
  const makeStop = (key: 'from' | 'to') => (
    <label>
      <span>
        {key === 'from' ? '出發站' : '抵達站'} <b aria-hidden>{stationCode(q[key])}</b>
      </span>
      <select
        aria-label={key === 'from' ? '出發站' : '抵達站'}
        value={q[key]}
        onChange={(e) => change({ ...q, [key]: +e.target.value })}
      >
        {stops.map((s, i) => (
          <option key={s} value={i} disabled={q[key === 'from' ? 'to' : 'from'] === i}>
            {s}
          </option>
        ))}
      </select>
      <ChevronDown size={19} />
    </label>
  )
  const date = (key: 'day' | 'back') => {
    const first = key === 'day' ? today(now) : q.day
    const last = lastDay(now)
    return (
      <label>
        {key === 'day' ? '去程日期' : '回程日期'}
        <input
          type="date"
          min={first}
          max={last}
          value={q[key]}
          onChange={(e) => {
            const next = e.target.value
            if (next >= first && next <= last)
              change({ ...q, [key]: next, ...(key === 'day' && next > q.back ? { back: next } : {}) })
          }}
        />
      </label>
    )
  }
  const passenger = (key: 'adults' | 'children') => (
    <label>
      {key === 'adults' ? '全票' : '兒童半票'}
      <select value={q[key]} onChange={(e) => change({ ...q, [key]: +e.target.value })}>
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
      <div className="rp-pair rp-ends">
        {makeStop('from')}
        <button
          className="rp-swap"
          aria-label="對調起迄站"
          onClick={() => change({ ...q, from: q.to, to: q.from })}
        >
          <ArrowLeftRight size={21} />
        </button>
        {makeStop('to')}
      </div>
      <div className="rp-pair">
        {date('day')}
        {q.round && date('back')}
      </div>
      <div className="rp-pair">
        {passenger('adults')}
        {passenger('children')}
      </div>
      <small>每筆最多 4 人，至少 1 張全票。6 至 11 歲適用兒童半票。</small>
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

type Props = {
  book: Ledger
  now: number
  first?: Train
  change: (next: Search) => void
  select: (train: Train) => void
  back: () => void
  details: (train: Train) => void
}
export default function SearchPage({ book, now, first, change, select, back, details }: Props) {
  const q = book.draft.query
  const n = count(q)
  const trains = runs(book, first)
  const [availableOnly, filter] = useState(false)
  const [sort, sortBy] = useState('time')
  const block = (t: Train) => unavailable(t, n, now, first)
  const open = trains.filter((t) => !block(t))
  const options = availableOnly ? open : trains
  if (sort === 'fare') options.sort((a, b) => a.total - b.total)
  if (sort === 'timeSpent') options.sort((a, b) => a.arrival - a.departure - (b.arrival - b.departure))
  const { day, from, to } = trains[0]
  function shift(days: number) {
    const d = plusDay(day, days)
    if (first) change({ ...q, back: d })
    else change({ ...q, day: d, back: d > q.back ? d : q.back })
  }
  return (
    <main className="rp-search">
      <div className="rp-control">
        <Landscape query={q} change={change} />
        <Conditions query={q} change={change} now={now} />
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
          <div className="rp-dates">
            <button
              aria-label="前一天"
              disabled={day <= (first ? q.day : today(now))}
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={19} />
            </button>
            <b>
              {monthDay(day)}（{weekday(day)}）
            </b>
            <button aria-label="後一天" disabled={day >= lastDay(now)} onClick={() => shift(1)}>
              <ChevronRight size={19} />
            </button>
          </div>
        </header>
        <div className="rp-filter">
          <div className="rp-section-label">
            {stops[from]}
            <ArrowRight size={16} />
            {stops[to]}
          </div>
          <label>
            <input type="checkbox" checked={availableOnly} onChange={() => filter(!availableOnly)} />
            只看可訂
          </label>
          <label>
            <select aria-label="班次排序" value={sort} onChange={(e) => sortBy(e.target.value)}>
              <option value="time">出發最早</option>
              <option value="timeSpent">車程最短</option>
              <option value="fare">票價最低</option>
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        {first && day === first.day && (
          <p>
            同日折返至少需 {turnMinutes} 分鐘換月台，可搭 {at(first.arrival + turnMinutes)} 起的列車。
          </p>
        )}
        {!open.length && (
          <div className="rp-alert" role="alert">
            當天沒有合適班次，請改選日期或調整行程。
            {day < lastDay(now) && (
              <button onClick={() => shift(1)}>
                查看隔日班次
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}
        <div className="rp-list" aria-live="polite">
          {options.map((train) => {
            const blocked = block(train)
            const spread =
              !blocked &&
              n > 1 &&
              !train.seats.some(
                (_, i) => i + n <= train.seats.length && together(train.seats.slice(i, i + n)),
              )
            return (
              <div className="rp-line" key={train.code}>
                <button
                  className="rp-map-link"
                  aria-label={train.kind + ' ' + train.code + ' 停靠資訊'}
                  onClick={() => details(train)}
                >
                  <span data-rapid={train.kind === '山海快'}>
                    <TrainFront size={16} />
                    {train.kind}
                  </span>
                  <small>
                    {train.code} <MapPin size={13} />
                  </small>
                </button>
                <button className="rp-service" disabled={!!blocked} onClick={() => select(train)}>
                  <strong>{at(train.departure)}</strong>
                  <small>
                    {train.arrival - train.departure} 分<i />
                  </small>
                  <strong>{at(train.arrival)}</strong>
                  <span>
                    {money(train.total)}
                    <b data-warning={spread}>
                      {blocked || [train.seats.length + ' 席', spread ? '・散座' : '']}
                    </b>
                  </span>
                  <ChevronRight size={19} />
                </button>
              </div>
            )
          })}
        </div>
        <footer>
          <span>
            <Clock3 size={15} />
            台灣時間　點車次看停靠站
          </span>
          <span>顯示 {n} 人總票價</span>
        </footer>
      </section>
    </main>
  )
}
