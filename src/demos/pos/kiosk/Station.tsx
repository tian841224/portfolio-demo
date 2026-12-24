import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  ClipboardList,
  CornerUpLeft,
  Monitor,
  Play,
} from 'lucide-react'
import { line, ticket, totals } from '../../../features/pos'
import { Modal } from '../Common'
import type { Register } from '../useRegister'
import type { Bill, Counter } from '../counter'
import { RefundAction, RefundList, type Credits } from './Refund'
import { lanes, type Stock } from './orders'

function Rush({ r, stock }: { r: Register; stock: Stock }) {
  const [yes, ask] = useState(false)
  if (r.history.some((s) => s.ticket.number === 'K034')) return null
  const p = r.products
  const list = [
    ticket('K034', '外帶', [line(p[12], 1, 4, true), line(p[6], 1, 0, true)]),
    { ...ticket('K035', '內用', [line(p[3], 1, 7), line(p[11], 1, 1)]), note: '漢堡請分開包裝' },
    ticket('K036', '外帶', [line(p[13], 2), line(p[7])]),
  ]
  const issue = stock.check(ticket('R', '外帶', [...r.order!.lines, ...list.flatMap((t) => t.lines)]))
  const method =
    r.methods.信用卡 && r.devices.刷卡機
      ? '信用卡'
      : r.methods.行動支付 && r.devices.行動支付
        ? '行動支付'
        : r.methods.現金
          ? '現金'
          : null
  function run() {
    if (!method || issue) return
    list.forEach((t, i) =>
      r.record(
        { ticket: t, paid: totals(t).total, method, invoice: '電子發票' },
        new Date(Date.now() - (8 - i * 3) * 60000),
      ),
    )
    ask(false)
  }
  return (
    <>
      <button onClick={() => ask(true)}>
        <Play size={16} />
        模擬午餐尖峰
      </button>
      {yes && (
        <Modal title="加入三筆午餐訂單" close={() => ask(false)}>
          <p className="pos-explain">
            {issue
              ? issue + '，請先調整供應狀態或補貨。'
              : !method
                ? '請先啟用付款設備與收款方式。'
                : '新增 K034 到 K036 三筆已付款的示範訂單，同步更新庫存和交班金額。每次重設後可使用一次。'}
          </p>
          <button className="pos-primary" disabled={!!issue || !method} onClick={run}>
            加入出餐站
          </button>
        </Modal>
      )}
    </>
  )
}

export const stationModes = ['queue', 'all', 'archive', 'refund'] as const
export type StationMode = (typeof stationModes)[number]
const modeNames = ['待出餐', '各站進度', '已取餐', '退單']
const status = (row: Bill) =>
  row.collected ? '已取餐' : row.called ? '請取餐' : row.ready ? '待叫號' : row.minutes + ' 分鐘'

function Packing({
  row,
  c,
  credit,
  notify,
}: {
  row: Bill
  c: Counter
  credit: Credits
  notify: (message: string) => void
}) {
  const { ticket: t, units, collected, ready, called } = row
  return (
    <article className="bd-packing">
      <header>
        <h2>{t.number}</h2>
        <span>{t.service}</span>
        <b key={row.complete} aria-live="polite">
          {row.complete} / {units.length} 份完成
        </b>
      </header>
      {t.note && <p>{t.note}</p>}
      <div className="bd-lanes">
        {lanes.map((lane) => {
          const jobs = units.filter((u) => u.lane === lane)
          if (!jobs.length) return null
          return (
            <section key={lane}>
              <h3>
                {lane}
                <b>
                  {jobs.filter((u) => u.done).length} / {jobs.length}
                </b>
              </h3>
              {jobs.map((task) => (
                <button
                  key={task.id}
                  disabled={collected}
                  aria-pressed={task.done}
                  onClick={() => {
                    c.toggle(row, task)
                    notify(called ? '已撤回 ' + t.number + ' 的叫號。' : '')
                  }}
                >
                  <span>{task.index}</span>
                  <div>
                    <b>{task.title}</b>
                    <small>{task.detail}</small>
                  </div>
                  {task.done ? <Check size={24} /> : <Circle size={24} />}
                </button>
              ))}
            </section>
          )
        })}
      </div>
      <footer>
        {collected ? (
          <button
            onClick={() => {
              c.recall(row)
              notify(t.number + ' 已回到待出餐。')
            }}
          >
            <CornerUpLeft />
            撤回取餐
          </button>
        ) : (
          <>
            <button
              className="bd-next"
              disabled={!ready}
              onClick={() => {
                c.call(row)
                notify('請 ' + t.number + ' 至櫃檯取餐。')
              }}
            >
              <BellRing />
              {called ? '再次叫號' : '叫號 ' + t.number}
            </button>
            {called && (
              <button
                className="bd-collect"
                onClick={() => {
                  c.collect(row)
                  notify(t.number + ' 已取餐。')
                }}
              >
                <CheckCheck />
                確認取餐
              </button>
            )}
            {!ready && <small>還有 {units.length - row.complete} 份餐點未備妥。</small>}
          </>
        )}
      </footer>
      <RefundAction key={t.number} row={row} credit={credit} notify={notify} />
    </article>
  )
}

