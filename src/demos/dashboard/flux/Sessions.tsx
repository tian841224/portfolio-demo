import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronRight, Download, Play, SkipForward, Square } from 'lucide-react'
import { download, toCsv } from '../../pos/admin/csv'
import { kw, time } from './House'
import { chargeStart, chargeStatement, needs } from './energy'
import { Meter } from './Planner'
import { advance, exportRows, serial, report, type Session, type HouseState } from './records'

const filters = ['全部', '已達標', '未達標', '提早結束']
const outcome = (r: ReturnType<typeof report>) => (r.stopped ? filters[3] : r.missing ? filters[2] : filters[1])
export function historyFilter(request: string | null, selected?: Session) {
  const value = filters.find((item) => request === item)
  return !value || (selected && outcome(report(selected)) !== value) ? filters[0] : value
}
export function historyQuery(id?: number, filter = filters[0]) {
  const query: Record<string, string> = { view: 'history' }
  if (id) query.id = String(id)
  if (filter !== filters[0]) query.result = filter
  return query
}
const pct = (n: number) => +n.toFixed(1) + '%'
type Props = {
  state: HouseState
  change: (next: HouseState) => void
  selected?: Session
  filter: string
  open: (id?: number, filter?: string) => void
  plan: () => void
}

function Live({ state, change, open }: Props) {
  const run = state.run!
  const v = report(run)
  const { duration } = needs(run.settings)
  function advanceBy(command: 'step' | 'finish' | 'stop') {
    const next = advance(state, command)
    change(next)
    if (next.history.length > state.history.length) open(next.history[0].id)
  }
  return (
    <section className="fx-live">
      <div>
        <strong>模擬充電中</strong>
        <p>
          {time(chargeStart(run.settings)!)} 開始 · {v.car.power / 1000} kW
        </p>
      </div>
      <div className="fx-live-meter" aria-live="polite">
        <div>
          <b>
            {v.end}　{pct(v.target)}
          </b>
          <span>已充 {kw(v.amount)} 度</span>
        </div>
        <Meter from={v.car.from} value={v.target} target={v.car.to} />
      </div>
      <div className="fx-actions">
        <button className="fx-secondary" onClick={() => advanceBy('stop')}>
          <Square size={15} />
          {run.steps ? '提早結束' : '取消模擬'}
        </button>
        <button className="fx-secondary" onClick={() => advanceBy('step')}>
          <Play size={15} />
          {run.steps + 1 === duration ? '完成最後一段' : '往後一小時'}
        </button>
        <button className="fx-primary" onClick={() => advanceBy('finish')}>
          <SkipForward size={18} />
          充到結束
        </button>
      </div>
    </section>
  )
}

