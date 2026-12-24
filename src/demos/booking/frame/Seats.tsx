import { useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  Minus,
  Plus,
  Armchair,
  Eye,
  X,
} from 'lucide-react'
import SeatView from './SeatView'
import {
  dates,
  dollars,
  maxSeats,
  pairs,
  rows,
  screening,
  seats,
  vacant,
  type Show,
  type Selection,
  type Ticket,
} from './programming'

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, row: number, seat: number) {
  const delta: Record<string, number[]> = {
    ArrowRight: [0, 1],
    ArrowLeft: [0, -1],
    ArrowDown: [1, 0],
    ArrowUp: [-1, 0],
  }
  const direction = delta[event.key]
  if (!direction) return
  event.preventDefault()
  const grid = event.currentTarget.closest('.fr-grid')!
  const available = (r: number, n: number) =>
    grid.querySelector<HTMLButtonElement>(`button[data-seat="${rows[r]}${n}"]:enabled`)
  if (direction[0]) {
    // A nearly full show might have no free seats in the current column.
    // Prefer the nearest column in the next row with vacancies.
    for (let r = row + direction[0]; rows[r]; r += direction[0]) {
      const next = seats
        .map((n) => available(r, n))
        .filter(Boolean)
        .sort(
          (a, b) =>
            Math.abs(Number(a!.dataset.seat!.slice(1)) - seat) -
            Math.abs(Number(b!.dataset.seat!.slice(1)) - seat),
        )[0]
      if (next) {
        next.focus()
        return
      }
    }
  } else {
    for (let n = seat + direction[1]; n >= 1 && n <= seats.length; n += direction[1]) {
      const next = available(row, n)
      if (next) {
        next.focus()
        return
      }
    }
  }
}

