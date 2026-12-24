import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, CreditCard, MoveUp, Smartphone, X } from 'lucide-react'
import { automatic, settlement, type Event, type Pick } from './booking'
import {
  at,
  cost,
  count,
  money,
  monthDay,
  preferences,
  seatMap,
  seatType,
  stops,
  together,
  weekday,
  type Search,
  type Train,
} from './timetable'

export function Next({
  children,
  disabled = false,
  action,
}: {
  children: ReactNode
  disabled?: boolean
  action: () => void
}) {
  return (
    <button className="rp-next" disabled={disabled} onClick={action}>
      {children}
      <ArrowRight size={18} />
    </button>
  )
}
export function Back({ children, action }: { children: ReactNode; action: () => void }) {
  return (
    <button className="rp-back" onClick={action}>
      <ArrowLeft size={17} />
      {children}
    </button>
  )
}
export function Leg({ t, index }: { t: Train; index: number }) {
  return (
    <div className="rp-leg">
      <span>
        {index ? '回程' : '去程'}　{monthDay(t.day)}（{weekday(t.day)}）　{t.kind} {t.code}
      </span>
      <div>
        <strong>
          {stops[t.from]} <b>{at(t.departure)}</b>
        </strong>
        <ArrowRight size={21} />
        <strong>
          {stops[t.to]} <b>{at(t.arrival)}</b>
        </strong>
      </div>
    </div>
  )
}
export function TicketFare({ query: q, train: t }: { query: Search; train: Train }) {
  return (
    <div className="rp-fare">
      <div>
        全票 {money(t.fare)} × {q.adults}
        <span>{money(t.fare * q.adults)}</span>
      </div>
      {!!q.children && (
        <div>
          兒童 {money(t.fare / 2)} × {q.children}
          <span>{money((t.fare * q.children) / 2)}</span>
        </div>
      )}
    </div>
  )
}

