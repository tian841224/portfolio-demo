import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, CircleCheck, MapPin, Minus, Plus, RotateCcw, Armchair, Expand, Eye, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import poster from './orbit.webp'
import SeatView from './SeatView.tsx'
import './frame.css'

const dates = ['04/16（五）', '04/17（六）', '04/18（日）']
const times = ['14:20', '18:40', '21:30']
const rows = [...'ABCDEFGH']
const seats = Array.from({ length: 10 }, (_, i) => i + 1)
const maxSeats = 6
const initial = ['E5', 'E6']

// 每一場的已售座位固定，切換場次後再回來仍能找到原本的空位。
function sold(row: number, seat: number, show: number) {
  const pattern = ['.......xx.', '..xx......', 'xx....xx..', '..xxx...xx', 'xx....xx..', '...xxx..xx', '..xx..x...', '......xx..']
  return pattern[(row + 3 * show) % rows.length][(seat - 1 + show) % seats.length] === 'x'
}

function suggestions(show: number) {
  return [4, 5, 3, 6, 2, 7, 1, 0].flatMap(row =>
    [5, 4, 6, 3, 7].filter(n => !sold(row, n, show) && !sold(row, n + 1, show))
      .map(n => [rows[row] + n, rows[row] + (n + 1)]))
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, row: number, seat: number) {
  const delta: Record<string, number[]> = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }
  const direction = delta[event.key]
  if (!direction) return
  event.preventDefault()
  const grid = event.currentTarget.closest('.fr-grid')!
  let next: HTMLButtonElement | null
  do {
    row += direction[0]
    seat += direction[1]
    next = grid.querySelector(`button[data-seat="${rows[row]}${seat}"]`)
  } while (next?.disabled)
  next?.focus()
}

function Poster() {
  return (
    <div className="fr-poster">
      <img alt="暮星之際電影劇照，太空旅人站在岩岸上望向落日" src={poster} />
      <div>
        <span>ORBIT N° 9</span>
        <h2>暮星之際</h2>
        <p>科幻　·　128 分鐘　·　輔 12 級</p>
      </div>
    </div>
  )
}