function Viewfinder({
  seat,
  chosen,
  free,
  film,
  view,
}: {
  seat: string
  chosen: string[]
  free: Set<string>
  film: Show['film']
  view: (id: string) => void
}) {
  const row = rows.indexOf(seat[0])
  const number = Number(seat.slice(1))

  function changeRow(next: number) {
    const available = seats.filter((n) => free.has(rows[next] + n))
    const nearest = available.sort((a, b) => Math.abs(a - number) - Math.abs(b - number))[0]
    view(rows[next] + nearest)
  }

  const compare = chosen.length > 0 && (
    <div className="fr-compare" role="group" aria-label="比較已選座位的視角">
      <span>已選</span>
      {chosen.map((id) => (
        <button key={id} aria-label={'預覽 ' + id} aria-pressed={seat === id} onClick={() => view(id)}>
          {id}
        </button>
      ))}
    </div>
  )

  return (
    <div className="fr-viewfinder">
      <div className="fr-picture">
        <SeatView seat={seat} poster={film.still} film={film.id} />
      </div>
      <div className="fr-viewline">
        <div className="fr-view-controls" role="group" aria-label="切換模擬視角">
          <Eye size={17} />
          <span>視角</span>
          <label>
            <select aria-label="預覽排數" value={row} onChange={(e) => changeRow(Number(e.target.value))}>
              {rows.map((name, i) => (
                <option key={name} value={i} disabled={!seats.some((n) => free.has(name + n))}>
                  {name} 排
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <label>
            <select aria-label="預覽座號" value={number} onChange={(e) => view(seat[0] + e.target.value)}>
              {seats.map((n) => (
                <option key={n} disabled={!free.has(seat[0] + n)} value={n}>
                  {n} 號
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
        {compare}
      </div>
    </div>
  )
}

type Props = {
  show: Show
  draft: Selection
  tickets: Ticket[]
  update: (draft: Selection) => void
  move: (show: Show) => void
  back: () => void
  checkout: () => void
}
export default function Seats({ show, draft, tickets, update, move, back, checkout }: Props) {
  const { film, day } = show
  const { chosen, discounts } = draft
  const free = new Set(vacant(show, tickets))
  const options = pairs(free)
  const [message, setMessage] = useState('')
  const [focused, setFocused] = useState(chosen[0] ?? '')
  const [hovered, setHovered] = useState('')
  const order = useRef<HTMLElement>(null)
  const active = focused || options[0]?.[0] || [...free][0]
  const preview = hovered || active
  const total = chosen.length * film.fare - discounts * 40
  const setSeats = (next: string[]) =>
    update({ ...draft, chosen: next, discounts: Math.min(next.length, discounts), until: 0 })
  const setDiscounts = (n: number) => update({ ...draft, discounts: n })
  function view(id: string) {
    setHovered('')
    setFocused(id)
  }
  function canBook(date: number, index: number) {
    const other = screening(film, date, index)
    return !other.past && vacant(other, tickets).length > 0
  }
  function changeDay(date: number) {
    const i = canBook(date, show.index) ? show.index : film.times.findIndex((_, n) => canBook(date, n))
    if (i >= 0) move(screening(film, date, i))
  }

  function toggleSeat(id: string) {
    setMessage('')
    if (chosen.includes(id)) {
      const rest = chosen.filter((seat) => seat !== id)
      setSeats(rest)
      if (active === id) view(rest.at(-1) ?? id)
    } else if (chosen.length === maxSeats) {
      setMessage('每筆訂單最多 6 張，請先取消部分座位。')
    } else {
      setSeats([...chosen, id])
      view(id)
    }
  }

  function recommend() {
    if (!options.length) return
    const previous = options.findIndex(
      (pair) => chosen.length === 2 && pair.every((id) => chosen.includes(id)),
    )
    const pair = options[(previous + 1) % options.length]
    setSeats(pair)
    view(pair[0])

    setMessage(`已推薦 ${pair.join('、')}，再按一次可更換。`)
  }

  return (
    <main className="fr-main">
      <section className="fr-show" aria-label="電影及場次">
        <div className="fr-film">
          <h2>
            <button onClick={back}>
              <ChevronLeft size={17} /> {film.title}
            </button>
          </h2>
          <span>
            {film.minutes} 分鐘・{film.rating}
          </span>
        </div>
        <div className="fr-date">
          <b>選擇場次</b>
          <label>
            <CalendarDays size={15} />
            <select
              aria-label="放映日期"
              value={day}
              onChange={(event) => changeDay(Number(event.target.value))}
            >
              {dates.map((date, i) => (
                <option key={date} value={i} disabled={!film.times.some((_, index) => canBook(i, index))}>
                  {date}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <div className="fr-times">
          {film.times.map((t, i) => (
            <button
              key={t}
              aria-pressed={show.index === i}
              disabled={!canBook(day, i)}
              onClick={() => move(screening(film, day, i))}
            >
              {t}
              {!canBook(day, i) && <small>{screening(film, day, i).past ? '已開演' : '售完'}</small>}
            </button>
          ))}
        </div>
      </section>
      <div className="fr-auditorium">
        <Viewfinder seat={preview} chosen={chosen} free={free} film={film} view={view} />
        <section className="fr-stage">
          <header>
            <div>
              <h1 tabIndex={-1}>選擇座位</h1>
              <span>
                {film.hall} 廳　/　{film.system}
              </span>
            </div>
            <button onClick={recommend} disabled={!options.length}>
              <Armchair size={17} />
              {options.length ? '推薦雙人座' : '已無連座'}
            </button>
          </header>
          <div className="fr-screen" aria-hidden="true">
            <span>SCREEN</span>
          </div>
          <div
            key={show.id}
            className="fr-grid"
            role="group"
            aria-label="座位圖，可用方向鍵移動"
            onPointerLeave={() => setHovered('')}
          >
            {rows.map((row, i) => (
              <div className="fr-row" key={row}>
                <span>{row}</span>
                {seats.map((n) => {
                  const id = row + n
                  const selected = chosen.includes(id)
                  const locked = !free.has(id)
                  return (
                    <button
                      key={id}
                      data-seat={id}
                      disabled={locked}
                      aria-pressed={selected}
                      aria-label={`${row} 排 ${n} 號${locked ? '，已售' : ''}`}
                      title={id + (locked ? ' 已售' : '')}
                      tabIndex={id === active ? 0 : -1}
                      data-preview={id === preview}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') setHovered(locked ? '' : id)
                      }}
                      onFocus={() => view(id)}
                      onKeyDown={(event) => moveFocus(event, i, n)}
                      onClick={() => toggleSeat(id)}
                    >
                      <span>
                        {locked ? <X size={13} /> : selected ? <Check size={16} strokeWidth={3} /> : n}
                      </span>
                    </button>
                  )
                })}
                <span>{row}</span>
              </div>
            ))}
          </div>
          <div className="fr-legend">
            <span>
              <i />
              可選
            </span>
            <span>
              <i>
                <Check size={12} strokeWidth={3} />
              </i>
              已選
            </span>
            <span>
              <i>
                <X size={11} />
              </i>
              已售
            </span>
          </div>
          <p role="status">{message || '點選座位可試看視角，每筆最多 6 張。'}</p>
        </section>
      </div>
      <aside className="fr-order" aria-label="訂票資訊" ref={order} tabIndex={-1}>
        <div className="fr-seat-list">
          <b>已選座位</b>
          <div>
            {chosen.length ? (
              chosen.map((id) => (
                <button key={id} aria-label={'移除 ' + id} onClick={() => toggleSeat(id)}>
                  {id}
                  <X size={13} />
                </button>
              ))
            ) : (
              <span>尚未選位</span>
            )}
          </div>
        </div>
        <div className="fr-fare">
          <b>全票</b>
          <span>{dollars(film.fare)}</span>
          <strong>{chosen.length - discounts} 張</strong>
        </div>
        <div className="fr-fare">
          <b>優待票</b>
          <span>{dollars(film.fare - 40)}</span>
          <button disabled={!discounts} aria-label="減少優待票" onClick={() => setDiscounts(discounts - 1)}>
            <Minus size={15} />
          </button>
          <strong>{discounts} 張</strong>
          <button
            disabled={discounts === chosen.length}
            aria-label="改為優待票"
            onClick={() => setDiscounts(discounts + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
        <div className="fr-total" aria-live="polite">
          <div>
            <span>
              {chosen.length === maxSeats ? '上限' : '合計'} {chosen.length} 張
            </span>
            <button
              className="fr-review"
              onClick={() => {
                order.current?.focus({ preventScroll: true })
                order.current?.scrollIntoView({ block: 'center' })
              }}
            >
              調整票種
            </button>
            <strong key={total}>NT$ {total.toLocaleString('zh-TW')}</strong>
          </div>
          <button disabled={!chosen.length} onClick={checkout}>
            餐飲與結帳
            <ArrowRight size={17} />
          </button>
        </div>
      </aside>
    </main>
  )
}
