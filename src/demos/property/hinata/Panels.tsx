import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, CalendarDays, Check, X } from 'lucide-react'
import { homes, plans, price, times, visitDays, type Home, type Visit } from './homes'

export function Panel({ title, close, children, full = false }: {
  title: string; close: () => void; children: ReactNode; full?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    if (node.showModal) node.showModal()
    else node.open = true
    return () => node.close?.()
  }, [])
  return (
    <dialog className={'hi-panel' + (full ? ' hi-zoom' : '')} ref={ref} aria-label={title} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div>
        <header><h2>{title}</h2><button aria-label="關閉" onClick={close}><X /></button></header>
        {children}
      </div>
    </dialog>
  )
}

export function Listings({ open }: { open: (home: Home) => void }) {
  const [budget, setBudget] = useState(2000)
  const [available, setAvailable] = useState(true)
  const filtered = homes.filter(home => home.price <= budget && (!available || home.available))
  return (
    <>
      <div className="hi-filters">
        <label>總價上限
          <select aria-label="總價上限" value={budget} onChange={event => setBudget(Number(event.target.value))}>
            {[1200, 1300, 1500, 1800, 2000].map(n => <option key={n} value={n}>{n === 2000 ? '不限' : price(n) + ' 萬'}</option>)}
          </select>
        </label>
        <label><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />只看可售</label>
      </div>
      <div className="hi-rows">
        {filtered.map(home => (
          <button key={home.id} onClick={() => open(home)}>
            <strong>{home.id}</strong>
            <span>{plans[home.layout].name}　{home.floor} 樓<small>{plans[home.layout].type} · {plans[home.layout].area} 坪</small></span>
            <span>{price(home.price)} 萬<small>{home.available ? '可售' : '已售出'}</small></span>
            <ArrowRight size={18} />
          </button>
        ))}
      </div>
      {!filtered.length && (
        <div className="hi-empty">
          <p>目前沒有符合條件的戶別。</p>
          <button className="hi-link" onClick={() => setBudget(2000)}>移除預算限制</button>
        </div>
      )}
    </>
  )
}

export function Comparison({ home, open }: { home: Home; open: (home: Home) => void }) {
  const [pair, setPair] = useState([home, homes.find(item => item.layout !== home.layout)!])
  const stats: [string, (unit: Home) => string][] = [
    ['總價', item => price(item.price) + ' 萬'],
    ['每坪', item => (item.price / plans[item.layout].area).toFixed(1) + ' 萬'],
    ['格局', item => plans[item.layout].type],
    ['建坪', item => plans[item.layout].area + ' 坪'],
    ['室內', item => plans[item.layout].inside + ' 坪'],
    ['採光', item => plans[item.layout].light],
    ['狀態', item => item.available ? '可售' : '已售出'],
  ]
  const difference = pair[0].price - pair[1].price
  return (
    <>
      <table className="hi-table">
        <thead><tr>
          <th>戶別</th>
          {pair.map((item, i) => (
            <th key={i}>
              <select aria-label={i ? '比較戶別二' : '比較戶別一'} value={item.id}
                onChange={e => setPair(pair.map((prev, j) => j === i ? homes.find(unit => unit.id === e.target.value)! : prev))}>
                {homes.map(unit => <option key={unit.id} value={unit.id} disabled={unit === pair[1 - i]}>{unit.id} · {unit.floor} 樓</option>)}
              </select>
            </th>
          ))}
        </tr></thead>
        <tbody>
          {stats.map(([name, value]) => (
            <tr key={name}><th scope="row">{name}</th>{pair.map(item => <td key={item.id}>{value(item)}</td>)}</tr>
          ))}
          <tr><td />{pair.map(item => <td key={item.id}><button className="hi-link" onClick={() => open(item)}>看 {item.id} 格局</button></td>)}</tr>
        </tbody>
      </table>
      <p className="hi-difference" aria-live="polite">{pair[difference > 0 ? 0 : 1].id} 總價多 {price(Math.abs(difference))} 萬元</p>
    </>
  )
}

export function Booking({ home, previous, save }: {
  home: Home; previous?: Visit; save: (visit: Visit) => void
}) {
  const [dates] = useState(visitDays)
  const [day, setDay] = useState(previous?.day ?? dates[0])
  const [time, setTime] = useState(previous?.time ?? '')
  const full = times[(dates.indexOf(day) + 1) % times.length]
  const same = previous && previous.day === day && previous.time === time && home.id === previous.home.id
  return (
    <>
      <p className="hi-location">{home.id}　{plans[home.layout].name}　/　{home.floor} 樓　{plans[home.layout].type}</p>
      <fieldset>
        <legend>看屋日期</legend>
        {dates.map(date => (
          <button key={date} aria-pressed={date === day} onClick={() => {
            if (date !== day) { setDay(date); setTime('') }
          }}>{date}</button>
        ))}
      </fieldset>
      <fieldset>
        <legend>預約時段</legend>
        {times.map(slot =>
          <button key={slot} disabled={slot === full} aria-pressed={time === slot} onClick={() => setTime(slot)}>
            {slot}{slot === full && <small>已額滿</small>}
          </button>)}
      </fieldset>
      <p>示範看屋流程，不會送出資料或聯絡你。</p>
      <button className="hi-action" disabled={!time || same} onClick={() => save({ home, day, time })}>
        <CalendarDays size={18} />{previous ? '確認改期' : '確認預約'}
      </button>
    </>
  )
}

export function Receipt({ visit, change, cancel }: { visit: Visit; change: () => void; cancel: () => void }) {
  return (
    <>
      <p className="hi-location"><Check size={18} />已預約 {visit.home.id}　{plans[visit.home.layout].name}　/　{visit.home.floor} 樓</p>
      <div className="hi-time">{visit.day}　{visit.time}</div>
      <p>此為示範預約，僅在本次瀏覽期間保留。</p>
      <div className="hi-actions"><button className="hi-link" onClick={cancel}>取消預約</button>
        <button className="hi-action" onClick={change}>更改時間</button>
      </div>
    </>
  )
}
