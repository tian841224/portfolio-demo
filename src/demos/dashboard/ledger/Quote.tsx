import { useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Eye,
  FileStack,
  Pencil,
  Plus,
  Printer,
  Send,
  Trash2,
} from 'lucide-react'
import {
  catalog,
  issue,
  latest,
  lineTotal,
  live,
  money,
  quoteID,
  status,
  totals,
  type Deal,
  type Item,
  type Quote,
  type Terms,
} from './model'
import {
  dealTarget,
  Dialog,
  Empty,
  Filter,
  Link,
  Mark,
  matches,
  offerTarget,
  Return,
  type Workspace,
} from './kit'

function Sum({ terms }: { terms: Terms }) {
  const { net, tax, total, first, balance } = totals(terms)
  return (
    <div className="ld-amount">
      <div>
        <span>未稅小計</span>
        <span>{money(net)}</span>
      </div>
      <div>
        <span>營業稅 5%</span>
        <span>{money(tax)}</span>
      </div>
      <div>
        <b>含稅合計</b>
        <strong>NT{money(total)}</strong>
      </div>
      <div>
        <span>訂金 {terms.deposit}%</span>
        <span>{money(first)}</span>
      </div>
      <div>
        <span>尾款</span>
        <span>{money(balance)}</span>
      </div>
    </div>
  )
}
function Paper({ d, q, day }: { d: Deal; q: Quote; day: string }) {
  const signed = d.order?.revision === q.revision
  return (
    <article className="ld-paper" aria-label="報價文件">
      <div className="ld-spread">
        <Mark />
        <b>{status(d, q, day)}</b>
      </div>
      <h1>
        報價單<span>{quoteID(d, q)}</span>
      </h1>
      <div className="ld-bill-to">
        <div>
          <b>{q.client.name}</b>
          <p>{q.client.contact}　收</p>
          <small>{q.client.mail}</small>
        </div>
        <div>
          <p>報價日期　{q.sent || '尚未送出'}</p>
          <p>有效期限　{q.expires}</p>
          <p>專案負責　{q.owner}</p>
        </div>
      </div>
      <h2>{q.title}</h2>
      <table>
        <thead>
          <tr>
            {['項目', '數量', '單價', '折扣', '未稅金額'].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {q.items.map((v, i) => (
            <tr key={i}>
              <td>{v.label}</td>
              <td>
                {v.qty} {v.unit}
              </td>
              <td>{money(v.price)}</td>
              <td>{v.discount}%</td>
              <td>{money(lineTotal(v))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ld-conditions">
        <section>
          <h3>交付與付款條件</h3>
          <p>{q.delivery}</p>
          <p>{q.note}</p>
        </section>
        <Sum terms={q} />
      </div>
      <div className="ld-signature">
        <div>
          格尺設計工作室<small>studio@ledger.example</small>
        </div>
        <div>
          客戶簽回
          {signed ? (
            <b>
              {d.order!.signer}　{d.order!.day}
            </b>
          ) : (
            <span />
          )}
        </div>
      </div>
      <footer>新台幣計價　/　模擬報價文件，無法律效力</footer>
    </article>
  )
}
function Delta({ d, q, terms }: { d: Deal; q: Quote; terms: Terms }) {
  const previous = d.quotes[q.revision - 2]
  if (!previous) return null
  const delta = totals(terms).total - totals(previous).total
  const changed: string[] = []
  const row = (item?: Item) =>
    !item
      ? '無'
      : item.label +
        ' × ' +
        item.qty +
        item.unit +
        '，' +
        money(item.price) +
        (item.discount ? '，折扣 ' + item.discount + '%' : '')
  for (let i = 0; i < Math.max(previous.items.length, terms.items.length); i++) {
    const orig = row(previous.items[i]),
      now = row(terms.items[i])
    if (orig !== now) changed.push('第 ' + (i + 1) + ' 列　' + orig + ' → ' + now)
  }
  if (previous.expires !== terms.expires)
    changed.push('有效期限　' + previous.expires + ' → ' + terms.expires)
  if (previous.deposit !== terms.deposit)
    changed.push('訂金　' + previous.deposit + '% → ' + terms.deposit + '%')
  if (previous.delivery !== terms.delivery)
    changed.push('交付　' + previous.delivery + ' → ' + terms.delivery)
  if (previous.note !== terms.note) changed.push('備註　' + previous.note + ' → ' + terms.note)
  return (
    <details className="ld-delta">
      <summary>
        與 {quoteID(d, previous)} 比較
        <span>含稅 {delta === 0 ? '相同' : (delta > 0 ? '+' : '−') + money(Math.abs(delta))}</span>
      </summary>
      {changed.length ? changed.map((line, i) => <p key={i}>{line}</p>) : <p>品項與條件相同。</p>}
    </details>
  )
}
function Editor({ w, d, q }: { w: Workspace; d: Deal; q: Quote }) {
  const { data, day, run, go } = w
  const [terms, set] = useState<Terms>({
    items: q.items,
    deposit: q.deposit,
    delivery: q.delivery,
    expires: q.expires,
    note: q.note,
  })
  const [confirm, send] = useState(false)
  const [saved, notice] = useState('')
  const [catalogId, pick] = useState(0)
  const error = issue(terms, day)
  const c = data.clients.find((c) => c.id === d.client)!
  const change = (v: Partial<Terms>) => {
    set({ ...terms, ...v })
    notice('')
  }
  const item = (idx: number, changeRow: Partial<Item>) =>
    change({ items: terms.items.map((row, i) => (i === idx ? { ...row, ...changeRow } : row)) })
  const add = useRef<HTMLButtonElement>(null)
  const previous = d.quotes[q.revision - 2]
  function save(publish: boolean) {
    if (error) return
    run({ kind: 'quote', id: d.id, revision: q.revision, terms, send: publish }, () => {
      notice(publish ? '' : '已儲存草稿')
      send(false)
      return publish ? offerTarget(d, q.revision) : undefined
    })
  }
  return (
    <form
      className="ld-edit"
      onSubmit={(e) => {
        e.preventDefault()
        if (!error) send(true)
      }}
    >
      <div className="ld-spread ld-edit-title">
        <div>
          <span className="ld-id">報價草稿　/　{quoteID(d, q)}</span>
          <h1>{d.title}</h1>
        </div>
        <Link onClick={() => go(dealTarget(d))}>回到商機</Link>
      </div>
      <p>
        {c.name}　·　{c.contact}　{c.mail}
      </p>
      {previous?.feedback && (
        <blockquote>
          <b>上一版修改意見</b>
          <p>{previous.feedback}</p>
        </blockquote>
      )}
      {!error && <Delta d={d} q={q} terms={terms} />}
      <h2>報價項目</h2>
      <div className="ld-item-grid ld-caption">
        <span>服務名稱</span>
        <span>數量</span>
        <span>單位</span>
        <span>單價</span>
        <span>折扣 %</span>
        <span>未稅金額</span>
      </div>
      {terms.items.map((v, i) => {
        const row = '第 ' + (i + 1) + ' 列'
        return (
          <div className="ld-item-grid" key={i}>
            <label>
              <span>服務名稱</span>
              <input
                aria-label={row + ' 服務名稱'}
                value={v.label}
                maxLength={36}
                required
                onChange={(e) => item(i, { label: e.target.value })}
              />
            </label>
            <label>
              <span>數量</span>
              <input
                aria-label={row + ' 數量'}
                type="number"
                min="1"
                max="999"
                value={v.qty || ''}
                required
                onChange={(e) => item(i, { qty: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>單位</span>
              <input
                aria-label={row + ' 單位'}
                maxLength={4}
                value={v.unit}
                required
                onChange={(e) => item(i, { unit: e.target.value })}
              />
            </label>
            <label>
              <span>單價</span>
              <input
                aria-label={row + ' 單價'}
                type="number"
                min="1"
                max="99999999"
                required
                value={v.price || ''}
                onChange={(e) => item(i, { price: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>折扣 %</span>
              <input
                aria-label={row + ' 折扣 %'}
                type="number"
                min="0"
                max="99"
                required
                value={Number.isFinite(v.discount) ? v.discount : ''}
                onChange={(e) => item(i, { discount: e.target.valueAsNumber })}
              />
            </label>
            <strong>{Number.isFinite(lineTotal(v)) ? money(lineTotal(v)) : '—'}</strong>
            <button
              type="button"
              aria-label={'移除' + row}
              className="ld-icon"
              disabled={terms.items.length === 1}
              onClick={() => change({ items: terms.items.filter((_, n) => n !== i) })}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )
      })}
      <div className="ld-add-row">
        <select aria-label="服務目錄" value={catalogId} onChange={(e) => pick(+e.target.value)}>
          {catalog.map((v, i) => (
            <option key={i} value={i}>
              {v.label} · {money(v.price)}
            </option>
          ))}
          <option value="-1">自訂項目</option>
        </select>
        <button
          type="button"
          className="ld-secondary"
          ref={add}
          disabled={terms.items.length >= 20}
          onClick={() => {
            change({
              items: [
                ...terms.items,
                catalog[catalogId] || { label: '', unit: '式', price: 0, qty: 1, discount: 0 },
              ],
            })
            requestAnimationFrame(() => add.current?.scrollIntoView?.({ block: 'center' }))
          }}
        >
          <Plus size={15} />
          加入品項
        </button>
      </div>
      <div className="ld-edit-bottom">
        <div>
          <div className="ld-pair">
            <label>
              有效期限
              <input
                type="date"
                value={terms.expires}
                min={day}
                required
                onChange={(e) => change({ expires: e.target.value })}
              />
            </label>
            <label>
              訂金比例（%）
              <input
                type="number"
                min="0"
                max="100"
                required
                value={Number.isFinite(terms.deposit) ? terms.deposit : ''}
                onChange={(e) => change({ deposit: e.target.valueAsNumber })}
              />
            </label>
          </div>
          <label>
            交付條件
            <input
              required
              maxLength={60}
              value={terms.delivery}
              onChange={(e) => change({ delivery: e.target.value })}
            />
          </label>
          <label>
            備註與尾款條件
            <textarea
              maxLength={160}
              value={terms.note}
              onChange={(e) => change({ note: e.target.value })}
            />
          </label>
        </div>
        {!error ? <Sum terms={terms} /> : <p role="alert">{error}</p>}
      </div>
      <footer>
        <span role="status">{saved}</span>
        <button type="button" disabled={!!error} className="ld-secondary" onClick={() => save(false)}>
          儲存草稿
        </button>
        <button className="ld-primary" disabled={!!error}>
          <Send size={16} />
          送交客戶
        </button>
      </footer>
      {confirm && (
        <Dialog title="確認送交" close={() => send(false)}>
          <p>
            模擬送交 {c.name} 的 {c.contact}。此版本會鎖定，如需調整請另開修訂版。
          </p>
          <Sum terms={terms} />
          <footer>
            <button type="button" onClick={() => send(false)}>
              繼續編輯
            </button>
            <button type="button" className="ld-primary" onClick={() => save(true)}>
              確認送交
            </button>
          </footer>
        </Dialog>
      )}
    </form>
  )
}
function Actions({ w, d, q }: { w: Workspace; d: Deal; q: Quote }) {
  const { day, go, show, view } = w
  const current = q === latest(d)
  const state = status(d, q, day)
  const customer = view === 'review'
  return (
    <aside className="ld-actions">
      <span className="ld-id">{customer ? '客戶端 · 模擬簽回' : '報價進度'}</span>
      <h2>{state}</h2>
      <p>
        {quoteID(d, q)}　{q.client.name}
        <br />
        有效至 {q.expires}
      </p>
      {q.feedback && (
        <blockquote>
          <b>修改意見</b>
          <p>{q.feedback}</p>
        </blockquote>
      )}
      {customer && state === '待簽回' && (
        <>
          <button className="ld-primary" onClick={() => show({ type: 'sign' })}>
            <Check size={17} />
            接受並簽回
          </button>
          <button className="ld-secondary" onClick={() => show({ type: 'return' })}>
            退回調整
          </button>
        </>
      )}
      {customer && state === '已過期' && <p>此報價已過期，請向工作室索取新版。</p>}
      {customer && state === '已簽回' && <p>已成立訂單 {d.order!.id}</p>}
      {!customer && (
        <>
          {q.sent && (
            <button
              className="ld-primary"
              onClick={() => go({ view: 'review', id: d.id, rev: q.revision })}
            >
              <Eye size={17} />
              客戶簽回頁
            </button>
          )}
          {current && live(d) && (
            <button className="ld-secondary" onClick={() => show({ type: 'draft' })}>
              <Pencil size={15} />
              修訂報價
            </button>
          )}
          {d.order && (
            <button className="ld-secondary" onClick={() => go({ view: 'orders', id: d.id })}>
              查看訂單
            </button>
          )}
        </>
      )}
      <button className="ld-secondary" onClick={() => window.print()}>
        <Printer size={16} />
        列印報價單
      </button>
      {!customer && (
        <>
          <Delta d={d} q={q} terms={q} />
          <h3>版本紀錄</h3>
          {[...d.quotes].reverse().map((entry) => (
            <button
              key={entry.revision}
              className="ld-version"
              aria-pressed={q === entry}
              onClick={() => go(offerTarget(d, entry.revision))}
            >
              {quoteID(d, entry)}
              <span>{status(d, entry, day)}</span>
            </button>
          ))}
          <Link onClick={() => go(dealTarget(d))}>回到商機</Link>
        </>
      )}
    </aside>
  )
}
export function Quotations({ w }: { w: Workspace }) {
  const { deal: d, params, data, go, day, view } = w
  const q =
    d &&
    (params.has('rev') ? d.quotes.find((v) => v.revision === Number(params.get('rev'))) : latest(d))
  const customer = view === 'review'
  const list = data.deals.flatMap((d) =>
    [...d.quotes]
      .reverse()
      .filter((q) => matches(w.query, q.title, q.client.name, quoteID(d, q), status(d, q, day)))
      .map((q) => ({ d, q })),
  )
  if (customer && !q?.sent)
    return (
      <main className="ld-empty">
        這份文件尚未送交或不存在。
        <button className="ld-link" onClick={() => go({ view: 'quotes' })}>
          返回工作室
        </button>
      </main>
    )
  if (!q || !d)
    return (
      <main className="ld-directory">
        <div className="ld-spread ld-head">
          <h1>報價單</h1>
          <button className="ld-secondary" onClick={() => go({ view: 'deals' })}>
            從商機建立
            <ChevronRight size={15} />
          </button>
        </div>
        <div className="ld-query">
          <Filter w={w} label="搜尋單號、案名、客戶或狀態" />
        </div>
        {list.map(({ q, d }) => (
          <button
            key={quoteID(d, q)}
            className="ld-document"
            onClick={() => go(offerTarget(d, q.revision))}
          >
            <FileStack size={20} />
            <span>{quoteID(d, q)}</span>
            <span>
              <b>{q.title}</b>
              <small>{q.client.name}</small>
            </span>
            <span className="ld-state" data-phase={status(d, q, day)}>
              {status(d, q, day)}
            </span>
            <span>有效至 {q.expires}</span>
            <b>NT{money(totals(q).total)}</b>
            <ChevronRight size={16} />
          </button>
        ))}
        {!list.length && <Empty w={w} />}
      </main>
    )
  const editing = status(d, q, day) === '草稿'
  return (
    <main className="ld-document-page" key={quoteID(d, q)} data-customer={customer}>
      <div className="ld-back">
        <button onClick={() => go(customer ? offerTarget(d, q.revision) : { view: 'quotes' })}>
          <ArrowLeft size={16} />
          {customer ? '返回工作室' : '所有報價單'}
        </button>
      </div>
      {editing ? (
        <Editor w={w} d={d} q={q} />
      ) : (
        <div className="ld-dossier">
          <Paper d={d} q={q} day={day} />
          <Actions d={d} q={q} w={w} />
        </div>
      )}
    </main>
  )
}
