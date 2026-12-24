import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, CalendarDays, Check, ChevronLeft, ChevronRight, ClipboardList, DoorOpen,
  KeyRound, LogOut, Moon, Plus, RotateCcw, Search, Sparkles, Trees, Waves, X,
} from 'lucide-react'
import { Emblem } from './Coast.tsx'
import terrace from './terrace.webp'
import { covers, currency, date, initial, labels, lastNight, nights, occupant, overlap, pad, price, roomByNo,
  rooms, shortDate, status, today, types, weekday, type Visit } from './desk.ts'
import './tide.css'

const tabs = ['排房日曆', '訂房紀錄', '房務管理'] as const
const icons = [CalendarDays, ClipboardList, Sparkles]
const guests = ['方以樂', '林子謙', '江芷瑜', '陳彥辰', '連書羽']
const symbols = { in: KeyRound, booked: CalendarDays, arriving: DoorOpen, out: Check, cancelled: X }
type Panel = { mode: 'new'; room: number; from: number } | { mode: 'view' | 'cancel'; visit: Visit } | { mode: 'reset' }

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog className="td-dialog" ref={dialog} aria-label={title} onCancel={close} onClick={e => {
    if (e.target === dialog.current) close()
  }}>
    <div className="td-sheet">
      <header><h2>{title}</h2><button aria-label="關閉" onClick={close}><X size={20}/></button></header>
      {children}
    </div>
  </dialog>
}

