import {
  ArrowRight,
  ChevronRight,
  CornerUpRight,
  Printer,
  ReceiptText,
  Ticket,
  TrainFront,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { journeys, settlement, type Event } from './booking'
import {
  at,
  cost,
  count,
  departed,
  localTime,
  money,
  monthDay,
  seatType,
  stationCode,
  stops,
  today,
  weekday,
  type Train,
} from './timetable'
import { Back, Leg, Next, TicketFare } from './Travel'
import coast from './coast.svg'

export function Wallet({
  history,
  now,
  open,
  buy,
}: {
  history: Event[]
  now: number
  open: (e: Event) => void
  buy: () => void
}) {
  const all = journeys(history)
  const active = all
    .filter((e) => e.kind !== '退票' && !departed(e.ticket.legs[0], now))
    .sort(
      (a, b) =>
        a.ticket.search.day.localeCompare(b.ticket.search.day) ||
        a.ticket.legs[0].departure - b.ticket.legs[0].departure,
    )
  const past = all.filter((e) => !active.includes(e))
  const row = (e: Event) => {
    const t = e.ticket
    const out = t.legs[0]
    return (
      <button key={t.id} className="rp-trip" onClick={() => open(e)}>
        <div className="rp-day">
          <span>
            {out.day.slice(0, 4)}　週{weekday(out.day)}
          </span>
          <b>{monthDay(out.day)}</b>
        </div>
        <div>
          <strong>
            {stops[out.from]} {t.search.round ? '⇄' : '→'} {stops[out.to]}
          </strong>
          <small>
            MR{t.id}　{at(out.departure)} 出發　{count(t.search)} 人
          </small>
        </div>
        <span>
          {e.kind === '退票'
            ? '已退票'
            : departed(out, now)
              ? '已發車'
              : e.kind === '改票'
                ? '已改票'
                : '查看車票'}
        </span>
        <ChevronRight size={19} />
      </button>
    )
  }
  return (
    <main className="rp-wallet">
      <img className="rp-ticket-land" src={coast} alt="" />
      <div className="rp-path">
        <h1>我的車票</h1>
        <button className="rp-text" onClick={buy}>
          查詢新行程
          <ArrowRight size={17} />
        </button>
      </div>
      {!!active.length && (
        <>
          <h2>即將出發</h2>
          {active.map(row)}
        </>
      )}
      {!active.length && (
        <div className="rp-empty">
          <Ticket size={28} />
          <h2>{all.length ? '沒有即將出發的車票' : '目前沒有車票'}</h2>
          <Next action={buy}>選擇行程</Next>
        </div>
      )}
      {!!past.length && (
        <>
          <h2>歷史紀錄</h2>
          {past.map(row)}
        </>
      )}
      <small>展示版僅於本分頁保留車票與交易紀錄。</small>
    </main>
  )
}

export function Pass({ event: e, index }: { event: Event; index: number }) {
  const t = e.ticket
  const l = t.legs[index]
  return (
    <article className="rp-pass">
      <header>
        <TrainFront size={19} />
        <b>米徑 RAILPASS</b>
        <span>
          {index ? '回程' : '去程'}　{l.day.replaceAll('-', '/')}（{weekday(l.day)}）
        </span>
      </header>
      <div className="rp-destination">
        <strong>
          <small>{stationCode(l.from)}</small>
          {stops[l.from]}
          <b>{at(l.departure)}</b>
        </strong>
        <div>
          <b>
            {l.kind} {l.code}
          </b>
          <ArrowRight size={24} />
          <span>{l.arrival - l.departure} 分</span>
        </div>
        <strong>
          <small>{stationCode(l.to)}</small>
          {stops[l.to]}
          <b>{at(l.arrival)}</b>
        </strong>
      </div>
      <div className="rp-validation">
        <div>
          <p>03 車　{count(t.search)} 席</p>
          {l.seats.map((seat, i) => (
            <div key={seat}>
              <b>{seat}</b>　{i < t.search.adults ? '全票' : '兒童'}　{seatType(seat)}
            </div>
          ))}
        </div>
        {e.kind === '退票' ? (
          <strong>
            已退票
            <br />
            乘車碼失效
          </strong>
        ) : (
          <QRCodeSVG
            title={(index ? '回程' : '去程') + '展示用車票碼'}
            value={`RAILPASS-DEMO/MR${t.id}/${e.revision}/${l.day}/${l.code}/${stationCode(l.from)}-${stationCode(l.to)}/${l.seats.join('-')}`}
            size={103}
            fgColor="#0c3639"
            bgColor="transparent"
          />
        )}
      </div>
      <footer>
        <small>示範票，無法乘車</small>
        <b>{money(l.total)}</b>
      </footer>
    </article>
  )
}

function History({ history }: { history: Event[] }) {
  return (
    <section className="rp-history">
      <h2>
        <ReceiptText size={20} />
        票款紀錄
      </h2>
      {history.map((e) => (
        <details key={e.revision}>
          <summary>
            <span>
              {e.kind}　{monthDay(today(e.at))} {localTime(e.at)}
            </span>
            <b>{e.kind === '訂票' ? money(e.amount) : settlement(e.amount)}</b>
            <ChevronRight size={17} />
          </summary>
          <p>
            {e.payment}　・　第 {e.revision} 版
          </p>
          {e.ticket.legs.map((t, i) => (
            <div key={t.code}>
              <Leg t={t} index={i} />
              <span>03 車　{t.seats.join('、')}</span>
              <TicketFare query={e.ticket.search} train={t} />
            </div>
          ))}
        </details>
      ))}
      <div className="rp-sum">
        <span>實付總額</span>
        <b>{money(history.reduce((total, e) => total + e.amount, 0))}</b>
      </div>
    </section>
  )
}

type RecordProps = {
  event: Event
  history: Event[]
  now: number
  returning: boolean
  back: () => void
  change: () => void
  refund: () => void
  keep: () => void
  accept: () => void
  buy: () => void
  details: (t: Train) => void
}
export function TripRecord({
  event: e,
  history,
  now,
  returning,
  back,
  change,
  refund,
  keep,
  accept,
  buy,
  details,
}: RecordProps) {
  const t = e.ticket
  const refunded = e.kind === '退票'
  const started = departed(t.legs[0], now)
  const amount = cost(t.legs)
  if (returning && !refunded && !started)
    return (
      <main className="rp-refund">
        <Back action={keep}>回到車票</Back>
        <h1>退票明細</h1>
        <p>
          訂位編號 MR{t.id}　{count(t.search)} 人
        </p>
        {t.legs.map((l, i) => (
          <article key={l.code}>
            <Leg t={l} index={i} />
            <p>03 車　{l.seats.join('、')}</p>
            <TicketFare query={t.search} train={l} />
          </article>
        ))}
        <div className="rp-sum">
          <span>原付款方式退回</span>
          <b>{money(amount)}</b>
        </div>
        <p>免手續費。確認後將釋出以上所有座位，原乘車碼立即失效。</p>
        <div className="rp-tools">
          <button onClick={keep}>保留車票</button>
          <Next action={accept}>確認退票</Next>
        </div>
      </main>
    )
  return (
    <main className="rp-record">
      <div className="rp-path">
        <Back action={back}>返回票夾</Back>
        <h1>{refunded ? '已退票' : started ? '去程已發車' : e.kind === '改票' ? '改票完成' : '電子車票'}</h1>
        <span>訂位編號 MR{t.id}</span>
      </div>
      <div className="rp-columns">
        <div className="rp-passes" data-refunded={refunded}>
          {t.legs.map((leg, i) => (
            <section key={leg.code}>
              <Pass event={e} index={i} />
              {!refunded && (
                <button className="rp-text" onClick={() => details(leg)}>
                  {leg.kind} {leg.code} 停靠資訊
                  <ChevronRight size={16} />
                </button>
              )}
            </section>
          ))}
        </div>
        <aside>
          {refunded ? (
            <p className="rp-success" role="status">
              已退回 {money(amount)}，座位已釋出。
            </p>
          ) : (
            <>
              {started ? (
                <p>去程已發車，無法改票或退票。</p>
              ) : (
                <>
                  <p>去程發車前可整筆改票或退票。改票時多退少補，免收手續費。</p>
                  <div className="rp-tools">
                    <button onClick={change}>
                      <CornerUpRight size={18} />
                      改票
                    </button>
                    <button onClick={refund}>退票</button>
                  </div>
                </>
              )}
              <button className="rp-text" onClick={() => window.print()}>
                <Printer size={16} />
                列印車票
              </button>
            </>
          )}
          <History history={history.filter((old) => old.ticket.id === t.id)} />
          <Next action={buy}>再次查詢相同行程</Next>
        </aside>
      </div>
    </main>
  )
}