function Viewfinder({ seat, chosen, show, view }: {
  seat: string
  chosen: string[]
  show: number
  view: (id: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [expanded, setExpanded] = useState(false)
  const row = rows.indexOf(seat[0])
  const number = Number(seat.slice(1))
  const label = `${seat[0]} 排 ${number} 號`

  function changeRow(next: number) {
    const available = seats.filter(n => !sold(next, n, show))
    const nearest = available.sort((a,b) => Math.abs(a - number) - Math.abs(b - number))[0]
    view(rows[next] + nearest)
  }

  const compare = chosen.length > 0 && (
    <div className="fr-compare" role="group" aria-label="比較已選座位的視角">
      <span>已選</span>
      {chosen.map(id =>
        <button key={id} aria-label={'預覽 ' + id} aria-pressed={seat===id} onClick={()=>view(id)}>{id}</button>
      )}
    </div>
  )

  return (
    <div className="fr-viewfinder">
      <button className="fr-picture" aria-label={'放大 ' + label + ' 視角'} aria-haspopup="dialog"
        onClick={() => {
          dialog.current!.showModal()
          setExpanded(true)
        }}>
        {!expanded && <SeatView seat={seat} />}
        <span className="fr-zoom"><Expand size={17} />放大</span>
      </button>
      <div className="fr-viewline">
        <span><Eye size={16} />{label}視角</span>
        {!expanded && compare}
      </div>
      <dialog ref={dialog} className="fr-theater" aria-label="模擬觀影視角"
        onClose={()=>setExpanded(false)} onClick={e=>{if (e.target===e.currentTarget) dialog.current?.close()}}>
        <div>
          <header>
            <span>暮星之際　/　3 廳</span>
            <button aria-label="關閉觀影視角" onClick={()=>dialog.current?.close()}><X size={20}/></button>
          </header>
          <div className="fr-wide">{expanded && <SeatView seat={seat} />}</div>
          <div className="fr-viewline">
            <div className="fr-view-controls">
              <label><select aria-label="預覽排數" value={row} onChange={e=>changeRow(Number(e.target.value))}>
                {rows.map((name,i)=><option key={name} value={i}>{name} 排</option>)}
              </select><ChevronDown size={15}/></label>
              <label><select aria-label="預覽座號" value={number} onChange={e=>view(seat[0]+e.target.value)}>
                {seats.map(n=><option key={n} disabled={sold(row,n,show)} value={n}>{n} 號</option>)}
              </select><ChevronDown size={15}/></label>
            </div>
            {expanded && compare}
          </div>
          <p>切換視角可比較不同位置，不會更改已選座位。</p>
        </div>
      </dialog>
    </div>
  )
}

export default function Frame() {
  const [day, setDay] = useState(1)
  const [time, setTime] = useState(1)
  const [chosen, setChosen] = useState(initial)
  const [discounts, setDiscounts] = useState(0)
  const [message, setMessage] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [focused, setFocused] = useState(initial[0])
  const [hovered, setHovered] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const order = useRef<HTMLElement>(null)
  const show = (day + dates.length - 1) % dates.length * times.length + (time + times.length - 1) % times.length
  const options = suggestions(show)
  const active = focused || options[0][0]
  const preview = hovered || active
  const total = chosen.length * 340 - discounts * 40
  const session = dates[day] + ' ' + times[time]
  const booking = 'FM-' + (23561 + show) + '-' + (chosen[0] ?? '')

  function goToTop() {
    requestAnimationFrame(() => {
      if (!title.current) return
      title.current.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    })
  }

  function view(id: string) {
    setHovered('')
    setFocused(id)
  }

  function reset() {
    setDay(1)
    setTime(1)
    setChosen(initial)
    view(initial[0])
    setDiscounts(0)
    setConfirmed(false)
    setMessage('已重設為示範場次及推薦座位。')
    goToTop()
  }

  function switchShow(nextDay: number, nextTime: number) {
    if (day === nextDay && time === nextTime) return
    setDay(nextDay)
    setTime(nextTime)
    setChosen([])
    view('')
    setDiscounts(0)
    setMessage('已切換場次，請重新選位。')
  }

  function toggleSeat(id: string) {
    setMessage('')
    if (chosen.includes(id)) {
      const rest = chosen.filter(seat => seat !== id)
      setChosen(rest)
      if (active === id) view(rest.at(-1) ?? id)
      setDiscounts(Math.min(chosen.length - 1, discounts))
    } else if (chosen.length === maxSeats) {
      setMessage('每筆訂單最多 6 張，請先取消部分座位。')
    } else {
      setChosen([...chosen, id])
      view(id)
    }
  }

  function recommend() {
    const previous = options.findIndex(pair => chosen.length === 2 && pair.every(id => chosen.includes(id)))
    const pair = options[(previous + 1) % options.length]
    setChosen(pair)
    view(pair[0])
    setDiscounts(Math.min(2, discounts))
    setMessage(`已推薦 ${pair.join('、')}，再按一次可更換。`)
  }

  return (
    <div className="frame-cinema">
      <header className="fr-bar">
        <div className="fr-brand">
          <svg aria-hidden="true" viewBox="0 0 36 32" width="32" height="30" fill="currentColor">
            <path d="M7 1h29l-2 7H5zm-3 11h22l-2 7H2zm-3 11h10l-2 7H0z" />
          </svg>
          FRAME <b>光序影院</b>
        </div>
        <span className="fr-venue"><MapPin size={15} />台北中山館</span>
        <small>展示版</small>
        <button onClick={reset} aria-label="重設示範"><RotateCcw size={16} /><span>重設</span></button>
      </header>
      {confirmed ? (
        <main className="fr-done">
          <h1 tabIndex={-1} ref={title}><CircleCheck /> 訂票完成</h1>
          <div className="fr-ticket">
            <Poster />
            <dl>
              <div><dt>影城</dt><dd>台北中山館 · 3 廳</dd></div>
              <div><dt>場次</dt><dd>{session}</dd></div>
              <div><dt>座位</dt><dd>{chosen.join('、')}</dd></div>
              <div><dt>票種</dt><dd>全票 {chosen.length - discounts} 張　優待票 {discounts} 張</dd></div>
              <div><dt>票價合計</dt><dd>NT$ {total.toLocaleString('zh-TW')}</dd></div>
            </dl>
            <div className="fr-perf" />
            <div className="fr-stub">
              <QRCodeSVG value={'FRAME-DEMO-' + booking + '-' + chosen.join('-')} size={88} marginSize={3} title="展示用票券 QR Code" />
              <div><b>電子票根</b><strong>{booking}</strong><span>模擬訂票，未扣款且無法入場</span></div>
            </div>
          </div>
          <button onClick={() => {
            setConfirmed(false)
            setMessage('已取消模擬訂票，可重新選位。')
            goToTop()
          }}><RotateCcw size={16} />取消訂票並重新選位</button>
        </main>
      ) : (
        <main className="fr-main">
          <section className="fr-show" aria-label="電影及場次">
            <div className="fr-film"><h2>暮星之際</h2><span>科幻　·　128 分鐘　·　輔 12 級</span></div>
            <div className="fr-date">
              <b>選擇場次</b>
              <label><CalendarDays size={15} />
                <select aria-label="放映日期" value={day} onChange={event => switchShow(Number(event.target.value), time)}>
                  {dates.map((date, i) => <option key={date} value={i}>{date}</option>)}
                </select><ChevronDown size={16} />
              </label>
            </div>
            <div className="fr-times">
              {times.map((t, i) => <button key={t} aria-pressed={time === i} onClick={() => switchShow(day, i)}>{t}</button>)}
            </div>
          </section>
          <div className="fr-auditorium">
            <Viewfinder seat={preview} chosen={chosen} show={show} view={view}/>
            <section className="fr-stage">
              <header>
                <div><h1 ref={title} tabIndex={-1}>選擇座位</h1><span>3 廳　/　Dolby Atmos</span></div>
                <button onClick={recommend}><Armchair size={17} />推薦雙人座</button>
              </header>
              <div className="fr-screen" aria-hidden="true"><span>SCREEN</span></div>
              <div key={show} className="fr-grid" role="group" aria-label="座位圖，可用方向鍵移動">
                {rows.map((row, i) => (
                  <div className="fr-row" key={row}>
                    <span>{row}</span>
                    {seats.map(n => {
                      const id = row + n
                      const selected = chosen.includes(id)
                      const locked = sold(i, n, show)
                      return (
                        <button key={id} data-seat={id} disabled={locked} aria-pressed={selected}
                          aria-label={`${row} 排 ${n} 號${locked ? '，已售' : ''}`} title={id + (locked ? ' 已售' : '')}
                          tabIndex={id === active ? 0 : -1} data-preview={id===preview}
                          onPointerEnter={e=>{if (e.pointerType !== 'touch' && !locked) setHovered(id)}}
                          onPointerLeave={()=>setHovered('')}
                          onFocus={() => view(id)} onKeyDown={event => moveFocus(event, i, n)}
                          onClick={() => toggleSeat(id)}>
                          <span>{locked ? <X size={13} /> : selected ? <Check size={16} strokeWidth={3} /> : n}</span>
                        </button>
                      )
                    })}
                    <span>{row}</span>
                  </div>
                ))}
              </div>
              <div className="fr-legend">
                <span><i />可選</span><span><i><Check size={12} strokeWidth={3} /></i>已選</span><span><i><X size={11} /></i>已售</span>
              </div>
              <p role="status">{message || '點選座位可試看視角，每筆最多 6 張。'}</p>
            </section>
          </div>
          <aside className="fr-order" aria-label="訂票資訊" ref={order} tabIndex={-1}>
            <div className="fr-seat-list">
              <b>已選座位</b>
              <div>{chosen.length ? chosen.map(id =>
                <button key={id} aria-label={'移除 ' + id} onClick={() => toggleSeat(id)}>{id}<X size={13} /></button>
              ) : <span>尚未選位</span>}</div>
            </div>
            <div className="fr-fare"><b>全票</b><span>NT$ 340</span><strong>{chosen.length - discounts} 張</strong></div>
            <div className="fr-fare"><b>優待票</b><span>NT$ 300</span>
              <button disabled={!discounts} aria-label="減少優待票" onClick={() => setDiscounts(discounts - 1)}><Minus size={15} /></button>
              <strong>{discounts} 張</strong>
              <button disabled={discounts === chosen.length} aria-label="改為優待票" onClick={() => setDiscounts(discounts + 1)}><Plus size={15} /></button>
            </div>
            <div className="fr-total" aria-live="polite">
              <div>
                <span>合計 {chosen.length} 張</span>
                <button className="fr-review" onClick={() => {
                  order.current?.focus({ preventScroll: true })
                  order.current?.scrollIntoView({ block: 'center' })
                }}>調整票種</button>
                <strong key={total}>NT$ {total.toLocaleString('zh-TW')}</strong>
              </div>
              <button disabled={!chosen.length} onClick={() => {setConfirmed(true); goToTop()}}>
                模擬訂票<ArrowRight size={17} />
              </button>
            </div>
          </aside>
        </main>
      )}
    </div>
  )
}