function Reserve({ panel, visits, save }: {
  panel: Extract<Panel, { mode: 'new' }>; visits: Visit[]; save: (v: Visit) => void
}) {
  const [v, setVisit] = useState<Visit>({
    id: 3101 + visits.length, room: panel.room, name: guests[0], from: panel.from, to: panel.from + 1,
    guests: 2, note: '', state: 'booked',
  })
  const room = roomByNo(v.room)
  const conflict = overlap(visits, v.room, v.from, v.to)
  const update = (patch: Partial<Visit>) => setVisit({ ...v, ...patch })
  return <form className="td-form" onSubmit={e => {
    e.preventDefault()
    if (!conflict) save(v)
  }}>
    <label className="td-full">房號與房型
      <select value={v.room} onChange={e => update({ room: +e.target.value, guests: Math.min(v.guests, roomByNo(+e.target.value).capacity) })}>
        {rooms.map(r => <option value={r.no} key={r.no}>{r.no} · {r.name} / {currency(r.rate)} 每晚</option>)}
      </select>
    </label>
    <label>入住日
      <select value={v.from} onChange={e => update({ from: +e.target.value, to: Math.min(+e.target.value + v.to - v.from, lastNight + 1) })}>
        {nights(today, lastNight - today + 1).map(d => <option key={d} value={d}>{shortDate(d)}（{weekday(d)}）</option>)}
      </select>
    </label>
    <label>退房日
      <select value={v.to} onChange={e => update({ to: +e.target.value })}>
        {nights(v.from+1, lastNight+1-v.from).map(d => <option key={d} value={d}>{shortDate(d)}（{weekday(d)}）</option>)}
      </select>
    </label>
    <label>示範旅客
      <select value={v.name} onChange={e => update({ name: e.target.value })}>
        {guests.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
    <label>入住人數
      <select value={v.guests} onChange={e => update({ guests: +e.target.value })}>
        {nights(1, room.capacity).map(n => <option key={n} value={n}>{n} 位</option>)}
      </select>
    </label>
    <label className="td-full">備註
      <select value={v.note} onChange={e => update({ note: e.target.value })}>
        <option value="">無特殊需求</option>
        <option>提早寄放行李</option><option>安排素食早餐</option><option>準備嬰兒床</option>
      </select>
    </label>
    {conflict ? <div role="alert" className="td-warning td-full">
      {v.room} 房於 {shortDate(conflict.from)} 至 {shortDate(conflict.to)} 已有訂房，請換房或調整日期。
    </div> : <div className="td-charge td-full">{v.to-v.from} 晚房費 <strong>{currency(price(v))}</strong></div>}
    <button className="td-primary td-full" disabled={!!conflict}>確認訂房</button>
  </form>
}

function Summary({ visits, open }: { visits: Visit[]; open: (v: Visit) => void }) {
  const [section, choose] = useState(0)
  const pending = [
    visits.filter(v => status(v) === 'arriving'),
    visits.filter(v => v.state === 'in' && v.to === today),
  ]
  const booked = visits.filter(v => covers(v, today)).length
  return <aside className="td-summary" aria-label="今日櫃檯">
    <img className="td-coast" src={terrace} alt="泊岸旅宿的海景露台與泳池" />
    <header><h2>今日櫃檯</h2><span>{shortDate(today)}　週{weekday(today)}</span></header>
    <div className="td-figures">
      <p>今晚住房率<b>{Math.round(booked/rooms.length*100)}<small>%</small></b></p>
      <p>今晚空房<b>{rooms.length-booked}<small>間</small></b></p>
    </div>
    <div className="td-switch">
      {['待入住','待退房'].map((s, i) => <button key={s} onClick={() => choose(i)} aria-pressed={i === section}>
        {s}<span>{pending[i].length}</span>
      </button>)}
    </div>
    {pending[section].map(v => <button key={v.id} className="td-guest" onClick={() => open(v)}>
      <span className="td-initial">{v.name[0]}</span>
      <span>{v.name}<small>{v.room} 房　·　{v.guests} 位</small></span>
      <ChevronRight size={16}/>
    </button>)}
    {!pending[section].length && <p className="td-empty">今日{section ? '退房' : '入住'}作業已完成</p>}
  </aside>
}

function Calendar({ days, roomsShown, visits, open, reserve }: {
  days: number[]; roomsShown: typeof rooms; visits: Visit[]
  open: (v: Visit) => void; reserve: (room: number, day: number) => void
}) {
  const start = days[0]
  const end = start + days.length
  return <section className="td-schedule" aria-label="房間排程">
    <div className="td-grid" style={{ gridTemplateColumns: 'var(--td-room) repeat(' + days.length + ', minmax(0, 1fr))' }}>
      <div className="td-corner">客房 <small>{roomsShown.length} 間</small></div>
      {days.map(day => <div key={day} className={'td-day ' + (day === today ? 'td-today' : '')} data-weekend={'六日'.includes(weekday(day))}>
        <span>{day === today ? '今天' : '週' + weekday(day)}</span><b>{pad(date(day).getUTCDate())}</b>
      </div>)}
      {roomsShown.map((room, i) => {
        const Icon = room.floor === 2 ? Trees : room.floor === 3 ? Waves : Moon
        return <div className="td-row" key={room.no}>
          <div className="td-room" style={{ gridRow: i+2 }}>
            <Icon size={18}/><div><b>{room.no}</b><small>{room.name}</small></div>
          </div>
          {days.map((d, j) => {
            const free = d >= today && !overlap(visits, room.no, d, d+1)
            return <div className={'td-cell ' + (d === today ? 'td-today' : '')}
              key={d} style={{gridColumn: j+2, gridRow: i+2}}>
              {free && <button onClick={() => reserve(room.no, d)} aria-label={room.no + ' 房 ' + shortDate(d) + ' 新增訂房'}><Plus size={16}/></button>}
            </div>
          })}
          {visits.filter(v => v.room === room.no && v.state !== 'cancelled' && v.to > start && v.from < end).map(v => {
            const left = Math.max(start, v.from)
            const right = Math.min(end, v.to)
            const Icon = symbols[status(v)]
            const title = v.room + ' 房 ' + v.name + ' ' + labels[status(v)] + ' ' + shortDate(v.from) + ' 至 ' + shortDate(v.to)
            return <button key={v.id} title={title} aria-label={title} className={'td-ribbon td-' + status(v)}
              style={{gridRow:i+2, gridColumn: (left-start+2) + ' / span ' + (right-left)}}
              data-left={v.from < start} data-right={v.to > end} data-short={right-left === 1} onClick={() => open(v)}>
              <Icon size={14}/><span>{v.name}</span>
              {right-left > 1 && <small>{v.to-v.from} 晚</small>}
            </button>
          })}
        </div>
      })}
      <div className="td-bottom">可訂空房</div>
      {days.map(d => <div key={d} className="td-remaining">
        {d < today ? '—' : roomsShown.filter(r => !overlap(visits, r.no, d, d+1)).length}
      </div>)}
    </div>
  </section>
}

export default function Tide() {
  const [visits, setVisits] = useState(initial)
  const [dirty, setDirty] = useState([301])
  const [tab, setTab] = useState(0)
  const [resetCount, setResetCount] = useState(0)
  const [filter, setFilter] = useState(0)
  const [term, search] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const [message, say] = useState('')
  const [offset, move] = useState(0)
  const [compact, setCompact] = useState(() => window.innerWidth < 700)
  useEffect(() => {
    const resize = () => {
      if (compact !== (window.innerWidth < 700)) {
        setCompact(window.innerWidth < 700)
        move(0)
      }
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [compact])
  useEffect(() => {
    if (!message) return
    const timeout = setTimeout(() => say(''), 3600)
    return () => clearTimeout(timeout)
  }, [message])

  const size = compact ? 3 : 7
  const anchor = compact ? today - 1 : today - 2
  const start = Math.min(lastNight - size + 1, Math.max(-2, anchor + offset))
  const days = nights(start, size)
  const end = start + size - 1
  const shown = rooms.filter(r => !filter || r.floor === filter)
  const records = visits.filter(v => (!filter || roomByNo(v.room).floor === filter) &&
    [v.name, String(v.id), String(v.room)].some(text => text.includes(term.trim()))).sort((a,b) => a.from-b.from)
  const selected = panel?.mode === 'view' && panel.visit
  const prior = selected && occupant(visits, selected.room)

  const close = () => setPanel(null)
  const open = (visit: Visit) => setPanel({mode: 'view', visit})
  const reserve = (room: number, from: number) => setPanel({ mode: 'new', room, from })
  function newVisit() {
    const first = tab === 0 ? Math.max(today, start) : today
    for (let day = first; day <= lastNight; day++) {
      const room = shown.find(r => !overlap(visits, r.no, day, day+1))
      if (room) return reserve(room.no, day)
    }
    reserve(shown[0].no, today)
  }
  function save(v: Visit) {
    setVisits([...visits, v])
    setFilter(0)
    setTab(0)
    move(Math.floor((v.from - anchor) / size) * size)
    open(v)
  }
  function update(visit: Visit, state: Visit['state']) {
    setVisits(visits.map(v => v.id === visit.id ? { ...visit, state } : v))
    if (state === 'out') setDirty([...dirty, visit.room])
    close()
    say(visit.room + ' 房 · ' + visit.name + (state === 'in' ? ' 已入住' : state === 'out' ? ' 已退房，請安排清掃' : ' 已取消訂房'))
  }
  function clean(no: number) {
    setDirty(dirty.filter(n => n !== no))
    say(no + ' 房已完成清掃')
  }
  function reset() {
    setVisits(initial)
    setResetCount(count => count + 1)
    setDirty([301])
    setFilter(0)
    search('')
    setTab(0)
    move(0)
    close()
    say('已還原示範資料')
  }

  return <div className="tide">
    <header className="td-bar">
      <div className="td-logo"><Emblem/><span>TIDE</span><b>泊岸旅宿</b></div>
      <nav aria-label="旅宿功能">{tabs.map((name,i) => {
        const Icon = icons[i]
        return <button key={name} aria-pressed={tab === i} onClick={() => {setTab(i);setFilter(0);search('')}}>
          <Icon size={17}/>{name}
        </button>
      })}</nav>
      <div className="td-profile"><span>展示版</span>
        <button onClick={() => setPanel({ mode:'reset' })} aria-label="重設示範"><RotateCcw size={15}/>重設</button>
      </div>
    </header>
    <main className="td-main">
      <div className="td-operations">
        <div className="td-toolbar">
          {tab === 0 ? <>
            <h1 aria-label="排房日曆"><b>{date(start).getUTCMonth()+1}{start < 1 && end > 0 && '–10'}</b> 月 <small>2026</small></h1>
            <div className="td-pagination">
              <button disabled={start === -2} aria-label={compact ? '前三天' : '上一週'} onClick={() => move(offset - size)}><ChevronLeft size={18}/></button>
              <button onClick={() => move(0)}>今天</button>
              <button disabled={end === lastNight} aria-label={compact ? '後三天' : '下一週'} onClick={() => move(offset + size)}><ChevronRight size={18}/></button>
            </div>
          </> : <h1>{tabs[tab]}</h1>}
          <div className="td-actions">
            <select aria-label="篩選房型" value={filter} onChange={e => setFilter(+e.target.value)}>
              <option value={0}>全部房型</option>
              {types.map(t => <option value={t.floor} key={t.floor}>{t.name}</option>)}
            </select>
            <button className="td-primary" onClick={newVisit}><Plus size={18}/>新增訂房</button>
          </div>
        </div>
        {tab === 0 && <>
          <Calendar days={days} roomsShown={shown} visits={visits} open={open} reserve={reserve}/>
          <div className="td-legend">
            {(['in','arriving','booked','out'] as const).map(s => <span key={s}><i className={'td-'+s}/>{labels[s]}</span>)}
            <p>點選空格可新增訂房</p>
          </div>
        </>}
        {tab === 1 && <section className="td-list">
          <label><Search size={18}/><input type="search" value={term} onChange={e => search(e.target.value)}
            aria-label="搜尋訂房" placeholder="搜尋旅客、房號或訂單編號"/></label>
          {records.map(v => <button key={v.id} className="td-record" onClick={() => open(v)}>
            <span>{v.name}<small>#{v.id}　·　{v.room} 房</small></span>
            <span>{shortDate(v.from)} – {shortDate(v.to)}<small>{v.guests} 位 · {v.to - v.from} 晚</small></span>
            <span className="td-amount">{currency(price(v))}</span>
            <span className={'td-tag td-'+status(v)}>{labels[status(v)]}</span>
            <ChevronRight size={16}/>
          </button>)}
          {!records.length && <p className="td-empty">沒有符合條件的訂房紀錄</p>}
        </section>}
        {tab === 2 && <section className="td-list">
          {shown.map(r => {
            const current = occupant(visits, r.no)
            const next = visits.find(v => v.room === r.no && status(v) === 'arriving')
            return <div key={r.no} className="td-service">
              <span><b>{r.no}</b><small>{r.name}</small></span>
              <span>{current ? current.name : '空房'}<small>{next ? next.name+' 預計入住' : '今日無新入住'}</small></span>
              {current ? <button className="td-link" onClick={() => open(current)}>入住中 <ArrowUpRight size={14}/></button>
                : dirty.includes(r.no) ? <button className="td-primary" onClick={() => clean(r.no)}>完成清掃</button>
                : <span className="td-link"><Check size={16}/>已清潔</span>}
            </div>
          })}
        </section>}
      </div>
      <Summary key={resetCount} visits={visits} open={open}/>
    </main>
    {panel && <Modal title={panel.mode === 'new' ? '新增訂房' : panel.mode === 'reset' ? '重設示範' :
      panel.mode === 'cancel' ? '取消訂房' : '訂房詳情'} close={close}>
      {panel.mode === 'new' && <Reserve panel={panel} visits={visits} save={save}/>}
      {panel.mode === 'reset' && <>
        <p>還原 10 月 7 日的示範資料？本次訂房與房務變更會一併清除。</p>
        <button className="td-primary" onClick={reset}>確認重設</button>
      </>}
      {panel.mode === 'cancel' && <>
        <p>確定取消 {panel.visit.name} 的 {panel.visit.room} 房預訂？取消後會釋出房晚。</p>
        <button className="td-primary" onClick={() => update(panel.visit, 'cancelled')}>確認取消訂房</button>
      </>}
      {selected && <>
        <div className="td-identity"><span>{selected.name}<small>#{selected.id}</small></span>
          <span className={'td-tag td-'+status(selected)}>{labels[status(selected)]}</span>
        </div>
        <dl>
          <div><dt>房間</dt><dd>{selected.room} · {roomByNo(selected.room).name}</dd></div>
          <div><dt>入住期間</dt><dd>{shortDate(selected.from)} – {shortDate(selected.to)}（{selected.to-selected.from} 晚）</dd></div>
          <div><dt>人數及床型</dt><dd>{selected.guests} 位 · {roomByNo(selected.room).beds}</dd></div>
          <div><dt>旅客備註</dt><dd>{selected.note || '無特殊需求'}</dd></div>
        </dl>
        <div className="td-charge">房費合計 <strong>{currency(price(selected))}</strong></div>
        {status(selected) === 'arriving' && (prior ? <>
          <p className="td-warning">前一組旅客尚未退房。</p><button className="td-primary" onClick={() => open(prior)}>查看待退房訂單</button>
        </> : dirty.includes(selected.room) ? <>
          <p className="td-warning">此房尚未清潔，請先確認清掃完成。</p>
          <button className="td-primary" onClick={() => clean(selected.room)}><Sparkles size={17}/>完成清掃</button>
        </> : <button className="td-primary" onClick={() => update(selected,'in')}><KeyRound size={17}/>辦理入住</button>)}
        {selected.state === 'in' && (selected.to === today ?
          <button className="td-primary" onClick={() => update(selected,'out')}><LogOut size={17}/>辦理退房</button> :
          <p>預計 {shortDate(selected.to)} 上午 11 點退房</p>)}
        {status(selected) === 'booked' && <p>預訂成立，入住當日可辦理入住。</p>}
        {selected.state === 'booked' && <button className="td-cancel" onClick={() => setPanel({mode:'cancel', visit:selected})}>取消訂房</button>}
      </>}
    </Modal>}
    {message && <div role="status" className="td-toast"><Check size={17}/>{message}</div>}
  </div>
}
