import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  CalendarClock,
  Check,
  CircleCheck,
  Clock,
  Printer,
} from 'lucide-react'
import { Sheet, Receipt } from './Panels'
import { balance, validate, transferLimit, account, money, recipients } from './ledger'
import { today, type Session } from './bank'
export function People({ go }: Pick<Session, 'go'>) {
  return (
    <section className="yn-people">
      <h2>常用收款人</h2>
      {recipients.map((p, i) => (
        <button key={p.ref} onClick={() => go('transfer', { person: String(i) })}>
          <i aria-hidden="true">{p.name.length > 2 ? '書' : p.name[1]}</i>
          <span>
            <b>{p.name}</b>
            <small>
              {p.bank}　{p.ref}
            </small>
          </span>
          <span>{p.label}</span>
          <ChevronRight size={17} />
        </button>
      ))}
    </section>
  )
}
export function Transfer({
  bank,
  go,
  apply,
  hidden,
  person,
  result,
}: Session & { person: number; result?: string }) {
  const [step, setStep] = useState<'input' | 'confirm'>('input')
  const [target, pick] = useState(person)
  const [value, setValue] = useState('')
  const [day, date] = useState(bank.day)
  const [error, setError] = useState('')
  const amount = Number(value),
    recipient = recipients[target],
    plan = day !== bank.day
  const funds = balance(bank.rows)
  const input = useRef<HTMLInputElement>(null)
  const sent = result && bank.rows.find((r) => r.ref === result && r.kind === '轉帳' && r.amount < 0)
  const booking = result && bank.plans.find((p) => p.id === result)
  function advance() {
    const problem = validate(value, funds)
    if (problem) {
      setError(problem)
      input.current?.focus()
    } else {
      setStep('confirm')
      document.querySelector('.yn-payment')?.scrollIntoView?.({ block: 'start' })
    }
  }
  function confirm() {
    if (validate(value, funds)) return
    const next = apply({ type: 'send', sequence: bank.sequence, person: target, amount, day })
    if (next) go('transfer', { ref: plan ? next.plans[0].id : next.rows[0].ref }, true)
  }
  if (sent || booking) {
    return (
      <section className="yn-proof">
        <div className="yn-confirmed">
          <CircleCheck size={40} />
          {sent ? '模擬轉帳完成' : '預約轉帳紀錄'}
        </div>
        {sent ? (
          <Receipt row={sent} hidden={hidden} />
        ) : (
          booking && (
            <>
              <p>{booking.status === '待執行' ? '尚未扣款，請於執行日前備足餘額。' : booking.status}</p>
              <dl className="yn-info">
                <div>
                  <dt>預約日期</dt>
                  <dd>{today(booking.day)}</dd>
                </div>
                <div>
                  <dt>收款人</dt>
                  <dd>{recipients[booking.person].name}</dd>
                </div>
                <div>
                  <dt>轉帳金額</dt>
                  <dd>{hidden ? '••••' : money(booking.amount)}</dd>
                </div>
                <div>
                  <dt>預約序號</dt>
                  <dd>{booking.id}</dd>
                </div>
              </dl>
            </>
          )
        )}
        <div className="yn-row">
          <button onClick={() => window.print()}>
            <Printer size={16} />
            列印紀錄
          </button>
          {sent ? (
            <button className="yn-cta" onClick={() => go('account')}>
              查看最新明細
            </button>
          ) : (
            <button className="yn-cta" onClick={() => go('plans')}>
              查看預約
            </button>
          )}
        </div>
      </section>
    )
  }
  return (
    <div className="yn-payment">
      <aside>
        <small>轉出帳戶</small>
        <h2>{account}</h2>
        <p>可用餘額</p>
        <strong>{hidden ? '••••••' : money(funds)}</strong>
        <hr />
        <button onClick={() => go('plans')}>
          <CalendarClock size={18} />
          查看預約轉帳
          <ChevronRight size={16} />
        </button>
      </aside>
      <section aria-label="新臺幣轉帳" key={step}>
        {step === 'input' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              advance()
            }}
          >
            <h1>新臺幣轉帳</h1>
            <fieldset>
              <legend>轉給誰</legend>
              {recipients.map((p, i) => (
                <label className="yn-contact" key={p.ref}>
                  <input
                    type="radio"
                    name="recipient"
                    checked={target === i}
                    onChange={() => pick(i)}
                  />
                  <b>
                    {p.name}
                    <small>
                      {p.bank}　{p.ref}
                    </small>
                  </b>
                  <span>{p.label}</span>
                </label>
              ))}
            </fieldset>
            <label className="yn-value">
              轉帳金額
              <span>
                NT$
                <input
                  ref={input}
                  inputMode="numeric"
                  value={value}
                  autoComplete="off"
                  aria-label="轉帳金額"
                  maxLength={9}
                  onChange={(e) => {
                    setValue(e.target.value)
                    setError('')
                  }}
                  placeholder="0"
                  aria-invalid={!!error}
                  aria-describedby="yn-hint"
                />
              </span>
            </label>
            {error ? (
              <p id="yn-hint" role="alert">
                {error}
              </p>
            ) : (
              <small id="yn-hint">單筆上限 {money(transferLimit)}，免手續費。</small>
            )}
            <label className="yn-row">
              轉帳日期
              <select value={day} onChange={(e) => date(+e.target.value)}>
                {Array.from({ length: 31 - bank.day }, (_, i) => bank.day + i).map((d) => (
                  <option key={d} value={d}>
                    {d === bank.day ? '立即轉帳' : '預約'}　{today(d)}
                  </option>
                ))}
              </select>
            </label>
            {plan && <p>執行日才扣款，事前可以取消。若當日餘額不足，這筆預約將不會執行。</p>}
            <button className="yn-cta">下一步，核對內容</button>
          </form>
        ) : (
          <>
            <button onClick={() => setStep('input')}>
              <ArrowLeft size={17} />
              上一步
            </button>
            <h1>核對{plan ? '預約' : ''}轉帳內容</h1>
            <div className="yn-emphasis">
              <small>轉給 {recipient.name}</small>
              {money(amount)}
            </div>
            <dl className="yn-info">
              <div>
                <dt>轉帳日期</dt>
                <dd>{today(day)}</dd>
              </div>
              <div>
                <dt>轉出帳戶</dt>
                <dd>{account}</dd>
              </div>
              <div>
                <dt>收款帳戶</dt>
                <dd>
                  {recipient.bank}　{recipient.ref}
                </dd>
              </div>
              <div>
                <dt>手續費</dt>
                <dd>NT$ 0</dd>
              </div>
              <div>
                <dt>{plan ? '今日可用餘額' : '轉帳後餘額'}</dt>
                <dd>{hidden ? '••••••' : money(plan ? funds : funds - amount)}</dd>
              </div>
            </dl>
            {plan && <p>款項不會預先保留。預約當日將依登錄順序扣款。</p>}
            <button className="yn-cta" onClick={confirm}>
              <Check size={18} />
              {plan ? '確認預約轉帳' : '確認模擬轉帳'}
            </button>
          </>
        )}
        <small className="yn-caption">限範例帳戶操作，不會實際轉帳。</small>
      </section>
    </div>
  )
}
export function Plans({ bank, apply, go, hidden }: Session) {
  const [choice, set] = useState('')
  const plan = bank.plans.find((p) => p.id === choice)
  const pending = bank.plans
    .filter((p) => p.status === '待執行')
    .sort((a, b) => a.day - b.day || a.id.localeCompare(b.id))
  const first = pending[0]
  const total = pending.filter((p) => p.day === first?.day).reduce((n, p) => n + p.amount, 0)
  const display = (n: number) => (hidden ? '••••' : money(n))
  return (
    <div className="yn-plans">
      <section>
        <div className="yn-heading">
          <h1>預約轉帳</h1>
          <button className="yn-link" onClick={() => go('transfer')}>
            新增轉帳 <ChevronRight size={16} />
          </button>
        </div>
        {[...pending, ...bank.plans.filter((p) => p.status !== '待執行')].map((p) => {
          const person = recipients[p.person]
          return (
            <article key={p.id}>
              <div className="yn-row">
                <span>
                  {today(p.day)}　{p.id}
                </span>
                <b data-error={p.status === '餘額不足'}>{p.status}</b>
              </div>
              <div className="yn-row">
                <h2>{person.name}</h2>
                <strong>{display(p.amount)}</strong>
              </div>
              <small>
                {person.bank}　{person.ref}　{person.label}
              </small>
              <div className="yn-row">
                <small>
                  04/{p.created} 預約
                  {p.ended
                    ? '　04/' + p.ended + ' ' + (p.status === '餘額不足' ? '未扣款' : p.status)
                    : ''}
                </small>
                {p.status === '待執行' ? (
                  <button onClick={() => set(p.id)}>取消預約</button>
                ) : p.receipt ? (
                  <button onClick={() => go('account', { ref: p.receipt! })}>
                    查看憑證
                    <ChevronRight size={15} />
                  </button>
                ) : (
                  <button onClick={() => go('transfer', { person: String(p.person) })}>
                    重新轉帳
                    <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </section>
      <aside>
        <h2>
          <Clock size={19} />
          展示日期　04/{bank.day}
        </h2>
        <dl className="yn-info">
          <div>
            <dt>目前可用餘額</dt>
            <dd>{display(balance(bank.rows))}</dd>
          </div>
          {first && (
            <div>
              <dt>04/{first.day} 預計扣款</dt>
              <dd>{display(total)}</dd>
            </div>
          )}
        </dl>
        {first ? (
          <>
            <p>預約不會預扣款項。到期時依登錄順序執行，餘額不足的預約會失敗。</p>
            {total > balance(bank.rows) && (
              <p className="yn-warning">目前餘額不足以支付當日所有預約。</p>
            )}
            <button className="yn-cta" onClick={() => set('advance')}>
              模擬到 04/{first.day}
            </button>
          </>
        ) : (
          <p>目前沒有待執行的預約。</p>
        )}
      </aside>
      {(plan || choice === 'advance') && (
        <Sheet title={plan ? '取消這筆預約？' : '推進展示日期？'} close={() => set('')}>
          <p>
            {plan
              ? '取消後不會扣款。若改變心意，可再新增預約。'
              : '將推進至 ' + today(first.day) + '，逐筆執行當日預約，完成後無法撤銷。'}
          </p>
          <dl className="yn-info">
            {(plan ? [plan] : pending.filter((p) => p.day === first.day)).map((p) => (
              <div key={p.id}>
                <dt>
                  04/{p.day}　{recipients[p.person].name}
                </dt>
                <dd>{money(p.amount)}</dd>
              </div>
            ))}
          </dl>
          <button
            className="yn-cta"
            onClick={() => {
              apply(plan ? { type: 'cancel', id: plan.id } : { type: 'advance', day: first.day })
              set('')
            }}
          >
            {plan ? '確認取消預約' : '確認推進並執行'}
          </button>
        </Sheet>
      )}
    </div>
  )
}
