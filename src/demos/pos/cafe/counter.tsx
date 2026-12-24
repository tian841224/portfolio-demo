import { useState } from 'react'
import {
  Check,
  ChevronRight,
  Circle,
  Coffee,
  CookingPot,
  CornerUpLeft,
  BellRing,
  Clock3,
  Play,
  ArrowRight,
  CheckCheck,
  ClipboardList,
} from 'lucide-react'
import { line, ticket, totals, description, money, type Receipt, type Ticket } from '../../../features/pos'
import { Modal } from '../Common'
import type { Register } from '../useRegister'
import type { Bill, Counter } from '../counter'

const clock = (time: string) => time.match(/\d?\d:\d\d/)?.[0] ?? time

const reasons = ['顧客取消', '重複開單', '餐點售完', '輸入有誤']
export type Removed = { ticket: Ticket; time: string; operator: string; reason: string }
export function Clear({ r, remove }: { r: Register; remove: (loss: Removed) => void }) {
  const [reason, choose] = useState(reasons[0])
  const t = r.order!
  return (
    <Modal title={'取消 ' + t.number + ' 的點單'} close={() => r.show(null)}>
      <p className="pos-explain">
        共 {totals(t).count} 件 · {money(totals(t).total)}，尚未收款。取消原因會記在交易紀錄。
      </p>
      <div className="hb-cancel">
        {reasons.map((v) => (
          <button key={v} aria-pressed={reason === v} onClick={() => choose(v)}>
            {v}
          </button>
        ))}
      </div>
      <button
        className="pos-primary"
        disabled={!r.access.can('cancel')}
        onClick={() => {
          remove({ ticket: t, reason, operator: r.access.user, time: new Date().toTimeString().slice(0, 5) })
          r.leaveCurrent()
          r.show(null)
        }}
      >
        確認移除
      </button>
    </Modal>
  )
}

function Peak({ r }: { r: Register }) {
  const [confirm, ask] = useState(false)
  if (r.history.some((s) => s.ticket.number === 'A024')) return null
  const live = (i: number) => r.products.find((t) => t.photo === i && !r.hidden.includes(i))
  const available = [0, 1, 3, 4, 5].every((i) => !!live(i))
  const method = (['行動支付', '信用卡', '現金'] as const).find(
    (v) => r.methods[v] && (v === '現金' || r.devices[v === '信用卡' ? '刷卡機' : '行動支付']),
  )
  const seed = () => {
    if (!method || !available) return
    const batch = [
      ticket('A024', '外帶', [line(live(4)!, 1, 1), line(live(1)!, 2), line(live(3)!, 1)]),
      { ...ticket('A025', '內用', [line(live(0)!, 2, 1, true), line(live(5)!, 1)]), note: '甜點先上，餐具兩份' },
      ticket('A026', '外帶', [line(live(3)!, 2, 1), line(live(1)!, 1, 1, true)]),
    ]
    batch.forEach((ticket, i) =>
      r.record(
        { ticket, method, paid: totals(ticket).total, invoice: '電子發票' },
        new Date(Date.now() - [10, 5, 2][i] * 60000),
      ),
    )
    ask(false)
  }
  return (
    <>
      <button className="hb-plain" onClick={() => ask(true)}>
        <Play size={14} />
        模擬尖峰
      </button>
      {confirm && (
        <Modal close={() => ask(false)} title="模擬三筆尖峰訂單">
          <p className="pos-explain">
            {!available
              ? '請先到商品管理恢復拿鐵、冰美式、可頌、冰燕麥拿鐵和巴斯克乳酪。'
              : !method
                ? '請先到後台啟用付款方式與設備。'
                : '新增 A024 至 A026 三筆已收款的示範交易，會列入製作、扣料與本班結算。每次重設後可以體驗一次。'}
          </p>
          <button className="pos-primary" disabled={!available || !method} onClick={seed}>
            加入製作佇列
          </button>
        </Modal>
      )}
    </>
  )
}

