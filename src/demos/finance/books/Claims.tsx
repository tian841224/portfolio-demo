import { useState } from 'react'
import { ChevronRight, Download, Plus, Printer } from 'lucide-react'
import {
  balance,
  bill,
  client,
  clients,
  creditReasons,
  currency,
  date,
  gross,
  money,
  receipt,
  services,
  short,
  terms,
  type Bill,
} from './accounts'
import {
  Back,
  clientName,
  exportCsv,
  PrintHeader,
  Status,
  Summary,
  Withdraw,
  type Props,
} from './shared'

function NewClaim({ tab, confirm, go }: Props) {
  const [party, choose] = useState(client(tab)?.id ?? clients[0].id)
  const [service, select] = useState(services[0])
  const [value, edit] = useState('')
  const [days, set] = useState(30)
  const n = Number(value)
  const ok = Number.isSafeInteger(n) && n > 0 && n <= 10000000
  return (
    <section className="kb-form">
      <Back label="請款明細" onClick={() => go('claims')} />
      <h1>新增請款</h1>
      <p>本頁使用虛構資料，不會開立正式發票。</p>
      <label>
        請款客戶
        <select value={party} onChange={(e) => choose(e.target.value)}>
          {clients.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}　·　{c.project}
            </option>
          ))}
        </select>
      </label>
      <label>
        設計項目
        <select value={service} onChange={(e) => select(e.target.value)}>
          {services.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        未稅金額
        <input
          value={value}
          inputMode="numeric"
          maxLength={9}
          onChange={(e) => {
            if (/^\d*$/.test(e.target.value)) edit(e.target.value)
          }}
          placeholder="輸入新臺幣整數"
        />
      </label>
      {value && !ok && (
        <p role="alert" className="kb-alert">
          金額應在 1 至 10,000,000 元之間。
        </p>
      )}
      <label>
        付款期限
        <select value={days} onChange={(e) => set(+e.target.value)}>
          {terms.map((d) => (
            <option key={d} value={d}>
              {d} 天　·　{date(d)} 到期
            </option>
          ))}
        </select>
      </label>
      <Summary
        lines={[
          ['未稅', n],
          ['稅額 5%', gross(n) - n],
          ['含稅合計', gross(n)],
        ]}
      />
      <button
        className="kb-solid"
        disabled={!ok}
        onClick={() =>
          confirm(
            '建立請款單',
            <>
              <p>
                {clientName(party)}　{service}
              </p>
              <Summary
                lines={[
                  ['到期日', date(days)],
                  ['含稅請款', gross(n)],
                ]}
              />
            </>,
            { op: 'issue', party, service, days, base: n },
          )
        }
      >
        核對請款
      </button>
    </section>
  )
}

