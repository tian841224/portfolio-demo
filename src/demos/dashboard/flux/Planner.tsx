import { useState } from 'react'
import { ArrowRight, Check, Clock3, PlugZap, ShieldCheck, Sparkles, TriangleAlert } from 'lucide-react'
import {
  chargeCost,
  chargeStart,
  day,
  ends,
  horizon,
  span,
  needs,
  schedule,
  schedules,
  standard,
  statement,
  cents,
  chargeStatement,
  type Prices,
  type Settings,
  type Vehicle,
} from './energy'
import { kw, time } from './House'
import { balance, delta } from './Controls'
import { validPrices } from './records'

const digits = (n: number) => Number(n.toFixed(2))
const hours = Array.from({ length: 48 }, (_, h) => h)

function Hour({
  label,
  value,
  min,
  max,
  on,
}: {
  label: string
  value: number
  min: number
  max: number
  on: (v: number) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => on(+e.target.value)}>
        {hours
          .filter((h) => h >= min && h <= max)
          .map((h) => (
            <option key={h} value={h}>
              {h === 24 && label === '尖峰結束' ? '24:00' : time(h)}
            </option>
          ))}
      </select>
    </label>
  )
}

function PriceLine({ s, choice }: { s: Settings; choice?: (at: number) => void }) {
  const { car, latest, duration } = needs(s)
  const offset = horizon(s) === 48 ? car.plug : 0
  const data = day(s).slice(offset, offset + 24)
  const selected = chargeStart(s)
  const high = Math.max(1, ...data.map((r) => r.price))
  return (
    <div className="fx-profile">
      <div className="fx-series" role="group" aria-label="逐時電價及充電">
        {data.map((r) => {
          const valid = !!duration && r.hour >= car.plug && r.hour <= latest
          const title = time(r.hour) + ' 每度 ' + r.price + ' 元' + (r.ev ? '，充 ' + kw(r.ev) + ' 度' : '')
          const content = (
            <>
              <i style={{ height: Math.max(3, (r.price / high) * 100) + '%' }} />
              {r.hour % 4 === 0 && <span>{r.hour === 24 ? '翌日 00' : String(r.hour % 24).padStart(2, '0')}</span>}
            </>
          )
          return (
            <div
              key={r.hour}
              data-valid={valid}
              data-running={!!r.ev}
              data-selected={selected === r.hour}
              data-midnight={r.hour === 24}
              title={title}
              role="img"
              aria-label={title}
            >
              {content}
            </div>
          )
        })}
        {choice && duration > 0 && latest > car.plug && (
          <input
            type="range"
            min={car.plug}
            max={latest}
            step={1}
            value={selected ?? car.plug}
            aria-label="拖曳調整開始時刻"
            aria-valuetext={
              selected === null ? '暫停' : time(selected) + '，每度 ' + data[selected - offset].price + ' 元'
            }
            style={{ left: ((car.plug - offset) * 100) / 24 + '%', width: ((latest - car.plug + 1) * 100) / 24 + '%' }}
            onChange={(e) => choice(+e.target.value)}
          />
        )}
      </div>
      <div className="fx-legend">
        <span>每度電價</span>
        <span>充電時段</span>
        <b>最高 {Math.max(...data.map((r) => r.price))} 元</b>
      </div>
    </div>
  )
}

export function Meter({ from, value, target }: { from: number; value: number; target: number }) {
  return (
    <div className="fx-meter" aria-hidden="true">
      <div style={{ width: value + '%' }} />
      <i style={{ width: from + '%' }} />
      <span style={{ left: target + '%' }} />
    </div>
  )
}