const stations = ['全部', '咖啡吧', '烘焙台', '待取餐', '已取餐']
function Docket({ row, lane, c, notify }: { row: Bill; lane: string; c: Counter; notify: (message: string) => void }) {
  const { units, ready, called, collected, ticket: t } = row
  const progress = collected ? '已取餐' : called ? '待取餐' : ready ? '待叫號' : row.minutes + ' 分鐘'
  const late = !ready && row.minutes >= 8
  const station = lane === stations[1] || lane === stations[2]
  return (
    <article
      className="hb-docket"
      data-status={collected ? 'done' : called ? 'called' : ready ? 'ready' : late ? 'late' : 'working'}
    >
      <header>
        <h2>{t.number}</h2>
        <b>{t.service}</b>
        <span>
          {!ready && <Clock3 size={15} />}
          {progress}
        </span>
      </header>
      <div className="hb-stamp">
        <span>{clock(row.receipt.time)} 收單</span>
        <span key={row.complete}>
          {row.complete} / {units.length} 件完成
        </span>
        <div className="hb-gauge">
          <i style={{ width: (100 * row.complete) / units.length + '%' }} />
        </div>
      </div>
      {t.note && <p className="hb-memo">{t.note}</p>}
      <div className="hb-prep">
        {stations.slice(1, 3).map((name) => {
          const tasks = units.filter((u) => u.lane === name)
          if (!tasks.length) return null
          const elsewhere = station && name !== lane
          return (
            <section key={name} className={elsewhere ? 'hb-other' : ''}>
              <h3>
                {name === '咖啡吧' ? <Coffee size={16} /> : <CookingPot size={16} />}
                {name}
                <small>
                  {tasks.filter((u) => u.done).length} / {tasks.length}
                </small>
              </h3>
              {!elsewhere &&
                tasks.map((task) => (
                  <button
                    key={task.id}
                    aria-pressed={task.done}
                    disabled={collected}
                    onClick={() => {
                      c.toggle(row, task)
                      if (called) notify(t.number + ' 已撤回叫號，請重新製作。')
                    }}
                  >
                    <span>{String(task.index).padStart(2, '0')}</span>
                    <div>
                      <b>{task.title}</b>
                      <small>{task.detail}</small>
                    </div>
                    {task.done ? <Check size={22} /> : <Circle size={22} />}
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
              notify(t.number + ' 已回到待叫號。')
            }}
          >
            <CornerUpLeft size={17} />
            撤回取餐
          </button>
        ) : (
          <>
            <button
              disabled={!ready}
              onClick={() => {
                c.call(row)
                notify('請 ' + t.number + ' 至櫃檯取餐。')
              }}
            >
              <BellRing size={17} />
              {called ? '再次叫號' : '叫號 ' + t.number}
            </button>
            {called && (
              <button
                onClick={() => {
                  c.collect(row)
                  notify(t.number + ' 已取餐。')
                }}
              >
                <CheckCheck size={17} />
                確認取餐
              </button>
            )}
          </>
        )}
      </footer>
    </article>
  )
}

export function Bar({
  r,
  c,
  screen,
  lane,
  select,
}: {
  r: Register
  c: Counter
  screen: () => void
  lane: string
  select: (lane: string) => void
}) {
  const [notice, say] = useState('')
  const [query, search] = useState('')
  function queue(name: string) {
    if (name === '已取餐') return c.archive
    if (name === '待取餐') return c.called
    return c.active.filter((row) => name === '全部' || (!row.called && row.units.some((u) => u.lane === name)))
  }
  const shown = queue(lane).filter((row) => row.ticket.number.includes(query.trim().toUpperCase()))
  return (
    <main className="hb-work hb-bar">
      <div className="hb-work-title">
        <h1>製作台</h1>
        <input
          type="search"
          placeholder="找單號"
          aria-label="搜尋製作單號"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <Peak r={r} />
        <button className="hb-dark" onClick={screen}>
          取餐看板
          <ArrowRight size={17} />
        </button>
      </div>
      <div className="hb-lanes" aria-label="製作工作站">
        {stations.map((name) => (
          <button
            key={name}
            aria-pressed={lane === name}
            onClick={() => {
              select(name)
              search('')
              say('')
            }}
          >
            {name}
            <b>{queue(name).length}</b>
          </button>
        ))}
      </div>
      <div className="hb-note" role="status">
        {notice || '逐件點選完成。整張製作單備妥後即可叫號。'}
      </div>
      {shown.length ? (
        <div className="hb-roll">
          {shown.map((row) => (
            <Docket key={row.ticket.number} row={row} c={c} notify={say} lane={lane} />
          ))}
        </div>
      ) : (
        <div className="hb-empty">
          <ClipboardList size={38} />
          <h2>{query ? '查無此單' : '目前沒有' + (lane === '全部' ? '製作' : lane) + '訂單'}</h2>
          {query ? (
            <button onClick={() => search('')}>清除搜尋</button>
          ) : (
            <p>櫃檯完成收款後，訂單會自動送到對應的工作站。</p>
          )}
        </div>
      )}
    </main>
  )
}

export function Display({ c, back }: { c: Counter; back: () => void }) {
  return (
    <main className="hb-display">
      <header>
        <span>hibi</span>日隅咖啡
        <button onClick={back}>
          返回製作台
          <CornerUpLeft size={16} />
        </button>
      </header>
      <div aria-live="polite">
        <section>
          <h1>
            請取餐 <small>Ready</small>
          </h1>
          {c.called.length ? (
            <div>
              {c.called.map((row) => (
                <b key={row.ticket.number}>{row.ticket.number}</b>
              ))}
            </div>
          ) : (
            <p>請留意取餐號碼</p>
          )}
        </section>
        <section>
          <h2>
            製作中 <small>Preparing</small>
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

type LedgerProps = { r: Register; c: Counter; removed: Removed[]; settle: () => void }

export function Ledger({ r, c, removed, settle }: LedgerProps) {
  const [cancelled, show] = useState(false)
  const [query, search] = useState('')
  const [filter, select] = useState('全部')
  const [loss, choose] = useState<Removed>()
  const matches = (t: Ticket) =>
    [t.number, t.service, ...t.lines.map((l) => l.item.name)]
      .join(' ')
      .toUpperCase()
      .includes(query.trim().toUpperCase())
  const transactions = r.history
    .filter((s) => matches(s.ticket) && (filter === '全部' || filter === s.method))
    .sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0))
  const voided = removed.filter((s) => matches(s.ticket))
  const rows = cancelled ? voided : transactions
  const sum = transactions.reduce((n, s) => n + totals(s.ticket).total, 0)
  const status = (s: Receipt) => {
    const row = c.rows.find((b) => b.receipt === s)
    return !row ? '線上訂單' : row.collected ? '已取餐' : row.called ? '已叫號' : row.ready ? '待叫號' : '製作中'
  }
  return (
    <main className="hb-work hb-book">
      <div className="hb-work-title">
        <h1>交易紀錄</h1>
        <input
          type="search"
          aria-label="搜尋交易單號或品名"
          placeholder="找單號或品名"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {r.access.can('close') && (
          <button className="hb-dark" onClick={settle}>
            交班結算
            <ArrowRight size={17} />
          </button>
        )}
      </div>
      <div className="hb-lanes">
        <button aria-pressed={!cancelled} onClick={() => show(false)}>
          已收款<b>{r.history.length}</b>
        </button>
        <button aria-pressed={cancelled} onClick={() => show(true)}>
          已取消<b>{removed.length}</b>
        </button>
      </div>
      <div className="hb-ledger-head">
        {!cancelled ? (
          <>
            <select value={filter} aria-label="篩選付款方式" onChange={(e) => select(e.target.value)}>
              {['全部', '現金', '信用卡', '行動支付'].map((v) => (
                <option key={v} value={v}>
                  {v === '全部' ? '所有付款方式' : v}
                </option>
              ))}
            </select>
            <span>實收 {transactions.length} 筆</span>
            <b>NT{money(sum)}</b>
          </>
        ) : (
          <span>共 {voided.length} 筆未收款取消單</span>
        )}
      </div>
      {rows.length ? (
        rows.map((s) => (
          <button
            key={s.ticket.number}
            className="hb-entry"
            onClick={() => ('reason' in s ? choose(s) : r.show({ name: 'receipt', receipt: s }))}
          >
            <strong>
              {s.ticket.number}
              <small>
                {s.ticket.service} · {clock(s.time)}
              </small>
            </strong>
            <span>
              {s.ticket.lines.map((l) => l.item.name + ' × ' + l.qty).join('、')}
              <small>
                {'reason' in s ? s.operator : s.clerk} · {'reason' in s ? s.reason : s.method}
              </small>
            </span>
            <span>{'reason' in s ? '已取消' : status(s)}</span>
            <strong>{'reason' in s ? '—' : money(totals(s.ticket).total)}</strong>
            <ChevronRight size={18} />
          </button>
        ))
      ) : (
        <div className="hb-empty">
          <ClipboardList />
          <h2>沒有符合的紀錄</h2>
        </div>
      )}
      {loss && (
        <Modal title={'已取消 ' + loss.ticket.number} close={() => choose(undefined)}>
          <p className="pos-explain">
            {loss.operator} · {loss.time} · {loss.reason}
          </p>
          <div className="hb-loss">
            {loss.ticket.lines.map((line, i) => (
              <div key={i}>
                <b>
                  {line.item.name} × {line.qty}
                </b>
                <span>{description(line)}</span>
              </div>
            ))}
          </div>
          <button className="pos-primary" onClick={() => choose(undefined)}>
            完成
          </button>
        </Modal>
      )}
    </main>
  )
}
