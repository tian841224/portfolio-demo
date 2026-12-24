import { useEffect, useRef } from 'react'
import { ChevronRight, Printer, TicketCheck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { bill, dollars, findShow, type Ticket } from './programming'

export function Wallet({
  tickets,
  browse,
  open,
}: {
  tickets: Ticket[]
  browse: () => void
  open: (t: Ticket) => void
}) {
  if (!tickets.length)
    return (
      <main className="fr-empty">
        <TicketCheck size={38} />
        <h1>票夾還是空的</h1>
        <p>訂票後可在本分頁查看入場碼與退票紀錄。</p>
        <button className="fr-primary" onClick={browse}>
          挑一部電影
        </button>
      </main>
    )
  return (
    <main className="fr-wallet">
      <h1>我的票夾</h1>
      <p>本分頁的訂票與退票紀錄</p>
      {tickets.map((t) => {
        const show = findShow(t.show)!
        return (
          <button key={t.code} onClick={() => open(t)} data-refunded={t.refunded}>
            <img alt="" src={show.film.still} />
            <div>
              <small>{t.code}</small>
              <h2>{show.film.title}</h2>
              <span>
                {show.label}　・　{t.chosen.length} 張
              </span>
            </div>
            <b>
              {t.refunded ? '已退票' : '查看票券'}
              <ChevronRight size={16} />
            </b>
          </button>
        )
      })}
    </main>
  )
}

export function Receipt({
  ticket: t,
  cancel,
  wallet,
  rebook,
}: {
  ticket: Ticket
  cancel: () => void
  wallet: () => void
  rebook: () => void
}) {
  const result = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    result.current?.focus({ preventScroll: true })
  }, [t.code, t.refunded])
  const show = findShow(t.show)!
  const film = show.film
  const { items } = bill(show, t)
  return (
    <main className="fr-done">
      <h1 tabIndex={-1} ref={result}>
        <TicketCheck size={25} />
        {t.refunded ? '已退票' : '電子票券'}
      </h1>
      <div className="fr-ticket" data-refunded={t.refunded}>
        <div className="fr-poster">
          <img alt={film.alt} src={film.still} />
          <div>
            <span>{film.english.toUpperCase()}</span>
            <h2>{film.title}</h2>
            <p>
              {film.genre}　·　{film.minutes} 分鐘　·　{film.rating}
            </p>
          </div>
        </div>
        <dl>
          <div>
            <dt>影城</dt>
            <dd>
              台北中山館 · {film.hall} 廳 · {film.system}
            </dd>
          </div>
          <div>
            <dt>場次</dt>
            <dd>
              {show.label} – {show.ends}
            </dd>
          </div>
          <div>
            <dt>座位</dt>
            <dd>{t.chosen.join('、')}</dd>
          </div>
          {items.map((i) => (
            <div key={i.name}>
              <dt>
                {i.name} × {i.count}
                {i.seats && <small>{i.seats.join('、')}</small>}
              </dt>
              <dd>{dollars(i.count * i.price)}</dd>
            </div>
          ))}
          <div>
            <dt>
              {t.refunded ? '已全額退回' : '已付款'}・{t.method}
            </dt>
            <dd>{dollars(t.amount)}</dd>
          </div>
        </dl>
        <div className="fr-perf" />
        <div className="fr-stub">
          {!t.refunded && (
            <QRCodeSVG
              value={'FRAME-DEMO-' + t.code + '-' + t.show + '-' + t.chosen.join('-')}
              marginSize={3}
              size={110}
              title="展示用票券 QR Code"
            />
          )}
          <div>
            <b>{t.refunded ? '入場碼已失效' : t.food.some(Boolean) ? '入場及餐點領取碼' : '入場碼'}</b>
            <strong>{t.code}</strong>
            <span>模擬訂票，未扣款且無法入場</span>
          </div>
        </div>
      </div>
      <div className="fr-ticket-actions">
        <button onClick={wallet}>返回票夾</button>
        {t.refunded ? (
          <button onClick={rebook}>重新選位</button>
        ) : (
          <>
            <button onClick={() => window.print()}>
              <Printer size={16} />
              列印票券
            </button>
            <button onClick={cancel}>退票</button>
          </>
        )}
      </div>
    </main>
  )
}
