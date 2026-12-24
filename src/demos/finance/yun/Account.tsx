import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowUpFromLine,
  Banknote,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Eye,
  EyeOff,
  Landmark,
  Printer,
  ReceiptText,
  Search,
  ShoppingBag,
  TrainFront,
  X,
} from 'lucide-react'
import { Receipt } from './Panels'
import { balance, figure, money, months, type Entry, type Kind } from './ledger'
import { type Bank, type Link, type Session } from './bank'
const kinds: Record<Kind, typeof Coffee> = {
  餐飲: Coffee,
  購物: ShoppingBag,
  交通: TrainFront,
  薪資: Landmark,
  轉帳: ArrowUpRight,
  繳費: ReceiptText,
  利息: BookOpen,
  提款: Banknote,
}
const filters = ['全部', '入帳', '支出'] as const
export function Funds({
  bank,
  go,
  hidden,
  mask,
}: {
  bank: Bank
  go: Link
  hidden: boolean
  mask: () => void
}) {
  return (
    <section className="yn-account" aria-label="新臺幣帳戶">
      <div className="yn-caption-line">
        新臺幣活存　•• 64　可用餘額
        <button aria-label={hidden ? '顯示金額' : '隱藏金額'} onClick={mask}>
          {hidden ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <output aria-label="可用餘額">
        <span>NT$</span> {hidden ? '••••••' : figure(balance(bank.rows))}
      </output>
      <div className="yn-account-actions">
        <button className="yn-cta" onClick={() => go('transfer')}>
          <ArrowUpFromLine size={17} />
          轉帳
        </button>
        <button onClick={() => go('account')}>
          查看明細
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  )
}
export function Entries({
  rows,
  hidden,
  show,
  active,
}: {
  rows: Entry[]
  hidden: boolean
  show: (r: Entry) => void
  active?: string
}) {
  return (
    <ul>
      {rows.map((row) => {
        const Icon = row.kind === '轉帳' && row.amount > 0 ? ArrowDownLeft : kinds[row.kind]
        return (
          <li key={row.ref}>
            <button onClick={() => show(row)} aria-current={active === row.ref ? 'true' : undefined}>
              <time>{row.date.slice(5)}</time>
              <Icon size={20} />
              <span>
                {row.name}
                <small>
                  {row.kind}　{row.note.split('　')[0]}
                </small>
              </span>
              <b data-income={row.amount > 0}>
                {hidden ? '••••' : (row.amount > 0 ? '＋' : '－') + figure(Math.abs(row.amount))}
              </b>
              <ChevronRight size={15} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
function Curve({ bank, month, hidden }: Pick<Session, 'bank' | 'hidden'> & { month: number }) {
  const days = month === 4 ? bank.day : month === 3 ? 31 : 28
  const values = Array.from({ length: days }, (_, i) => {
    const date = '2027/0' + month + '/' + String(i + 1).padStart(2, '0')
    return balance(bank.rows.filter((r) => r.date <= date))
  })
  const min = Math.min(...values),
    max = Math.max(...values),
    step = 324 / (days - 1)
  const [cursor, move] = useState(days - 1)
  const y = (n: number) => 118 - ((n - min) / (max - min || 1)) * 99
  const points = values.map((value, i) => (i ? 'L' : 'M') + i * step + ' ' + y(value)).join(' ')
  return (
    <aside className="yn-curve">
      <h2>{month} 月每日餘額</h2>
      <div className="yn-row">
        <span>
          {month} 月 {cursor + 1} 日
        </span>
        <strong>{hidden ? '••••••' : money(values[cursor])}</strong>
      </div>
      {!hidden && (
        <>
          <svg viewBox="-8 0 340 140" aria-hidden="true">
            <defs>
              <linearGradient id="yn-shade" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#087367" stopOpacity=".22" />
                <stop offset="1" stopColor="#087367" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path fill="url(#yn-shade)" d={points + 'V140H0Z'} />
            <path fill="none" stroke="#00655d" strokeWidth="2.7" strokeLinejoin="round" d={points} />
            <path
              d={'M' + cursor * step + ' 140V' + y(values[cursor])}
              stroke="#00655d"
              strokeDasharray="3 3"
            />
            <circle
              cx={cursor * step}
              cy={y(values[cursor])}
              r="6"
              fill="#00655d"
              stroke="#fff"
              strokeWidth="2"
            />
          </svg>
          <input
            aria-label="每日餘額日期"
            type="range"
            min={1}
            max={days}
            value={cursor + 1}
            aria-valuetext={month + ' 月 ' + (cursor + 1) + ' 日 ' + money(values[cursor])}
            onChange={(e) => move(+e.target.value - 1)}
          />
          <small>
            1 日<span>{days} 日</span>
          </small>
        </>
      )}
    </aside>
  )
}
export function Account({ bank, go, hidden, selected }: Session & { selected?: Entry }) {
  const [month, setMonth] = useState(selected ? +selected.date.slice(5, 7) : 4)
  const [filter, setFilter] = useState<(typeof filters)[number]>('全部')
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const rows = bank.rows.filter((row) => Number(row.date.slice(5, 7)) === month)
  const visible = rows.filter(
    (row) =>
      (filter === '全部' || (filter === '入帳' ? row.amount > 0 : row.amount < 0)) &&
      [
        row.name,
        row.kind,
        row.note,
        row.date,
        String(Math.abs(row.amount)),
        figure(Math.abs(row.amount)),
        row.ref,
      ].some((word) => word.toLowerCase().includes(query.trim().toLowerCase())),
  )
  const monthly = (income: boolean) =>
    figure(
      rows.reduce(
        (sum, row) => sum + ((income ? row.amount > 0 : row.amount < 0) ? Math.abs(row.amount) : 0),
        0,
      ),
    )
  const close = () => {
    if (selected) go('account', {}, true)
  }
  const deposited = selected ? balance(bank.rows.slice(bank.rows.indexOf(selected))) : 0
  const auth = bank.attempts.find((r) => r.receipt === selected?.ref && !!r.receipt)
  const booking = bank.plans.find((r) => r.receipt === selected?.ref && !!r.receipt)
  return (
    <div className="yn-statement" data-selected={!!selected}>
      <section className="yn-ledger" aria-label="帳戶收支明細">
        <div className="yn-heading">
          <h1>帳戶明細</h1>
          <div>
            <button
              aria-label="上個月"
              disabled={month === months[months.length - 1]}
              onClick={() => {
                setMonth(month - 1)
                close()
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <span>2027 年 {month} 月</span>
            <button
              aria-label="下個月"
              disabled={month === months[0]}
              onClick={() => {
                setMonth(month + 1)
                close()
              }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="yn-summary">
          <span>
            本月入帳　<b>{hidden ? '••••' : '＋' + monthly(true)}</b>
          </span>
          <span>
            本月支出　<b>{hidden ? '••••' : '－' + monthly(false)}</b>
          </span>
        </div>
        <div className="yn-filters">
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f)
                close()
              }}
            >
              {f}
            </button>
          ))}
          <button
            aria-label={search ? '關閉搜尋' : '搜尋明細'}
            onClick={() => {
              setSearch(!search)
              setQuery('')
              close()
            }}
          >
            {search ? <X size={18} /> : <Search size={18} />}
          </button>
        </div>
        {search && (
          <input
            className="yn-search"
            aria-label="搜尋交易"
            placeholder="搜尋商家、類別、日期或金額"
            autoComplete="off"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              close()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setQuery('')
                setSearch(false)
              }
            }}
          />
        )}
        <Entries
          rows={visible}
          hidden={hidden}
          active={selected?.ref}
          show={(r) => go('account', { ref: r.ref })}
        />
        {!visible.length && (
          <div className="yn-empty">
            沒有符合條件的交易。
            <button
              onClick={() => {
                setQuery('')
                setFilter('全部')
              }}
            >
              清除篩選
            </button>
          </div>
        )}
      </section>
      {selected ? (
        <aside className="yn-receipt">
          <div className="yn-heading">
            <h2>交易憑證</h2>
            <button onClick={close}>
              完成
              <X size={17} />
            </button>
          </div>
          <small>{selected.kind}　已入帳　•• 64</small>
          <Receipt row={selected} hidden={hidden} />
          <div className="yn-row">
            <span>交易後餘額</span>
            <b>{hidden ? '••••' : money(deposited)}</b>
          </div>
          {auth && (
            <button className="yn-link" onClick={() => go('card', { auth: auth.id })}>
              查看授權紀錄
              <ChevronRight size={16} />
            </button>
          )}
          {booking && (
            <button className="yn-link" onClick={() => go('plans')}>
              查看預約管理
              <ChevronRight size={16} />
            </button>
          )}
          <button className="yn-cta" onClick={() => window.print()}>
            <Printer size={17} />
            列印憑證
          </button>
        </aside>
      ) : (
        <Curve key={month} bank={bank} month={month} hidden={hidden} />
      )}
    </div>
  )
}
