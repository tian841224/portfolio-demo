import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import { currency, lastNight, labels, roomByNo, shortDate } from '../../dashboard/tide/desk'
import {
  balance,
  methods,
  paid,
  rent,
  segments,
  tender,
  total,
  type Hotel,
  type Stay,
} from '../../dashboard/tide/hotel'
import { Dialog, Period } from './Dates'
import { photos } from './photos'

export function History({
  s,
  show,
  search,
}: {
  s: Hotel
  show: (id: number) => void
  search: () => void
}) {
  const all = s.visits.filter((v) => v.direct).reverse()
  return (
    <section className="inn-history">
      <span className="inn-kicker">STAYS　/　2026</span>
      <h1>我的訂房</h1>
      <p>
        {all.length ? '本分頁的官網直訂紀錄' : '這個分頁還沒有官網訂房。'}
        {all.length > 0 && s.day <= lastNight && (
          <button className="inn-rebook" onClick={search}>
            再訂一間
          </button>
        )}
      </p>
      {!all.length && (
        <button className="inn-cta" onClick={search}>
          查詢空房
        </button>
      )}
      {all.map((t) => {
        const room = roomByNo(t.room)
        return (
          <button key={t.id} className="inn-record" onClick={() => show(t.id)}>
            <img src={photos[room.floor].src} alt="" />
            <span>
              <small>
                #{t.id}　·　{t.name}
              </small>
              <strong>{room.name}</strong>
              <Period q={t} />
            </span>
            <span>
              <b>{labels[t.state]}</b>
              {currency(total(t))}
            </span>
            <ChevronRight size={19} />
          </button>
        )
      })}
    </section>
  )
}

export function Trip({
  stay: t,
  back,
  cancel,
  edit,
}: {
  stay: Stay
  back: () => void
  cancel: () => void
  edit: () => void
}) {
  const location = useLocation()
  const [ask, confirm] = useState(false)
  const room = roomByNo(t.room),
    pic = photos[room.floor]
  const cancelled = t.state === 'cancelled'
  const due = balance(t)
  return (
    <>
      <button className="inn-back" onClick={back}>
        <ArrowLeft size={16} /> 我的訂房
      </button>
      <section className="inn-two inn-trip">
        <div className="inn-cover">
          <img src={pic.src} alt={pic.alt} />
          <h2>{room.name}</h2>
          <p>
            {room.beds}　·　{t.room} 房　·　{t.guests} 位
          </p>
          <p>入住日 15:00 後入住，退房日 11:00 前退房。</p>
        </div>
        <div className="inn-sheet">
          <span className="inn-kicker">住宿單　#{t.id}</span>
          <h1>{labels[t.state]}</h1>
          <h3>
            <Period q={t} />
          </h3>
          <p>
            {t.name}　／　{t.note || '無特殊需求'}
          </p>
          <Link
            className="inn-cta"
            to={'/demos/dashboard/tide?view=front&stay=' + t.id}
            state={location.state}
          >
            從櫃檯查看 #{t.id}
            <ArrowUpRight size={18} />
          </Link>
          {t.state === 'booked' && (
            <div className="inn-actions">
              <button onClick={edit}>更改訂房</button>
              <button onClick={() => confirm(true)}>取消訂房</button>
            </div>
          )}
          {t.state === 'in' && <p>已辦理入住，換房與結帳請洽櫃檯。</p>}
          <dl>
            {!cancelled && (
              <>
                {segments(t).map((p) => (
                  <div key={p.from}>
                    <dt>
                      {roomByNo(p.room).name} × {p.to - p.from} 晚
                    </dt>
                    <dd>{currency((p.to - p.from) * roomByNo(p.room).rate)}</dd>
                  </div>
                ))}
                {total(t) !== rent(t) && (
                  <div>
                    <dt>加購合計</dt>
                    <dd>{currency(total(t) - rent(t))}</dd>
                  </div>
                )}
              </>
            )}
            <div>
              <dt>{cancelled ? '取消後總額' : '住宿總額'}</dt>
              <dd>{currency(total(t))}</dd>
            </div>
            <div>
              <dt>已付金額</dt>
              <dd>{currency(paid(t))}</dd>
            </div>
            <div className="inn-total">
              <dt>{due < 0 ? '應退金額' : '待付餘額'}</dt>
              <dd>{currency(Math.abs(due))}</dd>
            </div>
          </dl>
          <details open>
            <summary>付款與加購明細</summary>
            <dl>
              {t.entries.map((r, i) => (
                <div key={i}>
                  <dt>
                    {shortDate(r.day)}　{r.method}
                    {r.label}
                  </dt>
                  <dd>{currency(r.method ? -r.amount : r.amount)}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </section>
      {ask && (
        <Dialog title={'取消住宿單 #' + t.id} close={() => confirm(false)}>
          <h3>{room.name}</h3>
          <p>
            <Period q={t} />
          </p>
          <p>取消後會立即釋出房間與加購，並原路退還已付金額。此動作無法復原。</p>
          <dl>
            {methods
              .filter((m) => tender(t, m) > 0)
              .map((m) => (
                <div key={m}>
                  <dt>{m}退款</dt>
                  <dd>{currency(tender(t, m))}</dd>
                </div>
              ))}
          </dl>
          <button
            className="inn-cta"
            onClick={() => {
              confirm(false)
              cancel()
            }}
          >
            確認取消訂房
          </button>
          <button className="inn-alt" onClick={() => confirm(false)}>
            保留原訂房
          </button>
        </Dialog>
      )}
    </>
  )
}
