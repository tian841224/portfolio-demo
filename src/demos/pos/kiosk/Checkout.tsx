import { useState } from 'react'
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Nfc,
  CreditCard,
  Smartphone,
  RefreshCw,
  WifiOff,
  ReceiptText,
} from 'lucide-react'
import { paymentError, totals, money, cost, description, type Receipt } from '../../../features/pos'
import { profile } from '../admin/business'
import type { Register } from '../useRegister'
import type { Stock } from './orders'

type Props = {
  r: Register
  stock: Stock
  back: () => void
  done: () => void
}

const types = ['信用卡', '行動支付', '現金'] as const
const icons = [CreditCard, Smartphone, Banknote]
const copy = ['請將卡片靠近感應區', '請將付款碼對準掃描區', '投入金額']

export function Checkout({ r, stock, back, done }: Props) {
  const ticket = r.order!
  const { total, count, saving } = totals(ticket)
  const issue = stock.check(ticket)
  const enabled = types.filter(
    (name) => r.methods[name] && (name === '現金' || r.devices[name === '信用卡' ? '刷卡機' : '行動支付']),
  )
  const [method, set] = useState<Receipt['method'] | undefined>(enabled[0])
  const [failed, fail] = useState(false)
  const [cash, edit] = useState('')
  const [warn, validate] = useState(false)
  const [member, identify] = useState('')
  const [invoice, choose] = useState('電子發票')
  const [code, enter] = useState('')
  const paper = r.devices.電子發票
  const carrier = paper && invoice === '手機載具'
  const company = paper && invoice === '公司統編'
  const error =
    carrier && !/^\/[A-Z0-9+.\-]{7}$/.test(code)
      ? '請輸入斜線和 7 位載具碼'
      : company && !/^\d{8}$/.test(code)
        ? '請輸入 8 位數字'
        : method === '現金'
          ? paymentError(cash, total)
          : ''
  function submit() {
    if (!method || issue || !enabled.includes(method) || !ticket.lines.length) return
    if (error) {
      validate(true)
      return
    }
    const title = paper ? invoice + (carrier || company ? ' ' + code : '') : undefined
    r.settle(method, method === '現金' ? Number(cash) : total, member || undefined, title)
    done()
  }
  return (
    <main className="bd-scroll">
      <div className="bd-wrap">
        <button className="bd-back" onClick={back}>
          <ArrowLeft size={18} />
          返回訂單
        </button>
        <div className="bd-review bd-payment">
          <section>
            <h1>選擇付款方式</h1>
            <div className="bd-methods" role="group" aria-label="付款方式">
              {enabled.map((name) => {
                const Icon = icons[types.indexOf(name)]
                return (
                  <button
                    key={name}
                    aria-pressed={method === name}
                    onClick={() => {
                      set(name)
                      fail(false)
                      validate(false)
                    }}
                  >
                    <Icon size={27} />
                    {name}
                  </button>
                )
              })}
            </div>
            {method ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit()
                }}
              >
                <div className="bd-billing">
                  {paper && (
                    <label>
                      發票類型
                      <select
                        value={invoice}
                        onChange={(e) => {
                          choose(e.target.value)
                          enter('')
                          validate(false)
                        }}
                      >
                        {['電子發票', '手機載具', '公司統編', '捐贈發票'].map((name) => (
                          <option key={name}>{name}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    會員集點
                    <select value={member} onChange={(e) => identify(e.target.value)}>
                      <option value="">一般顧客</option>
                      {r.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} · {profile(m, r.history).points} 點
                        </option>
                      ))}
                    </select>
                  </label>
                  {(carrier || company) && (
                    <label>
                      {invoice}號碼
                      <input
                        autoComplete="off"
                        value={code}
                        maxLength={8}
                        placeholder={carrier ? '例如 /ABC1234' : '例如 12345678'}
                        onChange={(e) => enter(e.target.value.toUpperCase())}
                      />
                    </label>
                  )}
                </div>
                {method === '現金' ? (
                  <div className="bd-cash">
                    <label>
                      {copy[2]}
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        value={cash}
                        maxLength={9}
                        placeholder="輸入整數金額"
                        onChange={(e) => edit(e.target.value)}
                      />
                    </label>
                    <div>
                      {[total, ...new Set([100, 500, 1000, 5000, 10000].map((n) => (Math.floor(total / n) + 1) * n))]
                        .slice(0, 4)
                        .map((n, i) => (
                          <button key={n} type="button" onClick={() => edit(String(n))}>
                            {i === 0 ? '剛好' : money(n)}
                          </button>
                        ))}
                    </div>
                    <p>
                      找零 <b>{paymentError(cash, total) ? '—' : money(Number(cash) - total)}</b>
                    </p>
                  </div>
                ) : failed ? (
                  <div className="bd-terminal bd-fail" role="alert">
                    <WifiOff size={32} />
                    <b>連線逾時，這筆沒有扣款。</b>
                    <span>可直接重試，或換一種付款方式。</span>
                  </div>
                ) : (
                  <div className="bd-terminal">
                    {method === '信用卡' ? <Nfc size={40} /> : <Smartphone size={40} />}
                    <b>{copy[types.indexOf(method)]}</b>
                    <button type="button" onClick={() => fail(true)}>
                      模擬感應失敗
                    </button>
                  </div>
                )}
                {(issue || (warn && error)) && (
                  <p className="bd-warn" role="alert">
                    {issue || error}
                  </p>
                )}
                <button className="bd-next" type="submit" disabled={!!issue}>
                  {failed ? (
                    <>
                      <RefreshCw size={22} />
                      重試付款
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={22} />
                      確認付款
                    </>
                  )}
                </button>
                <small className="bd-demo">展示用付款機，請使用虛構資料。沒有實際扣款或開立發票。</small>
              </form>
            ) : (
              <p className="bd-warn" role="alert">
                付款設備暫停服務，請通知店員檢查付款設定。
              </p>
            )}
          </section>
          <aside className="bd-paper">
            <h2>
              <ReceiptText />
              {ticket.service} · {count} 件餐點
            </h2>
            {ticket.lines.map((l, i) => (
              <div key={i} className="bd-bill-row">
                <span>
                  {l.item.name} × {l.qty}
                  <small>{description(l)}</small>
                </span>
                <b>{money(cost(l))}</b>
              </div>
            ))}
            {!!saving && (
              <div>
                折扣 {ticket.discount}% <b>−{money(saving)}</b>
              </div>
            )}
            {ticket.note && <p>備註　{ticket.note}</p>}
            {member && (
              <div>
                本次可累積 <b>{Math.floor(total / 100)} 點</b>
              </div>
            )}
            <div className="bd-sum">
              應付金額<b>NT{money(total)}</b>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