function Document({ s, b, go, confirm, tab }: Props & { b: Bill }) {
  const [value, enter] = useState(''),
    [reason, set] = useState(''),
    [expand, fold] = useState(false)
  const { due, collected, credit, full } = balance(s, b)
  const deposits = s.posts.filter((p) => p.lines.some((l) => l.bill === b.id))
  const corrections = s.credits.filter((c) => c.bill === b.id)
  const account = client(b.party)
  const amount = Number(value)
  const ok = amount > 0 && amount <= due && Number.isSafeInteger(amount)
  return (
    <>
      <Back label="所有請款" onClick={() => go('claims', '', tab)} />
      <div className="kb-document">
        <section className="kb-paper">
          <PrintHeader title="設計服務請款單" />
          <div className="kb-headline">
            <b>{b.id}</b>
            <Status s={s} b={b} />
          </div>
          <h1>{account.name}</h1>
          <p>{account.contact}　收</p>
          <Summary
            lines={[
              ['請款日', date(b.issued)],
              ['到期日', date(b.due)],
              ['案名', account.project],
            ]}
          />
          <Summary
            lines={[
              [b.service, b.base],
              ['營業稅 5%', full - b.base],
              ['含稅合計', full],
              ['已收款', collected],
              ['折讓', credit],
              ['尚未收款', due],
            ]}
          />
          <p>嶼間室內設計　／　示範請款單，非正式發票。</p>
        </section>
        <aside>
          <div className="kb-actions">
            <button className="kb-link" onClick={() => window.print()}>
              <Printer size={16} />
              列印請款
            </button>
            {due > 0 && (
              <button className="kb-solid" onClick={() => fold(!expand)}>
                {expand ? '取消折讓' : '登記折讓'}
              </button>
            )}
          </div>
          {expand && (
            <div className="kb-void">
              <label>
                含稅折讓額
                <input
                  inputMode="numeric"
                  maxLength={9}
                  value={value}
                  onChange={(e) => {
                    if (/^\d*$/.test(e.target.value)) enter(e.target.value)
                  }}
                />
              </label>
              <label>
                折讓原因
                <select value={reason} onChange={(e) => set(e.target.value)}>
                  <option value="">選擇原因</option>
                  {creditReasons.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              {value && !ok && (
                <p role="alert" className="kb-alert">
                  請輸入 1 到 {money(due)} 元的整數。
                </p>
              )}
              <button
                className="kb-solid"
                disabled={!ok || !reason}
                onClick={() =>
                  confirm(
                    '登記折讓',
                    <>
                      <p>
                        {b.id}　{account.name}　{reason}
                      </p>
                      <Summary
                        lines={[
                          ['含稅折讓', amount],
                          ['折讓後未收', due - amount],
                        ]}
                      />
                    </>,
                    { op: 'credit', bill: b.id, amount, reason },
                  )
                }
              >
                核對折讓
              </button>
            </div>
          )}
          <h2>收款與更正</h2>
          {!deposits.length && !corrections.length && <p>目前沒有配對或折讓紀錄。</p>}
          {deposits.map((p) => (
            <button key={p.id} className="kb-row-link" onClick={() => go('bank', p.receipt, 'all')}>
              <span>
                {p.id}　{p.void ? '已撤回' : '沖抵'}
                <small>
                  {p.receipt}　{short(receipt(p.receipt).day)}
                </small>
              </span>
              <b>{currency(p.lines.find((l) => l.bill === b.id)!.amount)}</b>
              <ChevronRight size={16} />
            </button>
          ))}
          {corrections.map((c) => (
            <div className="kb-credit" key={c.id}>
              <p>
                {c.id}　{c.reason} · {currency(c.amount)}
              </p>
              {c.void ? (
                <small>已撤回 · {c.void.reason}</small>
              ) : (
                <Withdraw id={c.id} kind="折讓" amount={c.amount} confirm={confirm} />
              )}
            </div>
          ))}
          {due > 0 && b.due < 0 && (
            <button className="kb-link" onClick={() => go('follow', b.party)}>
              前往逾期追蹤 <ChevronRight size={15} />
            </button>
          )}
        </aside>
      </div>
    </>
  )
}
export function Claims(props: Props) {
  const { s, refId, tab, go } = props
  const [query, set] = useState('')
  const mode = tab === 'paid' || tab === 'open' ? tab : 'all'
  const rows = [...s.bills]
    .reverse()
    .filter((b) =>
      [b.id, clientName(b.party), b.service]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .filter(
      (b) => mode === 'all' || (mode === 'open' ? balance(s, b).due > 0 : balance(s, b).due === 0),
    )
  const selected = bill(s, refId)
  if (selected) return <Document {...props} b={selected} />
  if (refId === 'new') return <NewClaim {...props} />
  return (
    <section>
      <header className="kb-heading">
        <div>
          <h1>請款明細</h1>
          <p>未收總額　{currency(s.bills.reduce((n, b) => n + balance(s, b).due, 0))}</p>
        </div>
        <div className="kb-actions">
          <button className="kb-link" onClick={() => exportCsv(s)}>
            <Download size={16} />
            全部 CSV
          </button>
          <button className="kb-solid" onClick={() => go('claims', 'new')}>
            <Plus size={16} />
            新增請款
          </button>
        </div>
      </header>
      <div className="kb-tools">
        <div className="kb-tabs">
          {[
            ['all', '全部'],
            ['open', '未收'],
            ['paid', '已結清'],
          ].map(([key, text]) => (
            <button key={key} onClick={() => go('claims', '', key)} aria-pressed={mode === key}>
              {text}
            </button>
          ))}
        </div>
        <input
          value={query}
          aria-label="搜尋請款"
          placeholder="客戶、單號、項目"
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <div className="kb-bills">
        {rows.map((b) => (
          <button key={b.id} onClick={() => go('claims', b.id, mode)}>
            <span>
              {b.id}
              <small>{short(b.issued)}</small>
            </span>
            <span>
              <b>{clientName(b.party)}</b>
              <small>{b.service}</small>
            </span>
            <span>
              <Status s={s} b={b} />
            </span>
            <span>
              <small>含稅請款</small>
              {money(gross(b.base))}
            </span>
            <span>
              <small>未收</small>
              <b>{money(balance(s, b).due)}</b>
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
        {!rows.length && <p>查無符合條件的請款單。</p>}
      </div>
    </section>
  )
}
