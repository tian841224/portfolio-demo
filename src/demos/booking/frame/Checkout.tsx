import { useEffect, useState } from 'react'
import { ArrowLeft, Check, CreditCard, Minus, Plus, Smartphone, Timer } from 'lucide-react'
import { bill, dollars, payments, snacks, type Selection, type Show, type Ticket } from './programming'

import popcorn from './popcorn.webp'
import lemon from './lemon.webp'
import combo from './combo.webp'

const concessions = [popcorn, lemon, combo]

type Props = {
  show: Show
  draft: Selection
  update: (draft: Selection) => void
  back: () => void
  pay: (method: Ticket['method']) => void
}

export default function Checkout({ show, draft, update, back, pay }: Props) {
  const [now, setNow] = useState(Date.now)
  const [decline, setDecline] = useState(false)
  const [method, setMethod] = useState<Ticket['method']>(payments[0])
  const [message, setMessage] = useState('')
  const { film } = show
  const { items, total } = bill(show, draft)
  const left = Math.max(0, Math.ceil((draft.until - now) / 1000))
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  function change(i: number, num: number) {
    update({ ...draft, food: draft.food.map((n, j) => (j === i ? num : n)) })
  }
  function submit() {
    if (decline) {
      setMessage('付款未通過，尚未扣款。請重試或改用其他方式。')
      setDecline(false)
      return
    }
    try {
      pay(method)
    } catch {
      setMessage('保留時間已到，請重新選位。')
      setNow(Date.now())
    }
  }
  if (!left)
    return (
      <main className="fr-empty">
        <Timer size={36} />
        <h1>座位保留時間已到</h1>
        <p>未完成付款，沒有扣款。返回座位圖確認空位後再結帳。</p>
        <button className="fr-primary" onClick={back}>
          返回選位
        </button>
      </main>
    )
  return (
    <main className="fr-checkout">
      <div className="fr-track">
        <button onClick={back}>
          <ArrowLeft size={17} />
          返回選位
        </button>
        <span>
          <Timer size={17} />
          座位保留 {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </span>
      </div>
      <div className="fr-check-grid">
        <section>
          <h1>加購餐飲</h1>
          <p>可直接付款，餐點憑電子票在販賣部領取。</p>
          {snacks.map((s, i) => (
            <div key={s.name} className="fr-snack">
              <img src={concessions[i]} className="fr-treat" alt="" />
              <div>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                <b>{dollars(s.price)}</b>
              </div>
              <div className="fr-qty">
                <button
                  aria-label={'減少' + s.name}
                  onClick={() => change(i, draft.food[i] - 1)}
                  disabled={draft.food[i] === 0}
                >
                  <Minus size={16} />
                </button>
                <span>{draft.food[i]}</span>
                <button
                  aria-label={'增加' + s.name}
                  onClick={() => change(i, draft.food[i] + 1)}
                  disabled={draft.food[i] >= 6}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
          <h2>付款方式</h2>
          <div className="fr-pay-method">
            {payments.map((m, i) => (
              <button
                key={m}
                aria-pressed={m === method}
                onClick={() => {
                  setMethod(m)
                  setMessage('')
                }}
              >
                {i === 0 ? <CreditCard size={20} /> : <Smartphone size={20} />}
                {m}
                {m === method && <Check size={17} />}
              </button>
            ))}
          </div>
          <label className="fr-sim">
            <input type="checkbox" checked={decline} onChange={(e) => setDecline(e.target.checked)} />
            模擬下一次付款失敗
          </label>
        </section>
        <aside className="fr-check-summary">
          <div className="fr-poster">
            <img src={film.still} alt={film.alt} />
            <div>
              <span>{film.english.toUpperCase()}</span>
              <h2>{film.title}</h2>
            </div>
          </div>
          <section>
            <p>
              台北中山館　{film.hall} 廳・{film.system}
            </p>
            <strong>
              {show.label} – {show.ends}
            </strong>
            <p>
              共 {draft.chosen.length} 張　・　{film.rating}
            </p>
            <hr />
            {items.map((i) => (
              <div className="fr-line" key={i.name}>
                <span>
                  {i.name} × {i.count}
                  {i.seats && <small>{i.seats.join('、')}</small>}
                </span>
                <b>{dollars(i.count * i.price)}</b>
              </div>
            ))}
            <hr />
            <div className="fr-line" aria-live="polite">
              合計<strong>{dollars(total)}</strong>
            </div>
            {draft.discounts > 0 && <p>優待票入場須出示有效學生證。</p>}
            {message && (
              <p className="fr-error" role="alert">
                {message}
              </p>
            )}
            <button className="fr-primary" onClick={submit}>
              {message ? '再次付款' : '確認付款'}
            </button>
            <small>模擬購票，不會實際扣款</small>
          </section>
        </aside>
      </div>
    </main>
  )
}
