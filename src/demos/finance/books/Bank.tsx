import { useState } from 'react'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import {
  balance,
  bill,
  client,
  clients,
  currency,
  date,
  dueFor,
  issue,
  money,
  owner,
  receipt,
  remaining,
  short,
  suggested,
  total,
  transfers,
  type Books,
  type Receipt,
  type Line,
} from './accounts'
import { Back, clientName, Status, Summary, Withdraw, type Props } from './shared'

export const draftKey = 'kbs.auto.1'
type Draft = { party: string; amounts: Record<string, string> }
function initial(s: Books, t: Receipt): Draft {
  const id = owner(s, t.id)
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey + t.id) ?? 'null')
    if (
      saved &&
      saved.revision === s.journal.length &&
      client(saved.party) &&
      (!id || id === saved.party) &&
      saved.amounts &&
      typeof saved.amounts === 'object'
    ) {
      const amounts: Record<string, string> = {}
      for (const row of dueFor(s, saved.party))
        if (typeof saved.amounts[row.id] === 'string') amounts[row.id] = saved.amounts[row.id]
      return { party: saved.party, amounts }
    }
  } catch {
    /* 使用款項提示 */
  }
  return { party: id ?? t.hint ?? '', amounts: {} }
}
function Allocate({ s, t, go, confirm }: Props & { t: Receipt }) {
  const [draft, edit] = useState(() => initial(s, t))
  const { party, amounts } = draft
  function save(data: Draft) {
    edit(data)
    try {
      sessionStorage.setItem(draftKey + t.id, JSON.stringify({ ...data, revision: s.journal.length }))
    } catch {
      /* 以本頁草稿為限 */
    }
  }
  const left = remaining(s, t.id)
  const rows = dueFor(s, party)
  const lines: Line[] = Object.entries(amounts).map(([bill, amount]) => ({
    bill,
    amount: Number(amount),
  }))
  const used = total(lines)
  const outstanding = left - used
  const problem = issue(s, t.id, party, lines)
  const suggestions = clients.filter((c) => dueFor(s, c.id).some((b) => balance(s, b).due === left))
  function pick(id: string, checked: boolean) {
    const copy = { ...amounts }
    if (!checked) delete copy[id]
    else copy[id] = String(Math.min(balance(s, bill(s, id)).due, Math.max(0, outstanding)) || '')
    save({ party, amounts: copy })
  }
  function even() {
    const values = Object.fromEntries(suggested(s, t.id, party).map((l) => [l.bill, String(l.amount)]))
    save({ party, amounts: values })
  }
  function proceed() {
    if (problem) return
    confirm(
      '核對這次沖抵',
      <>
        <p>
          {t.id}　{t.sender} → {clientName(party)}
        </p>
        {lines.map((line) => (
          <div key={line.bill} className="kb-review-row">
            <span>
              <b>
                {line.bill}　{bill(s, line.bill).service}
              </b>
              <small>沖抵後未收 {currency(balance(s, bill(s, line.bill)).due - line.amount)}</small>
            </span>
            <b>{currency(line.amount)}</b>
          </div>
        ))}
        <Summary
          lines={[
            ['本次沖抵', used],
            ['入帳尚餘', outstanding],
          ]}
        />
        {outstanding > 0 && <p>尚餘款項會保留在同一筆銀行流水，供這位客戶後續沖抵。</p>}
      </>,
      { op: 'match', party, receipt: t.id, lines },
    )
  }
  const locked = owner(s, t.id)
  return (
    <section className="kb-allocation">
      <div className="kb-client">
        <label>
          收款對象
          <select
            value={party}
            disabled={!!locked}
            onChange={(e) => save({ party: e.target.value, amounts: {} })}
          >
            <option value="">核對匯款人後選擇</option>
            {clients.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {locked ? (
          <span>先撤回原配對才能更換客戶。</span>
        ) : party === t.hint ? (
          <span>依匯款人建議，請核對。</span>
        ) : party ? (
          <span>手動指定 · {client(party).contact}</span>
        ) : null}
      </div>
      {!party && (
        <div className="kb-candidates">
          <p>{suggestions.length ? '以下客戶也有同額請款，請確認後指定。' : '請向匯款人確認客戶。'}</p>
          {suggestions.map((c) => (
            <button key={c.id} onClick={() => save({ party: c.id, amounts: {} })}>
              {c.name}
              <small>{c.project}</small>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      )}
      {party && (
        <>
          <div className="kb-headline">
            <h3>未收請款</h3>
            {rows.length > 0 && (
              <button className="kb-link" onClick={even}>
                依到期日分配
              </button>
            )}
          </div>
          {rows.length === 0 && (
            <p>
              沒有未收請款，請先核對其他客戶或
              <button className="kb-link" onClick={() => go('claims', 'new', party)}>
                新增請款
              </button>
              。
            </p>
          )}
          {rows.map((b) => {
            const { due } = balance(s, b)
            const selected = b.id in amounts
            return (
              <div key={b.id} className={'kb-matcher ' + (selected ? 'kb-current' : '')}>
                <label>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={(e) => pick(b.id, e.target.checked)}
                  />
                  <span>
                    <b>
                      {b.id}　{b.service}
                    </b>
                    <small>
                      <Status s={s} b={b} />
                    </small>
                  </span>
                </label>
                <span>
                  <small>未收</small>
                  {money(due)}
                </span>
                {selected ? (
                  <label className="kb-amount">
                    <small>沖抵金額</small>
                    <input
                      aria-label={b.id + ' 沖抵金額'}
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={amounts[b.id]}
                      placeholder="金額"
                      onChange={(e) => {
                        if (/^\d*$/.test(e.target.value))
                          save({ party, amounts: { ...amounts, [b.id]: e.target.value } })
                      }}
                    />
                  </label>
                ) : (
                  <button onClick={() => pick(b.id, true)} className="kb-add">
                    分配
                  </button>
                )}
              </div>
            )
          })}
          {rows.length > 0 && (
            <>
              <div className="kb-math">
                <span>
                  <small>本次沖抵</small>
                  <strong>{currency(used)}</strong>
                </span>
                <span>
                  <small>尚未分配</small>
                  <strong className={outstanding < 0 ? 'kb-late' : ''}>{currency(outstanding)}</strong>
                </span>
              </div>
              {lines.length > 0 && problem && (
                <p role="alert" className="kb-alert">
                  {problem}
                </p>
              )}
              <div className="kb-actions">
                <button
                  className="kb-link"
                  disabled={!lines.length}
                  onClick={() => save({ party, amounts: {} })}
                >
                  清除分配
                </button>
                <button className="kb-solid" disabled={!!problem} onClick={proceed}>
                  核對沖抵 <ArrowRight size={17} />
                </button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

function Details(props: Props & { t: Receipt; back: () => void }) {
  const { s, t, back, go, confirm } = props
  const left = remaining(s, t.id)
  const posts = s.posts.filter((p) => p.receipt === t.id).reverse()
  return (
    <article className="kb-detail">
      <Back label="所有入帳" onClick={back} />
      <header className="kb-remit">
        <div>
          <small>銀行流水　{t.id}</small>
          <h2>{t.sender}</h2>
          <p>{t.memo}</p>
        </div>
        <div>
          <small>
            {date(t.day)}　{t.time}
          </small>
          <strong>{currency(t.amount)}</strong>
          <span>
            {left === 0 ? (
              <>
                <Check size={16} />
                已全數沖抵
              </>
            ) : (
              '待配對 ' + currency(left)
            )}
          </span>
        </div>
      </header>
      {left > 0 && <Allocate {...props} />}
      {posts.length > 0 && (
        <section className="kb-posts">
          <h3>沖抵憑據</h3>
          {posts.map((p) => (
            <article key={p.id}>
              <p>
                <b>
                  {p.id}　{clientName(p.party)}
                </b>
                {p.void ? '已撤回' : currency(total(p.lines))}
              </p>
              {p.lines.map((l) => (
                <button className="kb-row-link" key={l.bill} onClick={() => go('claims', l.bill)}>
                  <span>
                    {l.bill}　{bill(s, l.bill).service}
                  </span>
                  <b>{currency(l.amount)}</b>
                  <ChevronRight size={16} />
                </button>
              ))}
              {p.void ? (
                <small>
                  {p.void.id}　{p.void.reason}
                </small>
              ) : (
                <Withdraw id={p.id} kind="沖抵" amount={total(p.lines)} confirm={confirm} />
              )}
            </article>
          ))}
        </section>
      )}
      {left === 0 && transfers.some((t) => remaining(s, t.id)) && (
        <button
          className="kb-solid"
          onClick={() => go('bank', transfers.find((t) => remaining(s, t.id))!.id)}
        >
          下一筆待配對 <ArrowRight size={16} />
        </button>
      )}
    </article>
  )
}

export function Bank(props: Props) {
  const { s, refId, tab, go } = props
  const outstanding = transfers.filter((t) => remaining(s, t.id) > 0)
  const fresh = outstanding.filter((t) => !t.day)
  const requested = tab === 'all' || tab === 'done' ? tab : 'pending'
  const mode =
    receipt(refId) && requested !== 'all' && remaining(s, refId) > 0 !== (requested === 'pending')
      ? 'all'
      : requested
  const list = transfers.filter(
    (t) => mode === 'all' || (mode === 'pending' ? remaining(s, t.id) > 0 : remaining(s, t.id) === 0),
  )
  const t = receipt(refId) ?? list[0]
  const picked = !!receipt(refId)
  return (
    <>
      <header className="kb-heading">
        <div>
          <h1>銀行對帳</h1>
          <p>
            今日還有 {fresh.length} 筆入帳待核對，另有 {outstanding.length - fresh.length} 筆先前餘款。
          </p>
        </div>
        <span>
          待配對總額　<b>{currency(outstanding.reduce((n, t) => n + remaining(s, t.id), 0))}</b>
        </span>
      </header>
      <div className={'kb-pair ' + (picked ? 'kb-open' : '')}>
        <section className="kb-feed">
          <div className="kb-tabs">
            {[
              ['pending', '待處理'],
              ['done', '已配對'],
              ['all', '全部'],
            ].map(([key, name]) => (
              <button key={key} aria-pressed={mode === key} onClick={() => go('bank', '', key)}>
                {name}
              </button>
            ))}
          </div>
          {list.map((v) => {
            const rem = remaining(s, v.id),
              marked = v === t
            return (
              <button
                className="kb-receipt"
                key={v.id}
                aria-pressed={marked}
                onClick={() => go('bank', v.id, mode)}
              >
                <span>
                  <small>
                    {short(v.day)}　{v.time}
                  </small>
                  <small>
                    {!rem ? '已配對' : rem !== v.amount ? '部分沖抵' : v.hint ? '有匯款人' : '待辨識'}
                  </small>
                </span>
                <b>{v.sender}</b>
                <span>
                  <strong>{currency(v.amount)}</strong>
                  <ChevronRight size={17} />
                </span>
                {rem > 0 && rem < v.amount && <small>尚餘 {currency(rem)}</small>}
              </button>
            )
          })}
          {!list.length && <p>此區沒有入帳。</p>}
        </section>
        {t ? (
          <Details {...props} t={t} key={t.id} back={() => go('bank', '', mode)} />
        ) : (
          <section className="kb-detail">
            <h2>已完成所有配對</h2>
            <button className="kb-link" onClick={() => go('bank', '', 'done')}>
              查看已配對流水
            </button>
          </section>
        )}
      </div>
    </>
  )
}
