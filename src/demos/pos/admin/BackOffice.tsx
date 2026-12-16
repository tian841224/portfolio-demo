import { useEffect, useState, useRef } from 'react'
import { useLocation } from 'react-router'
import { Overview } from './Overview.tsx'
import { ArrowDownToLine, ArrowUpFromLine, Check, ChartColumn, Download, LayoutDashboard, Package, Settings, ShieldCheck, Trash2, Store, ReceiptText, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { cost, money, totals, type Receipt } from '../../../features/pos.ts'
import { download, toCsv } from './csv.ts'
import { firstHour, permissions, seeds, type Kind, type Role, type Seed, type StockItem } from './data.ts'
import './admin.css'

type Tab = 'overview' | 'reports' | 'stock' | 'settings'
type Move = '進貨' | '出貨' | '報廢'
interface Movement { time: string, item: StockItem, kind: Move, qty: number, note: string }

const tabs: [Tab | 'detail', string, string, typeof Settings][] = [
  ['overview', '營運總覽', '總覽', LayoutDashboard],
  ['reports', '報表與匯出', '報表', ChartColumn],
  ['detail', '結帳明細', '明細', ReceiptText],
  ['stock', '進出貨', '進出貨', Package],
  ['settings', '店務設定', '設定', Settings],
]
const pad = (n: number) => String(n).padStart(2, '0')
const stamp = () => new Date().toLocaleString('zh-TW', { hour12: false })
const pct = (n: number) => (n * 100).toFixed(1) + '%'

function liveSales(receipts: Receipt[]) {
  const hours = Array<number>(11).fill(0)
  const items = new Map<string, [number, number]>()
  let total = 0, cash = 0, guests = 0
  for (const { ticket, method, time } of receipts) {
    const sum = totals(ticket).total
    const hour = Number(/(\d{1,2}):\d{2}/.exec(time)?.[1] ?? firstHour)
    hours[Math.min(10, Math.max(0, hour - firstHour))] += sum
    total += sum
    if (method === '現金') cash += sum
    guests += ticket.guests ?? totals(ticket).count
    for (const entry of ticket.lines) {
      const [qty, amount] = items.get(entry.item.name) ?? [0, 0]
      items.set(entry.item.name, [qty + entry.qty, amount + cost(entry)])
    }
  }
  return { hours, items, total, cash, guests }
}

type ReportType = 'summary' | 'detail' | 'items' | 'stock' | 'moves'
export interface Ctx {
  kind: Kind, report: (type: ReportType) => void, restock: (item: StockItem) => void
  seed: Seed, hours: number[], revenue: number, orders: number, guests: number, average: number, change: number
  cashShare: number, ranked: [string, [number, number]][], low: StockItem[]
  slot: (i: number) => string, days: (readonly [string, number, number])[], today: string, receipts: Receipt[]
  moves: Movement[], stockOf: (item: StockItem) => number
  setTab: (tab: Tab) => void, setMoves: (moves: Movement[]) => void, setMessage: (message: string) => void
}

function status(item: StockItem, stock: number) {
  return stock <= 0 ? '缺貨' : stock <= item.safety ? '偏低' : '充足'
}

export function useOffice() {
  const { search } = useLocation()
  return useState<boolean | null>(() => new URLSearchParams(search).get('view') === 'admin' ? true : null)
}

export function BackOffice({ kind, receipts, visible = true }: { kind: Kind, receipts: Receipt[], visible?: boolean }) {
  const main = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  const [reportType, setReportType] = useState<ReportType>('summary')
  const [selection, select] = useState<StockItem>()
  const [settings, save] = useState(() => defaults(seeds[kind]))
  function report(type: ReportType) {
    setReportType(type)
    setTab('reports')
    if (main.current) main.current.scrollTop = 0
  }
  function restock(item: StockItem) {
    select(item)
    setTab('stock')
  }
  const seed = seeds[kind]
  const live = liveSales(receipts)
  const [tab, setTab] = useState<Tab>('overview')
  const [moves, setMoves] = useState<Movement[]>([])
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2600)
    return () => window.clearTimeout(timer)
  }, [message])

  const stockOf = (item: StockItem) => item.stock + moves.filter(m => m.item === item)
    .reduce((sum, m) => sum + (m.kind === '進貨' ? m.qty : -m.qty), 0)
  const hours = seed.hours.map((value, i) => value + live.hours[i])
  const revenue = hours.reduce((a, b) => a + b, 0)
  const orders = seed.orders + receipts.length
  const guests = seed.guests + (kind === 'salon' ? receipts.length : live.guests)
  const average = Math.round(revenue / orders)
  const yesterday = seed.prior.hours.reduce((a, b) => a + b, 0)
  const change = (revenue - yesterday) / yesterday
  const cashShare = (seed.cash * (revenue - live.total) + live.cash) / revenue
  const items = new Map<string, [number, number]>(seed.top.map(([name, qty, amount]) => [name, [qty, amount]]))
  live.items.forEach(([qty, amount], name) => {
    const [q, a] = items.get(name) ?? [0, 0]
    items.set(name, [q + qty, a + amount])
  })
  const ranked = [...items].sort((a, b) => b[1][1] - a[1][1])
  const low = seed.stock.filter(item => status(item, stockOf(item)) !== '充足')
  const store = seed.store.split(' ').at(-1)
  const manager = seed.staff[0][0]

  const slot = (i: number) => pad(firstHour + i) + ':00–' + pad(firstHour + i + 1) + ':00'
  const history: [number, number][] = [...seed.history, [yesterday, seed.prior.orders], [revenue, orders]]
  const days = history.map(([value, count], i) => {
    const date = new Date()
    date.setDate(date.getDate() + i + 1 - history.length)
    const label = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('/')
    return [label, value, count] as const
  })
  const today = days.at(-1)![0]
  useEffect(() => {
    if (main.current) main.current.scrollTop = 0
  }, [tab])

  const ctx: Ctx = { kind, report, restock, seed, hours, revenue, orders, guests, average, change, cashShare, ranked, low, slot, days, today, receipts, moves, stockOf, setTab, setMoves, setMessage }
  const active = tab === 'reports' && reportType === 'detail' ? 'detail' : tab
  return <div className={'adm' + (compact ? ' is-compact' : '')} hidden={!visible}>
    <nav className="adm-nav" aria-label="後台功能">
      <div className="adm-logo">
        <div className="adm-mark">
          <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
            {kind === 'restaurant' ? [0,6,12].map(y => <path key={y} transform={'translate(0 ' + y + ')'} d="M7 19Q13 11 22 17T37 15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />)
              : kind === 'retail' ? <path d="M18 10H37L26 34H7Z M28 10L17 34" stroke="currentColor" strokeWidth="3" />
              : <path d="M22 6A16 16 0 1 0 38 25 14 14 0 0 1 22 6Z M30 5Q30 14 39 15 30 16 30 25 29 16 20 15 29 14 30 5Z" fill="currentColor" />}
          </svg>
        </div>
        <strong>{seed.store.split(' ')[0]} <small>{seed.store.split(' ')[1]}</small></strong>
      </div>
      <div className="adm-location"><Store size={16} /> <span>{store}</span><i title="營業中" /></div>
      <div className="adm-links">
        {tabs.map(([id, label, short, Icon]) => <div key={id}>
          {id === 'overview' && <p>營運分析</p>}
          {id === 'stock' && <p>門市管理</p>}
          <button title={label} aria-label={label} aria-current={active === id ? 'page' : undefined}
            onClick={() => {
              if (id === 'reports' || id === 'detail') return report(id === 'detail' ? 'detail' : 'summary')
              select(undefined)
              setTab(id)
            }}>
            <Icon size={18} /><span>{label}</span><small>{short}</small>{id === 'stock' && !!low.length && <b aria-label={low.length + ' 項需補貨'}>{low.length}</b>}
          </button>
        </div>)}
      </div>
      <button className="adm-collapse" onClick={() => setCompact(!compact)} aria-label={compact ? '展開選單' : '收合選單'}>
        {compact ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}<span>收合選單</span>
      </button>
      <button className="adm-account" aria-label="管理人員權限" onClick={() => setTab('settings')}>
        <b>{manager.slice(0,1)}</b><span>{manager}<small>{settings.roles[manager]}</small></span><ChevronRight size={16}/>
      </button>
    </nav>
    <main className="adm-main" ref={main}>
      <div className="bo-phone-store"><Store size={14}/>{seed.store}</div>
      {tab === 'overview' && <Overview c={ctx} />}
      {tab === 'reports' && <Reports c={ctx} type={reportType} setType={setReportType} />}
      {tab === 'stock' && <Stock c={ctx} initial={selection} />}
      {tab === 'settings' && <Preferences c={ctx} settings={settings} save={save} />}
    </main>
    {message && <p role="status" className="pos-toast"><Check size={16} />{message}</p>}
  </div>
}

