import { useRef, useState, type ReactNode } from 'react'
import { ArrowDownUp, ArrowLeft, ArrowRight, ChevronRight, Ticket as TicketIcon, TrainFront } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import '@fontsource-variable/manrope'
import coast from './coast.svg'
import { at, cost, initialSearch, money, monthDay, plusDay, preferences, reserve, stops, timetable, type Search, type Ticket, type Train } from './timetable'
import './railpass.css'

function Route({ query, change }: { query: Search; change: (query: Search) => void }) {
  const { from, to } = query
  return (
    <div className="rp-route" role="group" aria-label="山海線站序，點選車站設定到站">
      {stops.map((station, i) => {
        const between = i >= Math.min(from, to) && i < Math.max(from, to)
        return (
          <button key={station} className={between ? 'rp-track' : ''} aria-label={'到站設為' + station}
            title={'到站設為' + station} aria-pressed={i === to} disabled={i === from}
            onClick={() => change({ ...query, to: i })}>
            <span>{from === i ? '起' : to === i ? '迄' : ''}</span>
            {station}
          </button>
        )
      })}
    </div>
  )
}

function Journey({ query: q, change }: { query: Search; change: (next: Search) => void }) {
  const first = initialSearch().day
  const last = plusDay(first, 29)
  function stop(name: 'from' | 'to') {
    const opposite = name === 'from' ? 'to' : 'from'
    return (
      <label>{name === 'from' ? '出發站' : '抵達站'}
        <select value={q[name]} onChange={e => change({ ...q, [name]: Number(e.target.value) })}>
          {stops.map((station, index) => <option key={station} value={index} disabled={q[opposite] === index}>{station}</option>)}
        </select>
      </label>
    )
  }
  return (
    <section className="rp-inputs" aria-label="行程條件">
      <div className="rp-switch">
        <button aria-pressed={!q.round} onClick={() => change({ ...q, round: false })}>單程</button>
        <button aria-pressed={q.round} onClick={() => change({ ...q, round: true })}>來回</button>
      </div>
      <div className="rp-stops">
        {stop('from')}
        <button aria-label="對調起迄站" onClick={() => change({ ...q, from: q.to, to: q.from })}><ArrowDownUp size={18} /></button>
        {stop('to')}
      </div>
      <div className="rp-dates">
        <label>去程日期<input type="date" min={first} max={last} value={q.day} onChange={e => {
          const day = e.target.value
          if (day >= first && day <= last) change({ ...q, day, back: day > q.back ? day : q.back })
        }} /></label>
        {q.round && <label>回程日期<input type="date" min={q.day} max={last} value={q.back} onChange={e => {
          const back = e.target.value
          if (back >= q.day && back <= last) change({ ...q, back })
        }} /></label>}
      </div>
      <div className="rp-count">
        <label>全票<select value={q.adults} onChange={e => change({ ...q, adults: Number(e.target.value) })}>
          {[1, 2, 3, 4].map(x => <option key={x} value={x} disabled={x + q.children > 4}>{x} 人</option>)}
        </select></label>
        <label>兒童半票<select value={q.children} onChange={e => change({ ...q, children: Number(e.target.value) })}>
          {[0, 1, 2, 3].map(x => <option key={x} value={x} disabled={x + q.adults > 4}>{x} 人</option>)}
        </select></label>
      </div>
      <small>每筆最多 4 人，至少 1 張全票。</small>
    </section>
  )
}

function Pass({ leg, ticket, index }: { leg: Train; ticket: Ticket; index: number }) {
  return (
    <div className="rp-pass">
      <header><b>米徑 RAILPASS</b><span>{index ? '回程' : '去程'}　{leg.day.replaceAll('-', '/')}</span></header>
      <div className="rp-journey">
        <div>{stops[leg.from]}<strong>{at(leg.departure)}</strong></div>
        <div><ArrowRight size={20} />{leg.kind} {leg.code}</div>
        <div>{stops[leg.to]}<strong>{at(leg.arrival)}</strong></div>
      </div>
      <footer>
        <div>
          <strong>03 車　{leg.seats.join('、')}</strong>
          <p>全票 {ticket.search.adults} 張　兒童 {ticket.search.children} 張</p>
          <p>{money(leg.total)}　·　示範票，無法乘車</p>
        </div>
        <QRCodeSVG title="展示用車票碼" value={`RAILPASS-DEMO/${ticket.id}/${leg.day}/${leg.code}/${leg.seats.join('-')}`} size={76} />
      </footer>
    </div>
  )
}

