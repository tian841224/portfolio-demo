import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { currency, roomByNo } from '../../dashboard/tide/desk'
import { guests, notes, type Booking, type Stay } from '../../dashboard/tide/hotel'
import { type proposal } from './booking'
import { Period } from './Dates'
import { photos } from './photos'

export type Draft = Pick<Booking, 'name' | 'note'>
type Props = {
  data: Booking
  edit?: Stay
  price: ReturnType<typeof proposal>
  onDraft: (draft: Draft) => void
  back: () => void
  confirm: (declined: boolean) => void
  error: string
}
export function Review({ data, edit, price, onDraft, back, confirm, error }: Props) {
  const [decline, change] = useState(false)
  const retry = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (error) retry.current?.scrollIntoView?.({ block: 'nearest' })
  }, [error])
  const room = roomByNo(data.room),
    pic = photos[room.floor]
  const { net, collect, cost, due, excess, extras, unchanged } = price
  return (
    <>
      <button className="inn-back" onClick={back}>
        <ArrowLeft size={16} /> 修改日期與房型
      </button>
      <section className="inn-two">
        <div className="inn-cover">
          <img src={pic.src} alt={pic.alt} />
          <h2>{room.name}</h2>
          <p>
            {room.beds}　·　最多 {room.capacity} 位　·　{pic.size}&nbsp;m²
          </p>
          <p>入住日 15:00 後入住，退房日 11:00 前退房。</p>
          {edit && (
            <p>
              原訂 {roomByNo(edit.room).name} <Period q={edit} />
            </p>
          )}
        </div>
        <form
          className="inn-sheet"
          onSubmit={(e) => {
            e.preventDefault()
            confirm(decline)
            change(false)
          }}
        >
          <span className="inn-kicker">{edit ? 'CHANGE　/　#' + edit.id : 'CHECKOUT　/　2026'}</span>
          <h1>{edit ? '確認變更' : '核對訂房'}</h1>
          <h3>
            <Period q={data} />
          </h3>
          <div className="inn-selects">
            <label>
              示範旅客
              <select
                disabled={!!edit}
                value={data.name}
                onChange={(e) => onDraft({ name: e.target.value, note: data.note })}
              >
                {guests.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              入住需求
              <select
                value={data.note}
                onChange={(e) => onDraft({ name: data.name, note: e.target.value })}
              >
                {notes.map((note) => (
                  <option key={note} value={note}>
                    {note || '無特殊需求'}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl>
            <div>
              <dt>
                {currency(room.rate)} × {data.to - data.from} 晚含稅
              </dt>
              <dd>{currency(cost)}</dd>
            </div>
            {!!extras && (
              <div>
                <dt>櫃檯加購</dt>
                <dd>{currency(extras)}</dd>
              </div>
            )}
            {!!net && (
              <div>
                <dt>已付金額</dt>
                <dd>{currency(net)}</dd>
              </div>
            )}
            <div>
              <dt>到店餘額</dt>
              <dd>{currency(due)}</dd>
            </div>
            <div className="inn-total">
              <dt>{excess ? '原路退回' : edit ? '本次補付' : '本次訂金 30%'}</dt>
              <dd>{currency(excess || collect)}</dd>
            </div>
          </dl>
          {collect > 0 && (
            <label>
              付款方式
              <select
                value={decline ? 'decline' : 'approve'}
                onChange={(e) => change(e.target.value === 'decline')}
              >
                <option value="approve">示範信用卡 · 正常授權</option>
                <option value="decline">示範信用卡 · 模擬授權失敗</option>
              </select>
            </label>
          )}
          <p className="inn-help">
            示範交易。預收 30%，入住前取消全額退。
            {edit ? '保留已付款項，超出新總額的部分依原方式退回。' : ''}
          </p>
          {error && (
            <p className="inn-error" role="alert">
              {error}
            </p>
          )}
          {unchanged && <p className="inn-help">修改日期、房型、人數或需求後就能確認變更。</p>}
          <button ref={retry} className="inn-cta" disabled={!!unchanged}>
            {error && collect ? '重新付款' : edit ? '確認變更' : '支付訂金並訂房'}
            {collect > 0 ? '　' + currency(collect) : ''}
          </button>
        </form>
      </section>
    </>
  )
}