function Reports({ c, type, setType }: { c: Ctx, type: ReportType, setType: (type: ReportType) => void }) {
  const { seed, hours, revenue, ranked, days, slot, receipts, moves, stockOf, setMessage } = c
  const [range, setRange] = useState('today')
  const types: Record<string, { label: string, file: string, rows: (string | number)[][], empty?: string }> = {
    summary: {
      label: '銷售彙總', file: range === 'today' ? '銷售彙總-今日.csv' : '銷售彙總-近7日.csv',
      rows: range === 'today'
        ? [['時段', '營業額', '占比'], ...hours.map((v, i) => [slot(i), v, pct(v / revenue)]), ['合計', revenue, '100.0%']]
        : [['日期', '營業額', '筆數', '客單價'],
          ...days.slice(-7).map(([date, v, count], i) => [date + (i === 6 ? '（今日）' : ''), v, count, Math.round(v / count)])],
    },
    detail: {
      label: '結帳明細', file: '結帳明細-本次試用.csv',
      rows: [['單號', '類別', '付款方式', '金額', '結帳時間'],
        ...receipts.map(r => [r.ticket.number, r.ticket.service, r.method, totals(r.ticket).total, r.time])],
      empty: receipts.length ? undefined : '還沒有結帳紀錄。回到收銀畫面完成一筆結帳，這裡就會出現。',
    },
    items: {
      label: '品項銷售', file: '品項銷售.csv',
      rows: [['品項', '數量', '金額'], ...ranked.map(([name, [qty, amount]]) => [name, qty, amount])],
    },
    stock: {
      label: '庫存現況', file: '庫存現況.csv',
      rows: [['編號', '品名', '規格', '單位', '現貨', '安全量', '狀態', '供應商', '單位成本'],
        ...seed.stock.map(i => [i.id, i.name, i.spec, i.unit, stockOf(i), i.safety, status(i, stockOf(i)), i.supplier, i.cost])],
    },
    moves: {
      label: '進出貨紀錄', file: '進出貨紀錄.csv',
      rows: [['時間', '品名', '規格', '類型', '數量', '備註'],
        ...moves.map(m => [m.time, m.item.name, m.item.spec, m.kind, m.qty, m.note])],
      empty: moves.length ? undefined : '還沒有進出貨紀錄。到「進出貨」登錄一筆後再匯出。',
    },
  }
  const current = types[type]
  const body = current.rows.slice(1)
  return <>
    <header className="adm-head"><h1>{type === 'detail' ? '結帳明細' : '報表與匯出'}</h1>
      <p>{type === 'detail' ? '僅列出本次試用在收銀畫面完成的交易。' : '選擇報表內容，預覽後下載 CSV，可直接用 Excel 開啟。'}</p></header>
    <section className="adm-card adm-export" aria-label="匯出設定">
      <label>報表內容
        <select value={type} onChange={e => setType(e.target.value as ReportType)}>
          {Object.entries(types).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {type === 'summary' && <label>期間
        <select value={range} onChange={e => setRange(e.target.value)}>
          <option value="today">今日（依時段）</option><option value="week">近 7 日</option>
        </select>
      </label>}
      <button className="pos-primary" disabled={!!current.empty} onClick={() => {
        download(current.file, toCsv(current.rows))
        setMessage('已下載 ' + current.file + '（' + body.length + ' 列）')
      }}><Download size={18} />下載 CSV</button>
    </section>
    <section className="adm-card" aria-label="報表預覽">
      <h2>預覽　<small>{current.file}</small></h2>
      {current.empty ? <p className="adm-empty">{current.empty}</p> : <div className="adm-table"><table>
        <thead><tr>{current.rows[0].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{body.slice(0, 12).map((row, i) => <tr key={i}>
          {row.map((v, j) => <td key={j}>{typeof v === 'number' && String(current.rows[0][j]).match(/額|金額|成本|客單價/) ? money(v) : v}</td>)}
        </tr>)}</tbody>
      </table></div>}
      {body.length > 12 && <p className="adm-note">預覽前 12 列，下載檔案包含全部 {body.length} 列。</p>}
    </section>
  </>
}

function Stock({ c, initial }: { c: Ctx, initial?: StockItem }) {
  const { seed, low, moves, stockOf, setMoves, setMessage } = c
  const [id, setId] = useState(initial?.id ?? seed.stock[0].id)
  const [move, setMove] = useState<Move>('進貨')
  const [qty, setQty] = useState(initial ? String(initial.safety * 2 - stockOf(initial)) : '')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const item = seed.stock.find(entry => entry.id === id)!
  const have = stockOf(item)
  const form = useRef<HTMLFormElement>(null)
  function pick(next: StockItem, type: Move, amount = '') {
    setId(next.id)
    setMove(type)
    setQty(amount)
    setError('')
    setNote('')
    form.current?.scrollIntoView?.({ block: 'nearest' })
  }
  function submit(event: React.FormEvent) {
    event.preventDefault()
    const amount = Number(qty)
    if (!/^[0-9]{1,4}$/.test(qty) || amount < 1) return setError('請輸入 1 以上的整數數量')
    if (move !== '進貨' && amount > have) return setError(move + '數量不能超過現有庫存 ' + have + item.unit)
    setMoves([{ time: stamp(), item, kind: move, qty: amount, note: note.trim() || (move === '進貨' ? item.supplier : '') }, ...moves])
    setMessage('已登錄' + move + '：' + item.name + ' ' + (move === '進貨' ? '+' : '−') + amount + item.unit)
    setQty(''); setNote(''); setError('')
  }
  return <>
    <header className="adm-head"><h1>進出貨</h1><p>{low.length ? low.length + ' 項低於安全量，建議補貨。' : '所有品項庫存充足。'}</p></header>
    <div className="adm-stock">
      <section className="adm-card" aria-label="庫存清單">
        <div className="adm-table"><table>
          <thead><tr><th>品名</th><th>現貨</th><th>安全量</th><th>狀態</th><th>操作</th></tr></thead>
          <tbody>{seed.stock.map(entry => {
            const left = stockOf(entry), state = status(entry, left)
            return <tr key={entry.id} aria-selected={entry.id === id}>
              <td>{entry.name}<small>{entry.spec} · {entry.supplier}</small></td>
              <td><b>{left}</b> {entry.unit}</td><td>{entry.safety}</td>
              <td><span className={'adm-chip ' + (state === '充足' ? 'ok' : state === '偏低' ? 'warn' : 'bad')}>{state}</span></td>
              <td>{state !== '充足'
                ? <button className="adm-link" aria-label={'補貨 ' + entry.name} onClick={() => pick(entry, '進貨', String(entry.safety * 2 - left))}>補貨</button>
                : <button className="adm-link" aria-label={'登錄 ' + entry.name} onClick={() => pick(entry, '出貨')}>登錄</button>}</td>
            </tr>
          })}</tbody>
        </table></div>
      </section>
      <form className="adm-card adm-form" ref={form} onSubmit={submit} aria-label="登錄進出貨">
        <h2>登錄異動</h2>
        <label>品項<select value={id} onChange={e => pick(seed.stock.find(s => s.id === e.target.value)!, move)}>
          {seed.stock.map(s => <option key={s.id} value={s.id}>{s.name} {s.spec}</option>)}</select></label>
        <div className="adm-seg" role="group" aria-label="異動類型">
          {([['進貨', ArrowDownToLine], ['出貨', ArrowUpFromLine], ['報廢', Trash2]] as const).map(([name, Icon]) =>
            <button type="button" key={name} aria-pressed={move === name} onClick={() => { setMove(name); setError('') }}><Icon size={16} />{name}</button>)}
        </div>
        <label>數量（{item.unit}）<input className="pos-input" inputMode="numeric" value={qty} onChange={e => { setQty(e.target.value); setError('') }}
          aria-invalid={!!error} placeholder={'現有 ' + have + item.unit} /></label>
        <label>備註<input className="pos-input" value={note} onChange={e => setNote(e.target.value)}
          placeholder={move === '進貨' ? '供應商：' + item.supplier : move === '出貨' ? '例如：調撥分店' : '例如：過期、破損'} /></label>
        {error && <p role="alert" className="adm-error">{error}</p>}
        <button className="pos-primary" type="submit">登錄{move}</button>
      </form>
    </div>
    <section className="adm-card" aria-labelledby="ledger">
      <h2 id="ledger">異動紀錄</h2>
      {moves.length ? <ul className="adm-ledger">{moves.map((m, i) => <li key={i}>
        <time>{m.time}</time><span>{m.item.name} {m.item.spec}</span>
        <b className={m.kind === '進貨' ? 'up' : 'down'}>{m.kind} {m.kind === '進貨' ? '+' : '−'}{m.qty}{m.item.unit}</b><em>{m.note}</em>
      </li>)}</ul> : <p className="adm-empty">尚無異動。登錄後會即時更新上方庫存與總覽的提醒。</p>}
    </section>
  </>
}

function defaults(seed: Seed) {
  return {
    tax: 'inclusive', service: seed.serviceCharge, pay: { 現金: true, 信用卡: true, 行動支付: false },
    roles: Object.fromEntries(seed.staff) as Record<string, Role>, open: '10:30', close: '22:00',
  }
}
type PreferencesData = ReturnType<typeof defaults>

function Preferences({ c, settings, save }: { c: Ctx, settings: PreferencesData, save: (settings: PreferencesData) => void }) {
  const { seed, setMessage } = c
  const [tax, setTax] = useState(settings.tax)
  const [service, setService] = useState(settings.service)
  const [pay, setPay] = useState(settings.pay)
  const [roles, setRoles] = useState(settings.roles)
  const [open, setOpen] = useState(settings.open)
  const [close, setClose] = useState(settings.close)
  return <>
    <header className="adm-head"><h1>店務設定</h1><p>展示版：設定只在目前頁面有效，不會寫入任何系統。</p></header>
    <form className="adm-prefs" onSubmit={e => { e.preventDefault(); save({ tax, service, pay, roles, open, close }); setMessage('設定已儲存（展示版）') }}>
      <section className="adm-card"><h2>稅別與費用</h2>
        <label>營業稅<select value={tax} onChange={e => setTax(e.target.value)}>
          <option value="inclusive">內含 5%</option><option value="exclusive">外加 5%</option><option value="free">免稅</option></select></label>
        {seed.serviceCharge && <label className="adm-check"><input type="checkbox" checked={service} onChange={e => setService(e.target.checked)} />服務費 10%</label>}
        <h2>收款方式</h2>
        {Object.entries(pay).map(([name, on]) => <label key={name} className="adm-check">
          <input type="checkbox" checked={on} onChange={e => setPay({ ...pay, [name]: e.target.checked })} />{name}</label>)}
        <h2>營業時間</h2>
        <div className="adm-times"><label>開店<input className="pos-input" type="time" value={open} onChange={e => setOpen(e.target.value)} /></label>
          <label>打烊<input className="pos-input" type="time" value={close} onChange={e => setClose(e.target.value)} /></label></div>
      </section>
      <section className="adm-card"><h2><ShieldCheck size={18} />人員與權限</h2>
        <ul className="adm-staff">{seed.staff.map(([name]) => <li key={name}>
          <label>{name}<select value={roles[name]} onChange={e => setRoles({ ...roles, [name]: e.target.value as Role })}>
            {(Object.keys(permissions) as Role[]).map(role => <option key={role}>{role}</option>)}</select></label>
          <span>{permissions[roles[name]].map(p => <em key={p}>{p}</em>)}</span>
        </li>)}</ul>
        <button className="pos-primary" type="submit">儲存設定</button>
      </section>
    </form>
  </>
}