type Base = { settings: Settings; set: (s: Settings) => void }
export function Planner({ settings: s, set, run, active }: { run: () => void; active: boolean } & Base) {
  const start = chargeStart(s)
  const { car, wanted, missing, achievable, duration, latest } = needs(s)
  const { plans, best } = schedules(s)
  const readings = day(s)
  const summary = statement(readings)
  const bill = chargeStatement(chargeCost(s, readings))
  const overnight = horizon(s) === 48
  const exact = car.from + achievable / 600
  const cost = summary.cost - cents(best.cost) / 100
  const choose = (n: number) => set(schedule(s, n))
  function update(patch: Partial<Vehicle>) {
    const vehicle = { ...car, ...patch }
    const next = { ...s, vehicle }
    const h = chargeStart(next)
    set(h === null ? next : schedule(next, h))
  }
  return (
    <main className="fx-page fx-plan">
      <div className="fx-heading">
        <h2>充電計畫</h2>
        <span>
          <PlugZap size={17} />
          車位 01 · 60 度電池
        </span>
      </div>
      <div className="fx-edit">
        <section className="fx-box">
          <h3>用車時間</h3>
          <div className="fx-toggle" role="group" aria-label="用車情境">
            <button aria-pressed={car.plug === 0 && car.leave === 24} onClick={() => update({ plug: 0, leave: 24 })}>
              今天全天
            </button>
            <button aria-pressed={car.plug === 20 && car.leave === 31} onClick={() => update({ plug: 20, leave: 31 })}>
              今晚回家，明早出發
            </button>
          </div>
          <div className="fx-pair">
            <Hour
              label="可插槍時間"
              value={car.plug}
              min={0}
              max={23}
              on={(plug) => {
                const leave = car.leave % 24
                update({ plug, leave: leave > plug ? leave : leave + 24 })
              }}
            />
            <Hour
              label="預計出發"
              value={car.leave}
              min={car.plug + 1}
              max={car.plug + 24}
              on={(leave) => update({ leave })}
            />
          </div>
          <label className="fx-range">
            目前電量<b aria-hidden="true">{car.from}%</b>
            <input
              type="range"
              min="0"
              max="100"
              aria-label="目前電量"
              aria-valuetext={car.from + '%'}
              value={car.from}
              onChange={(e) => update({ from: +e.target.value })}
            />
          </label>
          <label className="fx-range">
            出發目標<b aria-hidden="true">{car.to}%</b>
            <input
              type="range"
              min="0"
              max="100"
              aria-label="出發目標"
              aria-valuetext={car.to + '%'}
              value={car.to}
              onChange={(e) => update({ to: +e.target.value })}
            />
          </label>
          <h4>充電功率</h4>
          <div className="fx-toggle" role="group" aria-label="充電功率">
            {[1500, 3000, 6000].map((power) => (
              <button key={power} aria-pressed={power === car.power} onClick={() => update({ power })}>
                {power / 1000} kW
              </button>
            ))}
          </div>
        </section>
        <section className="fx-outcome">
          <div className="fx-soc" aria-live="polite">
            <span>{start === null && !wanted ? '已達目標' : start === null ? '已暫停' : '出發時預計電量'}</span>
            <strong>{digits(start === null ? car.from : exact)}%</strong>
            <span>
              {!wanted
                ? '不需要充電'
                : start === null
                  ? '選擇開始時間後可恢復'
                  : '補充 ' + digits(achievable / 1000) + ' 度'}
            </span>
          </div>
          <Meter from={car.from} value={start === null ? car.from : exact} target={car.to} />
          {!!missing && (
            <p role="status" className="fx-alert">
              <TriangleAlert size={19} />
              連充 {duration} 小時仍差 {digits(missing / 1000)} 度。請調高功率或延後出發。
            </p>
          )}
          <div className="fx-times">
            <label>
              開始充電
              <select
                value={start ?? ''}
                disabled={!wanted}
                onChange={(e) => (e.target.value === '' ? set({ ...s, ev: 2 }) : choose(+e.target.value))}
              >
                <option value="">{wanted ? '暫停' : '不用充電'}</option>
                {wanted > 0 &&
                  plans.map((p) => (
                    <option key={p.start} value={p.start}>
                      {time(p.start)}
                    </option>
                  ))}
              </select>
            </label>
            <div>
              預計結束<b>{start === null ? '—' : ends(s, start)}</b>
            </div>
            <div>
              充電增額<b>{bill.cost.toFixed(2)} 元</b>
            </div>
          </div>
          <PriceLine s={s} choice={choose} />
          {wanted > 0 && latest > car.plug && (
            <p className="fx-guide">
              拖曳電價圖可改起充時間。{start !== null && time(start) + ' 每度 ' + readings[start].price + ' 元。'}
            </p>
          )}
          <div className="fx-shortcuts">
            <button onClick={() => choose(best.start)} disabled={!wanted} aria-pressed={start === best.start}>
              <Sparkles size={17} />
              最省 {wanted ? time(best.start) : '—'}
            </button>
            <button onClick={() => choose(latest)} disabled={!wanted} aria-pressed={start === latest}>
              <Clock3 size={17} />
              最晚 {wanted ? time(latest) : '—'}
            </button>
          </div>
          <p className="fx-hint">
            {start === null
              ? '選擇出發前的連續充電時段。'
              : cost > 0.005
                ? '改成 ' + time(best.start) + ' 開始，' + span(s) + '可省 ' + cost.toFixed(2) + ' 元。'
                : missing
                  ? '已使用全部可充電時間。'
                  : '目前已是可準時完成的最低費用。'}
          </p>
          <div className="fx-cost-break">
            {bill.daily.map((net, i) => (
              <span key={i}>
                {overnight ? (i ? '翌日' : '今日') : '全日'}
                {balance(net)}
                <b>{Math.abs(net).toFixed(2)} 元</b>
              </span>
            ))}
          </div>
          <p className="fx-note">
            充電增額為{span(s)}總費用扣除車位未充電時的費用。{overnight && '電池存量跨午夜延續。'}
          </p>
          {active && <p className="fx-note">先前啟動的模擬仍在進行。結束後才能以新設定充電。</p>}
          <button className="fx-primary" disabled={!active && start === null} onClick={run}>
            {active ? '繼續上次模擬' : '開始模擬充電'}
            <ArrowRight size={19} />
          </button>
        </section>
      </div>
    </main>
  )
}