function Action({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return <button className="rp-action" onClick={onClick}>{children}<ArrowRight size={19} /></button>
}

export default function Railpass() {
  const [query, setQuery] = useState(initialSearch)
  const [legs, setLegs] = useState<Train[]>([])
  const [preference, setPreference] = useState(preferences[1])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [editing, setEditing] = useState<Ticket>()
  const [refund, setRefund] = useState<number>()
  const [notice, setNotice] = useState('')
  const [wallet, setWallet] = useState(false)
  const serial = useRef(3186)
  const table = useRef<HTMLElement>(null)
  const complete = legs.length === (query.round ? 2 : 1)
  const outward = legs[0]
  const runs = timetable(query, tickets.filter(item => item.id !== editing?.id), outward)
  const count = query.adults + query.children
  const allocated = reserve(legs, count, preference)
  const diff = cost(legs) - (editing ? cost(editing.legs) : 0)

  function change(q: Search) {
    setQuery(q)
    setLegs([])
  }
  function switchPage(toWallet: boolean) {
    setWallet(toWallet)
    setEditing(undefined)
    setLegs([])
    setNotice('')
    setRefund(undefined)
    document.documentElement.scrollTop = 0
  }
  function choose(run: Train) {
    setLegs([...legs, run])
    requestAnimationFrame(() => {
      if (table.current && table.current.getBoundingClientRect().top < 60) table.current.scrollIntoView?.({ block: 'start' })
    })
  }
  function confirm() {
    const ticket = { id: editing?.id ?? ++serial.current, search: query, preference, legs: allocated }
    setTickets([ticket, ...tickets.filter(item => item.id !== editing?.id)])
    switchPage(true)
    setNotice(editing ? '改票完成，原車票已更新。' : '訂票完成，請查收電子車票。')
  }

  return (
    <div className="railpass">
      <header className="rp-header">
        <button className="rp-brand" onClick={() => switchPage(false)} aria-label="米徑鐵道首頁">
          <svg viewBox="0 0 51 40" fill="currentColor" aria-hidden="true">
            <path d="M1 4h32q14 0 14 10 0 9-14 9H19l-5 7H2l10-14h18q4 0 4-3 0-2-4-2H1zM0 33h15v5H0zm22-7h15l13 12H33z" />
          </svg>
          米徑 <b>Railpass</b>
        </button>
        <span>展示版</span>
        <nav aria-label="鐵道服務">
          <button aria-current={!wallet ? 'page' : undefined} onClick={() => switchPage(false)}>查詢訂票</button>
          <button aria-current={wallet ? 'page' : undefined} onClick={() => switchPage(true)}>
            <TicketIcon size={17} />我的車票{tickets.length > 0 && ' ' + tickets.length}
          </button>
        </nav>
      </header>
      <div className="rp-banner">
        <img src={coast} alt="紅色列車駛過山海線高架橋與稻田" />
        <h1>{wallet ? '我的車票' : '山海線'}<small>{wallet ? 'MY TICKETS' : 'SANHAI LINE'}</small></h1>
      </div>
      {wallet ? (
        <main className="rp-wallet">
          {notice && <p role="status">{notice}</p>}
          {!tickets.length && <><h2>目前沒有車票</h2><Action onClick={() => switchPage(false)}>選擇行程</Action></>}
          {tickets.map(ticket => (
            <article key={ticket.id}>
              <header><h2>訂位編號 MR{ticket.id}</h2><strong>{money(cost(ticket.legs))}</strong></header>
              <div className="rp-passes">{ticket.legs.map((leg, i) => <Pass key={leg.code} index={i} leg={leg} ticket={ticket} />)}</div>
              <footer>
                {refund === ticket.id ? (
                  <>
                    <span>退回整筆 {money(cost(ticket.legs))}？</span>
                    <button onClick={() => setRefund(undefined)}>保留車票</button>
                    <button onClick={() => {
                      setTickets(tickets.filter(item => item.id !== ticket.id))
                      setRefund(undefined)
                      setNotice('已退票，模擬退回 ' + money(cost(ticket.legs)) + '。')
                    }}>確認退票</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => {
                      switchPage(false)
                      setEditing(ticket)
                      setPreference(ticket.preference)
                      setQuery(ticket.search)
                    }}>改票</button>
                    <button onClick={() => setRefund(ticket.id)}>退票</button>
                  </>
                )}
              </footer>
            </article>
          ))}
        </main>
      ) : (
        <>
          <Route query={query} change={change} />
          <main className="rp-main">
            <Journey query={query} change={change} />
            <section ref={table} className="rp-board">
              {editing && <div className="rp-changing">改票 MR{editing.id}　原票 {money(cost(editing.legs))}
                <button onClick={() => switchPage(true)}>取消改票</button></div>}
              {complete ? (
                <>
                  <h2>確認行程</h2>
                  {allocated.map((run, i) => (
                    <div className="rp-review" key={run.code}>
                      <b>{i ? '回程' : '去程'}　{monthDay(run.day)}　{run.kind} {run.code}</b>
                      <strong>{stops[run.from]} {at(run.departure)}　→　{stops[run.to]} {at(run.arrival)}</strong>
                      <span>03 車　{run.seats.join('、')}</span><span>{money(run.total)}</span>
                    </div>
                  ))}
                  <div className="rp-preference">
                    <div>座位偏好</div>
                    {preferences.map(item => <button key={item} aria-pressed={preference === item} onClick={() => setPreference(item)}>{item}</button>)}
                  </div>
                  <p>依餘位優先安排，實際座號如上。此為示範，不會扣款。</p>
                  <div className="rp-total">全票 {query.adults} 張　兒童 {query.children} 張<strong>{money(cost(legs))}</strong></div>
                  {editing && <p>{diff > 0 ? '需補 ' : diff < 0 ? '退回 ' : '無票價差額'}{diff !== 0 && money(Math.abs(diff))}</p>}
                  <div className="rp-checkout">
                    <button onClick={() => setLegs(legs.slice(0, -1))}><ArrowLeft size={16} />重選班次</button>
                    <Action onClick={confirm}>{editing ? '確認改票' : '模擬購票'}</Action>
                  </div>
                </>
              ) : (
                <>
                  {outward && <div className="rp-changing">去程 {outward.kind} {outward.code}　{at(outward.arrival)} 抵達
                    <button onClick={() => setLegs([])}>重選去程</button></div>}
                  <header>
                    <h2>{outward ? '回程' : '去程'}班次</h2>
                    <span>{monthDay(runs[0].day)}　{stops[runs[0].from]} → {stops[runs[0].to]}</span>
                  </header>
                  <div className="rp-labels"><span>車次</span><span>出發</span><span>車程</span><span>抵達</span><span>{count} 人票價</span><span>餘位</span></div>
                  {runs.map(run => {
                    const late = outward && run.day === outward.day && run.departure <= outward.arrival
                    const blocked = late ? '已發車' : !run.seats.length ? '已滿' : run.seats.length < count ? '不足' : null
                    return (
                      <button key={run.code} disabled={!!blocked} onClick={() => choose(run)} className="rp-row">
                        <b className={run.kind === '山海快' ? 'rp-express' : ''}><TrainFront size={16} />{run.kind} {run.code}</b>
                        <strong>{at(run.departure)}</strong>
                        <span className="rp-duration">{run.arrival - run.departure} 分</span>
                        <strong>{at(run.arrival)}</strong>
                        <span>{money(run.total)}</span>
                        <span>{blocked ?? run.seats.length + ' 席'} {!blocked && <ChevronRight size={17} />}</span>
                      </button>
                    )
                  })}
                  {!runs.some(run => (!outward || run.day !== outward.day || run.departure > outward.arrival) && run.seats.length >= count) &&
                    <p role="alert">當天沒有合適班次，請改選日期或調整行程。</p>}
                </>
              )}
            </section>
          </main>
        </>
      )}
    </div>
  )
}
