import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, CalendarDays, Check, X } from 'lucide-react'
import {
  homes,
  plans,
  price,
  times,
  visitDays,
  book,
  fullAt,
  intents,
  mortgage,
  standard,
  type Home,
  type VisitRecord,
  type Terms,
} from './homes'
import { photograph } from './gallery'
import { Drawing } from './Plan'
export function Panel({
  title,
  close,
  children,
  full = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  full?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    if (node.showModal) node.showModal()
    else node.open = true
    return () => node.close?.()
  }, [])
  return (
    <dialog
      className={'hi-panel' + (full ? ' hi-zoom' : '')}
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export type Filters = { available: boolean; layout: string; budget: number }
export const defaults: Filters = { available: true, layout: 'all', budget: 2000 }

export function Listings({
  open,
  filters,
  filter,
  current,
}: {
  open: (home: Home) => void
  filters: Filters
  filter: (filters: Filters) => void
  current: Home
}) {
  const { budget, available, layout } = filters
  const filtered = homes.filter(
    (home) =>
      home.price <= budget && (!available || home.available) && (layout === 'all' || home.layout === layout),
  )
  return (
    <>
      <div className="hi-filters">
        <label>
          總價上限
          <select
            aria-label="總價上限"
            value={budget}
            onChange={(e) => filter({ ...filters, budget: Number(e.target.value) })}
          >
            {[1200, 1300, 1500, 1800, 2000].map((n) => (
              <option key={n} value={n}>
                {n === 2000 ? '不限' : price(n) + ' 萬'}
              </option>
            ))}
          </select>
        </label>
        <label>
          格局
          <select
            aria-label="格局"
            value={layout}
            onChange={(e) => filter({ ...filters, layout: e.target.value })}
          >
            <option value="all">全部</option>
            <option value="east">1+1 房</option>
            <option value="west">2 房</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => filter({ ...filters, available: e.target.checked })}
          />
          只看可售
        </label>
        <span role="status">
          {filtered.length} / {homes.length} 戶
        </span>
      </div>
      <div className="hi-houses">
        {(['east', 'west'] as const).map((key) => {
          const found = filtered.filter((h) => h.layout === key)
          const plan = plans[key]
          return (
            found.length > 0 && (
              <section key={key}>
                <img alt={plan.name + '客廳'} src={photograph(key, 0)} />
                <div>
                  <h2>
                    {plan.code} 型　{plan.name}{' '}
                    <small>
                      {plan.type}　{plan.light}
                    </small>
                  </h2>
                  <p>
                    建坪 {plan.area} 坪　／　室內 {plan.inside} 坪
                  </p>
                </div>
                <div className="hi-rows">
                  {found.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => open(h)}
                      aria-current={h === current ? 'true' : undefined}
                    >
                      <strong>{h.id}</strong>
                      <span>{h.floor} 樓</span>
                      <span>{price(h.price)} 萬</span>
                      <span>{h.available ? '可售' : '已售出'}</span>
                      <ArrowRight size={17} />
                    </button>
                  ))}
                </div>
              </section>
            )
          )
        })}
      </div>
      {!filtered.length && (
        <div className="hi-empty">
          <p>目前沒有符合條件的戶別。</p>
          <button className="hi-link" onClick={() => filter(defaults)}>
            清除篩選條件
          </button>
        </div>
      )}
    </>
  )
}