function Summary({ c, focus }: { c: Counter; focus: (id: string) => void }) {
  return (
    <div className="bd-duties">
      {lanes.map((lane) => {
        const jobs = c.active.flatMap((row) =>
          row.units.filter((u) => u.lane === lane && !u.done).map((task) => ({ row, task })),
        )
        const categories = [...new Set(jobs.map((j) => j.task.title))]
        return (
          <section key={lane}>
            <h2>
              {lane}
              <span>待做 {jobs.length} 份</span>
            </h2>
            {!jobs.length && <p>目前已全部備妥。</p>}
            {categories.map((title) => (
              <div key={title}>
                <h3>
                  {title} <span>× {jobs.filter((j) => j.task.title === title).length}</span>
                </h3>
                {jobs
                  .filter((j) => j.task.title === title)
                  .map(({ task, row }) => (
                    <div key={task.id}>
                      <button onClick={() => c.toggle(row, task)}>
                        <Circle size={21} />
                        <span>{task.detail}</span>
                      </button>
                      <button onClick={() => focus(row.ticket.number)}>
                        {row.ticket.number}
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  ))}
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}

type Props = {
  r: Register
  c: Counter
  credit: Credits
  mode: StationMode
  selected: string | null
  stock: Stock
  pick: (mode: StationMode, id?: string) => void
  board: () => void
}
export function Station({ r, c, credit, mode, selected, stock, pick, board }: Props) {
  const rows = mode === 'archive' ? c.archive : c.active
  const active = rows.find((row) => row.ticket.number === selected) ?? rows[0]
  const [message, notify] = useState('')
  return (
    <main className="bd-scroll bd-station">
      <div className="bd-wrap">
        <div className="bd-tools">
          <h1>出餐站</h1>
          {!credit.archived.some((a) => a.refund.id === 'K034') && <Rush r={r} stock={stock} />}
          <button className="bd-dark" onClick={board}>
            <Monitor size={18} />
            取餐看板
          </button>
        </div>
        <div className="bd-filters">
          {stationModes.map((v, i) =>
            v === 'refund' && !credit.allowed ? null : (
              <button
                key={v}
                aria-pressed={v === mode}
                onClick={() => {
                  pick(v)
                  notify('')
                }}
              >
                {modeNames[i]}
                {v !== 'all' && (
                  <span>
                    {v === 'archive' ? c.archive.length : v === 'refund' ? credit.archived.length : c.active.length}
                  </span>
                )}
              </button>
            ),
          )}
        </div>
        <div className="bd-notice" role="status">
          {message ||
            (mode === 'refund'
              ? '退回的款項已從本班實收扣除。'
              : mode === 'all'
                ? '依品名彙整未完成的工作，點單號可以查看整張訂單。'
                : '按下餐點標記完成，再按一次即可撤回。')}
        </div>
        {mode === 'refund' ? (
          <RefundList credit={credit} />
        ) : mode === 'all' ? (
          <Summary c={c} focus={(id) => pick('queue', id)} />
        ) : !active ? (
          <div className="bd-blank">
            <ClipboardList size={38} />
            <h2>{mode === 'archive' ? '還沒有已取餐訂單' : '目前沒有待出餐的訂單'}</h2>
            <p>顧客完成付款，製作單會送到這裡。</p>
          </div>
        ) : (
          <div className="bd-workspace">
            <nav aria-label="出餐順序">
              {rows.map((row) => (
                <button
                  key={row.ticket.number}
                  aria-pressed={row === active}
                  onClick={() => {
                    pick(mode, row.ticket.number)
                    notify('')
                  }}
                >
                  <b>{row.ticket.number}</b>
                  <span>{row.ticket.service}</span>
                  <small>{status(row)}</small>
                  <span>
                    {row.complete} / {row.units.length}
                  </span>
                  <i>
                    <i style={{ width: (100 * row.complete) / row.units.length + '%' }} />
                  </i>
                </button>
              ))}
            </nav>
            <Packing credit={credit} row={active} c={c} notify={notify} />
          </div>
        )}
      </div>
    </main>
  )
}

export function Board({ c, back, station }: { c: Counter; back: () => void; station: () => void }) {
  return (
    <main className="bd-scroll bd-board">
      <header>
        <button onClick={back}>
          <ArrowLeft size={18} />
          點餐首頁
        </button>
        <strong>BUN DAY</strong>
        {c.allowed ? (
          <button onClick={station}>
            出餐站
            <ArrowRight size={18} />
          </button>
        ) : (
          <span />
        )}
      </header>
      <div aria-live="polite">
        <section>
          <h1>
            請取餐 <small>READY</small>
          </h1>
          {c.called.length ? (
            <div>
              {c.called.map((row) => (
                <b key={row.ticket.number}>{row.ticket.number}</b>
              ))}
            </div>
          ) : (
            <p>請留意您的取餐號碼</p>
          )}
        </section>
        <section>
          <h2>
            製作中 <small>PREPARING</small>
          </h2>
          {c.waiting.length ? (
            <div>
              {c.waiting.map((row) => (
                <b key={row.ticket.number}>{row.ticket.number}</b>
              ))}
            </div>
          ) : (
            <p>目前沒有等待中的餐點</p>
          )}
        </section>
      </div>
    </main>
  )
}
