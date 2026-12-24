import { useState } from 'react'
import { ArrowLeft, Check, Printer } from 'lucide-react'
import { currency, labels, roomByNo, shortDate } from './desk'
import {
  balance,
  tender,
  canReverse,
  current,
  extras,
  methods,
  paid,
  reasons,
  segments,
  total,
  type Workspace,
} from './hotel'
import { History, StayPicker } from './Reception'

export function Folio(props: Workspace) {
  const { state, stay: t, open, go } = props
  const owing = balance(t)
  const closed = t.state === 'out' || t.state === 'cancelled'
  const [mode, choose] = useState<'cash' | 'fee' | 'reverse'>('cash')
  const [method, setMethod] = useState(methods[0])
  const [product, setProduct] = useState(0)
  const [qty, count] = useState('1')
  const [row, select] = useState(0)
  const [why, reason] = useState(reasons[0])
  const [amount, setAmount] = useState<string | null>(null)
  const refund = owing < 0
  const options = refund ? methods.filter((m) => tender(t, m) > 0) : methods
  const channel = options.includes(method) ? method : options[0]
  const limit = refund ? Math.min(Math.abs(owing), tender(t, channel)) : owing
  const number = amount === null ? limit : +amount
  const invalid = !Number.isInteger(number) || number < 1 || number > limit
  const invalidQty = !Number.isInteger(+qty) || +qty < 1 || +qty > 20
  const action = refund ? '退款' : t.state === 'booked' ? '收訂金' : '收款'
  function reset() {
    choose('cash')
    setAmount(null)
    count('1')
  }
  return (
    <>
      <div className="td-toolbar">
        <h1>住宿帳務</h1>
        <StayPicker {...props} />
      </div>
      <div className="td-desk td-folio">
        <section className="td-invoice">
          <header>
            <div>
              <small>
                住宿單　#{t.id}　・　{labels[current(t, state.day)]}
              </small>
              <h2>
                {t.name}　{t.room} 房
              </h2>
            </div>
            <button className="td-secondary" onClick={() => window.print()}>
              <Printer size={16} />
              列印明細
            </button>
          </header>
          <p>
            {shortDate(t.from)} 至 {shortDate(t.to)}　{t.guests} 位　共 {t.to - t.from} 晚
          </p>
          <div className="td-lines">
            {t.state !== 'cancelled' &&
              segments(t).map((p) => (
                <div key={p.from}>
                  <span>{shortDate(p.from)}</span>
                  <b>
                    {p.room} 房　{roomByNo(p.room).name}
                    <small>
                      {currency(roomByNo(p.room).rate)} × {p.to - p.from} 晚
                    </small>
                  </b>
                  <strong>{currency(roomByNo(p.room).rate * (p.to - p.from))}</strong>
                </div>
              ))}
            {t.entries.map((line, i) => (
              <div key={i}>
                <span>{shortDate(line.day)}</span>
                <b>
                  {line.label}
                  {line.method && <small>{line.method}</small>}
                  {!closed && canReverse(t, i) && (
                    <button
                      type="button"
                      onClick={() => {
                        select(i)
                        choose('reverse')
                      }}
                    >
                      沖銷這筆
                    </button>
                  )}
                </b>
                <strong>{currency(line.amount)}</strong>
              </div>
            ))}
            {t.state === 'cancelled' && <p>已取消訂房，房費與加購免收。</p>}
          </div>
          <dl>
            <div>
              <dt>應收總額</dt>
              <dd>{currency(total(t))}</dd>
            </div>
            <div>
              <dt>已收款</dt>
              <dd>{currency(paid(t))}</dd>
            </div>
            <div>
              <dt>{refund ? '應退金額' : '未收餘額'}</dt>
              <dd>{currency(Math.abs(owing))}</dd>
            </div>
          </dl>
          <History rows={state.log.filter((e) => e.stay === t.id)} />
        </section>
        <section className="td-guest td-cash">
          {closed ? (
            <h2>已關帳</h2>
          ) : (
            <>
              <div className="td-tabs">
                <button aria-pressed={mode === 'cash'} onClick={reset}>
                  收款與退款
                </button>
                <button aria-pressed={mode === 'fee'} onClick={() => choose('fee')}>
                  加購服務
                </button>
              </div>
              {mode === 'cash' ? (
                owing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!invalid) {
                        props.apply({
                          type: refund ? 'refund' : 'pay',
                          id: t.id,
                          amount: number,
                          method: channel,
                        })
                        reset()
                      }
                    }}
                  >
                    <label>
                      {action}金額（元）
                      <input
                        type="number"
                        min={1}
                        max={limit}
                        inputMode="numeric"
                        required
                        value={amount ?? number}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </label>
                    <div className="td-presets">
                      <button type="button" onClick={() => setAmount(String(Math.ceil(limit / 2)))}>
                        一半
                      </button>
                      <button type="button" onClick={() => setAmount(null)}>
                        全額
                      </button>
                    </div>
                    <label>
                      {refund ? '退款' : '付款'}方式
                      <select
                        value={channel}
                        onChange={(e) => {
                          setMethod(e.target.value)
                          setAmount(null)
                        }}
                      >
                        {options.map((n) => (
                          <option key={n} value={n}>
                            {n}
                            {refund ? ' ・ 可退 ' + currency(tender(t, n)) : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    {invalid ? (
                      <p className="td-warning" role="alert">
                        請輸入 1 至 {limit} 的整數。
                      </p>
                    ) : (
                      <div className="td-charge">
                        {action}後餘額 <strong>{currency(Math.abs(owing) - number)}</strong>
                      </div>
                    )}
                    <button className="td-primary" disabled={invalid}>
                      確認{action}
                    </button>
                  </form>
                ) : (
                  <>
                    <p className="td-settled">
                      <Check size={18} />
                      帳務已結清
                    </p>
                    {t.state === 'in' && t.to === state.day && (
                      <button className="td-primary" onClick={() => open({ type: 'checkout' })}>
                        辦理退房
                      </button>
                    )}
                  </>
                )
              ) : mode === 'fee' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!invalidQty) {
                      props.apply({ type: 'extra', id: t.id, product, qty: +qty })
                      reset()
                    }
                  }}
                >
                  <label>
                    加購品項
                    <select value={product} onChange={(e) => setProduct(+e.target.value)}>
                      {extras.map((x, i) => (
                        <option value={i} key={x.name}>
                          {x.name}　{currency(x.rate)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    數量
                    <input
                      type="number"
                      value={qty}
                      min="1"
                      max="20"
                      required
                      inputMode="numeric"
                      onChange={(e) => count(e.target.value)}
                    />
                  </label>
                  {invalidQty ? (
                    <p role="alert" className="td-warning">
                      每次可加購 1 到 20 份。
                    </p>
                  ) : (
                    <div className="td-charge">
                      本次加購 <strong>{currency(extras[product].rate * +qty)}</strong>
                    </div>
                  )}
                  <button className="td-primary" disabled={invalidQty}>
                    加入客帳
                  </button>
                </form>
              ) : (
                <>
                  <p>
                    {t.entries[row].label}　{currency(t.entries[row].amount)}
                  </p>
                  <label>
                    沖銷原因
                    <select value={why} onChange={(e) => reason(e.target.value)}>
                      {reasons.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="td-primary"
                    onClick={() => {
                      props.apply({ type: 'reverse', id: t.id, row, reason: why })
                      reset()
                    }}
                  >
                    確認沖銷
                  </button>
                </>
              )}
              <small>展示用客帳，不會扣款或傳送付款資料。</small>
            </>
          )}
          {t.state === 'out' && t.to === state.day && state.service[t.room].stage !== '已就緒' && (
            <button className="td-primary" onClick={() => go('service', t.id, t.room)}>
              安排房務
            </button>
          )}
          <button className="td-link" onClick={() => go('front', t.id)}>
            <ArrowLeft size={16} />
            返回櫃檯
          </button>
        </section>
      </div>
    </>
  )
}