type Pair = [Home, Home]
type ComparisonProps = {
  pair: Pair
  select: (pair: Pair) => void
  terms: Terms
  change: (t: Terms) => void
  open: (h: Home) => void
}
export function Comparison({ pair, select, terms, change, open }: ComparisonProps) {
  const costs = pair.map((h) => mortgage(h, terms))
  const stats: [string, (h: Home, i: number) => string][] = [
    ['總價', (h) => price(h.price) + ' 萬'],
    ['每坪', (h) => (h.price / plans[h.layout].area).toFixed(1) + ' 萬'],
    ['格局', (h) => plans[h.layout].type + '・' + plans[h.layout].light],
    ['建坪', (h) => plans[h.layout].area + ' 坪'],
    ['室內', (h) => plans[h.layout].inside + ' 坪'],
    ['狀態', (h) => (h.available ? '可售' : '已售出')],
  ]
  const owed: [string, keyof ReturnType<typeof mortgage>][] = [
    ['月付', 'monthly'],
    ['自備款', 'down'],
    ['貸款', 'principal'],
    ['總利息', 'interest'],
    ['合計支出', 'total'],
  ]
  const difference = pair[0].price - pair[1].price
  const richer = pair[difference > 0 ? 0 : 1]
  return (
    <div className="hi-comparison">
      <section>
        <table className="hi-table" aria-label="房屋條件">
          <thead>
            <tr>
              <th>戶別</th>
              {pair.map((h, i) => (
                <th key={i}>
                  <select
                    aria-label={i ? '比較戶別二' : '比較戶別一'}
                    value={h.id}
                    onChange={(e) => {
                      const next = homes.find((unit) => unit.id === e.target.value)!
                      select(i ? [pair[0], next] : [next, pair[1]])
                    }}
                  >
                    {homes.map((u) => (
                      <option key={u.id} value={u.id} disabled={u === pair[1 - i]}>
                        {u.id} · {u.floor} 樓
                      </option>
                    ))}
                  </select>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">平面</th>
              {pair.map((h) => (
                <td key={h.id}>
                  <Drawing layout={h.layout} />
                </td>
              ))}
            </tr>
            {stats.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {pair.map((h, i) => (
                  <td key={h.id}>{value(h, i)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <td />
              {pair.map((h) => (
                <td key={h.id}>
                  <button className="hi-link" onClick={() => open(h)}>
                    看 {h.id} 格局
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>
          房貸試算 <small>新台幣・元</small>
        </h2>
        <div className="hi-loan">
          <label>
            頭期款
            <select
              aria-label="頭期款"
              value={terms.deposit}
              onChange={(e) => change({ ...terms, deposit: Number(e.target.value) })}
            >
              {[20, 25, 30, 35, 40, 45, 50].map((n) => (
                <option key={n} value={n}>
                  {n}%
                </option>
              ))}
            </select>
          </label>
          <label>
            貸款年限
            <select
              aria-label="貸款年限"
              value={terms.years}
              onChange={(e) => change({ ...terms, years: Number(e.target.value) })}
            >
              {[15, 20, 25, 30, 35, 40].map((n) => (
                <option key={n} value={n}>
                  {n} 年
                </option>
              ))}
            </select>
          </label>
          <label>
            年利率
            <select
              aria-label="年利率"
              value={terms.rate}
              onChange={(e) => change({ ...terms, rate: Number(e.target.value) })}
            >
              {Array.from({ length: 41 }, (_, i) => (10 + i) / 10).map((n) => (
                <option key={n} value={n}>
                  {n.toFixed(1)}%
                </option>
              ))}
            </select>
          </label>
        </div>
        <table className="hi-table hi-amounts" aria-label="房貸試算金額">
          <thead>
            <tr>
              <th>戶別</th>
              {pair.map((h) => (
                <th key={h.id}>{h.id}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {owed.map(([label, key]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {costs.map((c, i) => (
                  <td key={i}>{price(c[key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="hi-difference" aria-live="polite">
          <p>
            {richer.id} 總價多 {price(Math.abs(difference))} 萬元
          </p>
          <small>每月多付 {price(Math.abs(costs[0].monthly - costs[1].monthly))} 元</small>
        </div>
        <p>依固定利率本息平均攤還，每期金額四捨五入。合計含自備款與貸款本息，不含稅費、車位及裝潢。</p>
        <button className="hi-link" onClick={() => change(standard)}>
          還原試算條件
        </button>
      </section>
    </div>
  )
}

export function Booking({
  home,
  history,
  save,
}: {
  home: Home
  history: VisitRecord[]
  save: (visits: VisitRecord[]) => void
}) {
  const previous = history[0]?.status === '已預約' ? history[0] : undefined
  const [dates] = useState(visitDays)
  const [day, setDay] = useState(previous && dates.includes(previous.day) ? previous.day : dates[0])
  const [time, setTime] = useState(
    previous?.day === day && previous.time !== fullAt(day, dates) ? previous.time : '',
  )
  const [unit, setUnit] = useState(home)
  const [count, setCount] = useState(previous?.count ?? 2)
  const [intent, setIntent] = useState(previous?.intent ?? intents[0])
  const next = book(history, { home: unit, day, time }, count, intent, dates)
  return (
    <>
      <div className="hi-arrange">
        <label>
          看屋戶別
          <select
            aria-label="看屋戶別"
            value={unit.id}
            onChange={(e) => setUnit(homes.find((h) => h.id === e.target.value)!)}
          >
            {homes
              .filter((h) => h.available)
              .map((h) => (
                <option key={h.id} value={h.id}>
                  {h.id} {plans[h.layout].name}
                </option>
              ))}
          </select>
        </label>
        <label>
          看屋人數
          <select aria-label="看屋人數" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} 人
              </option>
            ))}
          </select>
        </label>
        <label>
          賞屋重點
          <select aria-label="賞屋重點" value={intent} onChange={(e) => setIntent(e.target.value)}>
            {intents.map((reason) => (
              <option key={reason}>{reason}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset>
        <legend>看屋日期</legend>
        {dates.map((d) => (
          <button
            key={d}
            aria-pressed={day === d}
            onClick={() => {
              if (d !== day) {
                setDay(d)
                setTime('')
              }
            }}
          >
            {d}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>預約時段</legend>
        {times.map((slot) => (
          <button
            key={slot}
            disabled={slot === fullAt(day, dates)}
            aria-pressed={time === slot}
            onClick={() => setTime(slot)}
          >
            {slot}
            {slot === fullAt(day, dates) && <small>已額滿</small>}
          </button>
        ))}
      </fieldset>
      {previous && (
        <p>
          原預約為 {previous.home.id}　{previous.day} {previous.time}，確認後由新安排取代。
        </p>
      )}
      <p>每次看屋 45 分鐘，僅供模擬，不會傳送資料。</p>
      <button className="hi-action" disabled={next === history} onClick={() => save(next)}>
        <CalendarDays size={18} />
        {previous ? '確認改期' : '確認預約'}
      </button>
    </>
  )
}

export function Receipt({
  history,
  open,
  change,
  cancel,
  close,
}: {
  history: VisitRecord[]
  open: (home: Home) => void
  change: () => void
  cancel: () => void
  close: () => void
}) {
  const [latest, ...past] = history
  const active = latest?.status === '已預約'
  return (
    <>
      <div className="hi-schedule">
        {latest && (
          <img src={photograph(latest.home.layout, 1)} alt={plans[latest.home.layout].name + '餐廚示意'} />
        )}
        <div>
          {latest && (
            <>
              <p className="hi-location">
                {active ? <Check size={18} /> : <X size={18} />}
                {latest.status} {latest.home.id}　{plans[latest.home.layout].name}　/　{latest.home.floor} 樓
              </p>
              <div className="hi-time">
                {latest.day}　{latest.time}
              </div>
              <p>
                {latest.count} 人　·　{latest.intent}　·　45 分鐘
              </p>
              <p>預約編號　{latest.reference}</p>
            </>
          )}
          <p>展示預約，只保留在本分頁。</p>
          {active ? (
            <div className="hi-actions">
              <button className="hi-link" onClick={cancel}>
                取消預約
              </button>
              <button className="hi-action" onClick={change}>
                更改時間
              </button>
            </div>
          ) : (
            <button className="hi-action" onClick={close}>
              繼續看屋
            </button>
          )}
        </div>
      </div>
      {past.length > 0 && (
        <section className="hi-archive">
          <h2>異動紀錄</h2>
          {past.map((v) => (
            <div key={v.reference}>
              <span>
                {v.status}　{v.reference}
              </span>
              <span>
                {v.day}　{v.time}　{v.count} 人
              </span>
              <button className="hi-link" onClick={() => open(v.home)}>
                看 {v.home.id} 格局
              </button>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