const fieldNames = { cheap: '離峰買電', peak: '尖峰買電', flat: '固定買電', sell: '賣電收入' }
type Field = keyof typeof fieldNames
const validRate = (value: string) => /^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) <= 50
const values = (p: Prices) => ({
  cheap: String(p.cheap),
  peak: String(p.peak),
  flat: String(p.flat),
  sell: String(p.sell),
})
export function Tariffs({ settings: s, set, plan }: Base & { plan: () => void }) {
  const [draft, change] = useState(s)
  const [rate, type] = useState(values(s.prices ?? standard))
  const [saved, mark] = useState(false)
  const price = draft.prices ?? standard
  const timeBased = draft.grid === 0
  const fields: Field[] = timeBased ? ['cheap', 'peak', 'sell'] : ['flat', 'sell']
  const valid = validPrices(price) && fields.every((k) => validRate(rate[k]))
  const current = statement(day(s)),
    readings = day(draft),
    total = statement(readings)
  const { best } = schedules(draft)
  function edit(next: Settings) {
    change(next)
    mark(false)
  }
  function update(k: Field, value: string) {
    type({ ...rate, [k]: value })
    const n = Number(value)
    if (validRate(value)) edit({ ...draft, prices: { ...price, [k]: n } })
    else mark(false)
  }
  function reset() {
    edit(s)
    type(values(s.prices ?? standard))
  }
  return (
    <main className="fx-page fx-rates">
      <div className="fx-heading">
        <h2>電價與備援</h2>
        <span>示範費率 · 新台幣／度</span>
      </div>
      <div className="fx-edit">
        <section className="fx-box">
          <h3>計價方式</h3>
          <div className="fx-toggle">
            {['時間電價', '單一費率'].map((n, i) => (
              <button
                key={n}
                aria-pressed={draft.grid === i}
                onClick={() => {
                  edit({ ...draft, grid: i })
                  type(values(price))
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="fx-pair">
            {fields.map((k) => (
              <label key={k}>
                {fieldNames[k]}
                <input
                  aria-label={fieldNames[k]}
                  value={rate[k]}
                  inputMode="decimal"
                  maxLength={6}
                  onChange={(e) => update(k, e.target.value)}
                />
              </label>
            ))}
          </div>
          {!valid && (
            <p role="alert" className="fx-alert">
              請填入 0 到 50 元，最多兩位小數。
            </p>
          )}
          <div className="fx-pair">
            <Hour
              label="尖峰開始"
              value={price.begin}
              min={0}
              max={price.end - 1}
              on={(begin) => edit({ ...draft, prices: { ...price, begin } })}
            />
            <Hour
              label="尖峰結束"
              value={price.end}
              min={price.begin + 1}
              max={24}
              on={(end) => edit({ ...draft, prices: { ...price, end } })}
            />
          </div>
          <h3>儲能電池</h3>
          <div className="fx-toggle">
            {['自用優先', '尖峰放電', '待機'].map((n, i) => (
              <button key={n} aria-pressed={draft.battery === i} onClick={() => edit({ ...draft, battery: i })}>
                {n}
              </button>
            ))}
          </div>
          <label className="fx-range">
            保留備援<b aria-hidden="true">{draft.reserve ?? 10}%</b>
            <input
              type="range"
              aria-label="保留備援"
              min="0"
              max="90"
              step="5"
              value={draft.reserve ?? 10}
              aria-valuetext={(draft.reserve ?? 10) + '%'}
              onChange={(e) => edit({ ...draft, reserve: +e.target.value })}
            />
          </label>
        </section>
        <section className="fx-outcome">
          <div className="fx-soc" aria-live="polite">
            <span>
              {span(draft)}
              {balance(total.cost)}
            </span>
            <strong>
              {valid ? Math.abs(total.cost).toFixed(2) : '—'}
              <small> 元</small>
            </strong>
            <span>
              {!valid
                ? '修正費率後重新試算'
                : saved
                  ? '已套用'
                  : Math.abs(total.cost - current.cost) < 0.005
                    ? '與目前相同'
                    : '相較目前' + delta(total.cost - current.cost)}
            </span>
          </div>
          <PriceLine s={draft} />
          <div className="fx-lines">
            <div>
              買電 {kw(total.bought)} 度<b>{valid ? total.purchases.toFixed(2) + ' 元' : '—'}</b>
            </div>
            <div>
              賣電 {kw(total.sold)} 度<b>{valid ? total.income.toFixed(2) + ' 元' : '—'}</b>
            </div>
            <div>
              {horizon(draft) === 48 ? '翌日結束' : '日終'}電池存量<b>{kw(readings[readings.length - 1].stored)} 度</b>
            </div>
            <div>
              試算最省充電起點<b>{valid && needs(draft).wanted ? time(best.start) : '—'}</b>
            </div>
          </div>
          <p className="fx-hint">
            <ShieldCheck size={19} />
            電池容量 15 度，起始 40%。保留量高於目前電量時暫不放電，等太陽能補足。尖峰放電依設定時段運作。
          </p>
          <div className="fx-actions">
            <button className="fx-secondary" onClick={reset}>
              取消變更
            </button>
            <button
              className="fx-primary"
              disabled={!valid}
              onClick={() => {
                set(draft)
                mark(true)
              }}
            >
              <Check size={19} />
              {saved ? '已套用設定' : '套用設定'}
            </button>
          </div>
          {saved && (
            <button className="fx-link" onClick={plan}>
              檢視新的充電計畫
              <ArrowRight size={17} />
            </button>
          )}
        </section>
      </div>
    </main>
  )
}