function Details({ session }: { session: Session }) {
  const r = report(session)
  const bill = chargeStatement(r)
  return (
    <article className="fx-session">
      <h3>
        {serial(session.id)}{' '}
        <span>
          {session.id <= 2 ? '開場範例' : '本次模擬'} · {outcome(r)}
        </span>
      </h3>
      <div className="fx-soc">
        <strong>
          {kw(r.amount)}
          <small> 度</small>
        </strong>
        <span>
          {time(r.start)} 至 {r.end}
        </span>
      </div>
      <Meter from={r.car.from} value={r.target} target={r.car.to} />
      <div className="fx-key">
        <span>
          {pct(r.car.from)} → {pct(r.target)}
        </span>
        <span>目標 {r.car.to}%</span>
      </div>
      <div className="fx-mix-title">
        電力來源 <small>每列最多一小時</small>
      </div>
      <div className="fx-mix">
        {r.used.map((item) => (
          <div key={item.hour}>
            <span>{time(item.hour)}</span>
            <div
              aria-label={
                time(item.hour) +
                ' 日照 ' +
                kw(item.solar) +
                ' 度，電池 ' +
                kw(item.battery) +
                ' 度，市電 ' +
                kw(item.grid) +
                ' 度'
              }
              role="img"
            >
              {[item.solar, item.battery, item.grid].map((n, i) => (
                <i key={i} style={{ width: (100 * n) / r.car.power + '%' }} />
              ))}
            </div>
            <b>{kw(item.ev)} 度</b>
          </div>
        ))}
      </div>
      <div className="fx-mix-legend">
        {(['solar', 'battery', 'grid'] as const).map((k, i) => (
          <span key={k}>
            <i />
            {['日照', '電池', '市電'][i]} {kw(r.used.reduce((n, item) => n + item[k], 0))} 度
          </span>
        ))}
      </div>
      <div className="fx-lines">
        {bill.daily.map((net, i) => (
          <div key={i}>
            {i ? '翌日' : '今日'}含充電淨支出<b>{net.toFixed(2)} 元</b>
          </div>
        ))}
        {bill.daily.length === 2 && (
          <div>
            兩日合計淨支出<b>{bill.actual.toFixed(2)} 元</b>
          </div>
        )}
        <div>
          {bill.daily.length === 2 ? '兩日' : '同條件'}未充電淨支出<b>{bill.baseline.toFixed(2)} 元</b>
        </div>
        <div>
          充電增加費用<b>{bill.cost.toFixed(2)} 元</b>
        </div>
      </div>
      <p className="fx-hint">
        費用比較使用充電當下的設定。計入發電與家用電池對整段期間買電、售電的影響。淨支出負值表示售電收入較高。
        {bill.daily.length === 2 && '金額計至分，跨日尾差列入翌日。'}
      </p>
    </article>
  )
}

export function Sessions(props: Props) {
  const { state, open, selected, plan, filter } = props
  const list = state.history.filter((s) => filter === filters[0] || outcome(report(s)) === filter)
  const records = useRef<HTMLDivElement>(null)
  function show(id?: number) {
    open(id, filter)
    if (id && id === selected?.id) scrollToDetail()
  }
  useEffect(() => {
    if (selected) scrollToDetail()
  }, [selected])
  function scrollToDetail() {
    window.requestAnimationFrame?.(() => {
      const detail = records.current?.querySelector('article')
      if (detail && detail.getBoundingClientRect().top > window.innerHeight * 0.48) {
        detail.scrollIntoView?.({
          block: 'start',
          behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        })
      }
    })
  }
  const current = selected && list.includes(selected) ? selected : list[0]
  const combined = list.reduce((sum, row) => sum + report(row).amount, 0)
  return (
    <main className="fx-page fx-sessions">
      <div className="fx-heading">
        <h2>充電紀錄</h2>
        <button className="fx-link" onClick={plan}>
          編輯充電計畫 <ArrowRight size={16} />
        </button>
      </div>
      {state.run && <Live {...props} />}
      <div className="fx-records" ref={records}>
        <section className="fx-list">
          <div>
            <select
              value={filter}
              aria-label="依充電結果篩選"
              onChange={(e) => open(undefined, e.target.value)}
            >
              {filters.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <button
              disabled={!list.length}
              className="fx-secondary"
              onClick={() => download('電境充電紀錄.csv', toCsv(exportRows(list)))}
            >
              <Download size={17} />
              下載 CSV
            </button>
          </div>
          <p>
            共 {list.length} 筆 · 充電 {kw(combined)} 度
          </p>
          {!list.length && <p>目前沒有符合的充電紀錄。</p>}
          {list.map((row) => {
            const item = report(row)
            return (
              <button key={row.id} aria-pressed={row === current} onClick={() => show(row.id)}>
                <span>
                  <b>{serial(row.id)}</b>
                  <small>
                    {time(item.start)}–{item.end}
                  </small>
                </span>
                <span>
                  <b>{kw(item.amount)} 度</b>
                  <small>{outcome(item)}</small>
                </span>
                <ChevronRight size={17} />
              </button>
            )
          })}
        </section>
        {current && <Details key={current.id} session={current} />}
      </div>
    </main>
  )
}