type SeatProps = {
  query: Search
  trains: Train[]
  picks: Pick[]
  index: number
  set: (next: Pick) => void
  step: (index: number) => void
  back: () => void
  next: () => void
}
export function SeatChoice({ query: q, trains, picks, index, set, step, back, next }: SeatProps) {
  const t = trains[index]
  const pick = picks[index]
  const selected = pick.seats
  const n = count(q)
  const full = selected.length === n
  const [target, setTarget] = useState(0)
  const advance = index === 0 && trains.length === 2
  const togetherPossible = together(automatic(t, q).seats)
  function choose(id: string) {
    const seats = [...pick.seats]
    if (seats.includes(id)) {
      seats.splice(seats.indexOf(id), 1)
      setTarget(seats.length)
    } else if (seats.length < n) {
      seats.push(id)
      setTarget(seats.length % n)
    } else {
      seats[target] = id
      setTarget((target + 1) % n)
    }
    set({ ...pick, seats, preference: '自選' })
  }
  return (
    <main className="rp-choice">
      <div className="rp-path">
        <Back action={back}>重選班次</Back>
        <h1>選擇座位</h1>
        {trains.length === 2 && (
          <div className="rp-switch">
            {['去程', '回程'].map((title, i) => (
              <button key={title} aria-pressed={index === i} onClick={() => step(i)}>
                {title}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="rp-arrange">
        <section className="rp-pref">
          <Leg t={t} index={index} />
          <h2>座位偏好</h2>
          <div className="rp-switch">
            {preferences.map((pref) => (
              <button
                key={pref}
                aria-pressed={pick.preference === pref}
                onClick={() => {
                  set(automatic(t, q, pref))
                  setTarget(0)
                }}
              >
                {pref}
              </button>
            ))}
          </div>
          {!togetherPossible && <p className="rp-warning">本班只剩散座，可重選班次。</p>}
          {pick.preference !== '自選' &&
            pick.preference !== preferences[0] &&
            selected.some((id) => seatType(id) !== pick.preference) && (
              <p className="rp-warning">{pick.preference}座位不足，部分旅客已改配其他座位。</p>
            )}
        </section>
        <section className="rp-carriage" aria-label="03 車座位圖">
          <div className="rp-heading">
            <b>03 車</b>
            <span className="rp-target" role="status">
              {full ? '換位' : '選位'}　{target < q.adults ? '全票' : '兒童'}{' '}
              {target < q.adults ? target + 1 : target - q.adults + 1}
            </span>
            <span>
              <MoveUp size={15} />
              行車方向
            </span>
          </div>
          <div className="rp-car">
            <div className="rp-letters">
              <span>A</span>
              <span>B</span>
              <span>C</span>
              <span>D</span>
            </div>
            {[0, 1, 2, 3, 4].map((row) => (
              <div className="rp-row" key={row}>
                <b>0{row + 1}</b>
                {seatMap.slice(row * 4, row * 4 + 4).map((id) => {
                  const active = selected.includes(id)
                  const busy = !t.seats.includes(id)
                  return (
                    <button
                      key={id}
                      disabled={busy}
                      aria-label={id + ' ' + seatType(id) + (busy ? ' 已售' : '')}
                      aria-pressed={active}
                      onClick={() => choose(id)}
                    >
                      {busy ? <X size={14} /> : id}
                      {active && <Check size={13} strokeWidth={3} />}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="rp-key">
            <span>可選</span>
            <span>
              <Check size={14} />
              已選
            </span>
            <span>
              <X size={14} />
              已售
            </span>
          </div>
        </section>
        <section className="rp-party">
          <h2>
            03 車　已選 {selected.length} / {n} 席
          </h2>
          <div aria-live="polite">
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                disabled={!full}
                aria-pressed={full && target === i}
                onClick={() => setTarget(i)}
              >
                <span>
                  {i < q.adults ? '全票' : '兒童'} {i < q.adults ? i + 1 : i - q.adults + 1}
                </span>
                <b>{selected[i] || '待選'}</b>
                <span>{selected[i] && seatType(selected[i])}</span>
              </button>
            ))}
          </div>
          <p>
            {full
              ? '點選旅客，再點車廂空位換座。點已選座位可移除。'
              : '在車廂圖選滿 ' + n + ' 席，或用偏好自動配位。'}
          </p>
          {full && !together(selected) && togetherPossible && <p className="rp-warning">目前座位不相鄰。</p>}
          <div className="rp-sum">
            <span>{index ? '回程' : '去程'}小計</span>
            <b>{money(t.total)}</b>
          </div>
          <Next
            action={advance ? () => step(1) : next}
            disabled={!full || (!advance && picks.some((p) => p.seats.length !== n))}
          >
            {advance ? '選擇回程座位' : '確認行程'}
          </Next>
          {index === 1 && picks[0].seats.length < n && (
            <button className="rp-text" onClick={() => step(0)}>
              去程座位尚未選足，返回選位
            </button>
          )}
        </section>
      </div>
    </main>
  )
}
type ReviewProps = {
  query: Search
  legs: Train[]
  original?: Event
  back: (index: number) => void
  confirm: (payment: string) => void
}
export function Review({ query: q, legs, original, back, confirm }: ReviewProps) {
  const total = cost(legs)
  const diff = total - cost(original?.ticket.legs ?? [])
  const [pay, method] = useState('示範信用卡')
  const [declined, fail] = useState(false)
  const [retry, again] = useState(false)
  const [accept, setAccept] = useState(false)
  const split = legs.some((l) => !together(l.seats))
  return (
    <main className="rp-review">
      <div className="rp-path">
        <Back action={() => back(legs.length - 1)}>返回選位</Back>
        <h1>{original ? '確認改票明細' : '確認行程'}</h1>
      </div>
      <div className="rp-columns">
        <section className="rp-summary">
          {legs.map((leg, i) => (
            <article key={leg.code}>
              <Leg t={leg} index={i} />
              <div className="rp-assignment">
                03 車　{leg.seats.join('、')}
                <button onClick={() => back(i)}>
                  更換座位
                  <ChevronRight size={15} />
                </button>
              </div>
              {!together(leg.seats) && <p className="rp-warning">此段座位不相鄰。</p>}
              <TicketFare query={q} train={leg} />
            </article>
          ))}
          {original && (
            <details open>
              <summary>原車票　MR{original.ticket.id}</summary>
              {original.ticket.legs.map((l, i) => (
                <Leg key={l.code} index={i} t={l} />
              ))}
            </details>
          )}
        </section>
        <section className="rp-payment">
          <h2>票價明細</h2>
          <div className="rp-fare">
            {legs.map((l, i) => (
              <div key={i}>
                {i ? '回程' : '去程'} × {count(q)} 人<span>{money(l.total)}</span>
              </div>
            ))}
            {original && (
              <>
                <div>
                  新票總額<span>{money(total)}</span>
                </div>
                <div>
                  原票抵扣<span>− {money(cost(original.ticket.legs))}</span>
                </div>
              </>
            )}
          </div>
          <div className="rp-sum">
            <span>{original ? '改票差額' : '應付總額'}</span>
            <b>{original ? settlement(diff) : money(total)}</b>
          </div>
          {diff > 0 ? (
            <>
              <h2>付款方式</h2>
              <div className="rp-payments">
                {['示範信用卡', '行動支付'].map((label, i) => (
                  <button key={i} aria-pressed={pay === label} onClick={() => method(label)}>
                    {i ? <Smartphone size={17} /> : <CreditCard size={17} />}
                    {label}
                  </button>
                ))}
              </div>
              <label>
                <input type="checkbox" checked={declined} onChange={() => fail(!declined)} />
                模擬付款失敗
              </label>
              {retry && (
                <p className="rp-warning" role="alert">
                  付款未通過，尚未扣款。請再試一次。
                </p>
              )}
            </>
          ) : (
            diff < 0 && <p>差額將退回原付款方式。</p>
          )}
          {split && (
            <label className="rp-warning">
              <input type="checkbox" checked={accept} onChange={() => setAccept(!accept)} />
              我接受分開座位
            </label>
          )}
          <Next
            action={() => {
              if (declined) {
                fail(false)
                again(true)
                return
              }
              confirm(diff > 0 ? pay : diff < 0 ? '原路退回' : '無差額')
            }}
            disabled={split && !accept}
          >
            {original ? '確認改票' : retry ? '再次付款' : '模擬購票'}
          </Next>
          <p>展示版不會扣款。去程出發前可整筆改票或退票。</p>
        </section>
      </div>
    </main>
  )
}
