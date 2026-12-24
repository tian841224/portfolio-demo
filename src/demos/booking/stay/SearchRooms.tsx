import { useRef } from 'react'
import { ArrowDown, ArrowRight, Minus, Plus } from 'lucide-react'
import { currency, shortDate, types } from '../../dashboard/tide/desk'
import type { Hotel, Stay } from '../../dashboard/tide/hotel'
import { deposit, nextDate, options, type Search } from './booking'
import { Dates, Period } from './Dates'
import { photos } from './photos'
import coast from './coast.webp'

export function SearchRooms({
  s,
  q,
  edit,
  update,
  book,
  back,
}: {
  s: Hotel
  q: Search
  edit?: Stay
  update: (q: Search) => void
  book: (room: number) => void
  back: () => void
}) {
  const ref = useRef<HTMLElement>(null)
  const all = [types[1], types[0], types[2]].map((type) => ({
    ...type,
    free: options(s, q, type.floor, edit),
  }))
  const span = q.to - q.from
  const count = all.filter((type) => type.free.length).length
  function jump() {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <>
      <section className="inn-hero">
        <figure>
          <img src={coast} alt="東海岸的山稜和太平洋礫灘" />
          <figcaption>
            臺東 ・ 東河<span>22°58′ N　121°18′ E</span>
          </figcaption>
        </figure>
        <div className="inn-search">
          {edit ? (
            <button className="inn-back" onClick={back}>
              ← 返回住宿單 #{edit.id}
            </button>
          ) : (
            <span className="inn-kicker">TIDE　/　DIRECT BOOKING</span>
          )}
          <h1>{edit ? '更改住宿安排' : '預訂客房'}</h1>
          <Dates s={s} q={q} edit={edit} apply={update} />
          <div className="inn-count">
            <span>入住人數</span>
            <button
              aria-label="減少人數"
              disabled={q.guests <= 1}
              onClick={() => update({ ...q, guests: q.guests - 1 })}
            >
              <Minus size={16} />
            </button>
            <b>{q.guests} 位</b>
            <button
              aria-label="增加人數"
              disabled={q.guests >= 4}
              onClick={() => update({ ...q, guests: q.guests + 1 })}
            >
              <Plus size={16} />
            </button>
          </div>
          <button className="inn-cta" onClick={jump}>
            查看房型與價格 <ArrowDown size={17} />
          </button>
        </div>
      </section>
      <section className="inn-results" tabIndex={-1} ref={ref} aria-label="客房查詢結果">
        <header>
          <h2>客房一覽</h2>
          <small aria-live="polite">
            <Period q={q} />　{count} 種房型可訂
          </small>
        </header>
        {edit && (
          <p>
            原訂　
            <Period q={edit} />
            。確認變更前會保留原房。
          </p>
        )}
        <div className="inn-rooms">
          {all.map(({ floor, name, capacity, beds, rate, free }) => {
            const pic = photos[floor],
              cost = rate * span,
              full = capacity < q.guests
            const alt = !free.length && !full ? nextDate(s, q, floor, edit) : undefined
            return (
              <article key={floor}>
                <img src={pic.src} alt={pic.alt} />
                <h3>
                  {name}
                  <small>
                    {full
                      ? '人數超出上限'
                      : free.length
                        ? '尚餘 ' + free.length + ' 間'
                        : '這段日期已滿'}
                  </small>
                </h3>
                <p>
                  {beds}　·　最多 {capacity} 位　·　{pic.size} m²
                </p>
                <p className="inn-atmos">{pic.detail}</p>
                <div className="inn-rate">
                  <b>{currency(cost)}</b> / {span} 晚含稅
                </div>
                <p>
                  每晚 {currency(rate)}　·　訂金 {currency(deposit(cost))}
                </p>
                {free.length ? (
                  <button className="inn-cta" onClick={() => book(free[0].no)}>
                    {edit ? '選擇' : '預訂'}
                    {name} <ArrowRight size={17} />
                  </button>
                ) : alt ? (
                  <button className="inn-alt" onClick={() => update(alt)}>
                    改查 {shortDate(alt.from)} – {shortDate(alt.to)} <ArrowRight size={16} />
                  </button>
                ) : (
                  <div className="inn-note">{full ? '請選露台家庭房' : '請縮短住宿晚數再查詢'}</div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}
