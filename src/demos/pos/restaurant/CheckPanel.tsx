import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  ChevronLeft,
  CookingPot,
  MoveRight,
  Plus,
  Send,
  Split,
  Trash2,
  Users,
} from 'lucide-react'
import { cost, description, money, totals } from '../../../features/pos'
import { Photo, Stepper } from '../Common'
import { current, turns } from './reservations'
import { seats } from './menu'
import { all, courses, forSeat, seatName, split, status, type Check, type Dish } from './service'
import type { Desk, WithCheck } from './RestaurantPage'

function DishRow({ desk, line }: { desk: WithCheck; line: Dish }) {
  const { order, batches, r, ops } = desk
  const stage = status(line, batches, ops.prepared)
  return (
    <li className="sm-line">
      <Photo item={line.item} />
      <div>
        <strong>{line.item.name}</strong>
        <small>
          {description(line)} · {seatName(line.seat)}
        </small>
        <span>
          {line.batch ? (
            <small data-done={stage === '已出餐'}>
              {stage}　× {line.qty}
            </small>
          ) : (
            <>
              <button onClick={() => desk.edit(line.item, line)}>修改</button>
              <Stepper
                name={line.item.name}
                qty={line.qty}
                min={order.parts && order.lines.length === 1 ? 1 : 0}
                max={99}
                onChange={(qty) => r.change({ ...line, qty }, line)}
              />
            </>
          )}
        </span>
      </div>
      <b>{money(cost(line))}</b>
    </li>
  )
}
export function CheckPanel({ desk }: { desk: Desk }) {
  const { r, order, go, view, batches, ops } = desk
  const next = turns(desk.reception).find((b) => b.table === r.active)
  const soon = current(desk.reception).some((b) => b.table === r.active)
  const paid = order && r.history.filter((h) => h.ticket.number.startsWith(order.number + '-'))
  const sent = order?.lines.filter((l) => l.batch).length || 0
  const ready = order?.lines.filter((l) => status(l, batches, ops.prepared) === '已出餐').length || 0
  const count = order?.lines.length || 0
  return (
    <aside className="sm-check" aria-label="目前訂單">
      <header>
        {view === 'bill' && (
          <button onClick={() => go('floor')} aria-label="返回桌位">
            <ChevronLeft size={21} />
          </button>
        )}
        <h2>{r.active} 桌</h2>
        <span>{order ? '#' + order.number : seats(r.active) + ' 人座'}</span>
        {order && (
          <button
            aria-label="取消開桌"
            disabled={!!sent || !!order.parts || !r.access.can('cancel')}
            onClick={() => r.show({ name: 'clear' })}
          >
            <Trash2 size={18} />
          </button>
        )}
      </header>
      {!order ? (
        <div className="sm-empty">
          <Users size={36} />
          <h3>
            {next
              ? next.time + '　' + next.name + ' · ' + next.guests + ' 位 · ' + next.status
              : '尚未開桌'}
          </h3>
          {next && !soon && <p>本輪可開桌，請於下一場前結清。</p>}
          {next && (
            <button disabled={!r.access.can('booking')} onClick={() => desk.admin('bookings')}>
              查看訂位
              <ArrowRight size={16} />
            </button>
          )}
          <button className="pos-primary" onClick={() => r.show({ name: 'guests' })}>
            開桌
          </button>
        </div>
      ) : (
        <>
          <div className="sm-guest">
            <button onClick={() => r.show({ name: 'guests' })}>
              <Users size={15} />
              {order.guests} 人
            </button>
            <button onClick={() => desk.move()}>
              <MoveRight size={16} />
              轉桌
            </button>
            <button onClick={() => go('menu')}>
              <Plus size={15} />
              加點餐點
            </button>
          </div>
          <div className="sm-lines">
            {!count && (
              <div className="sm-empty">
                <BookOpen size={29} />
                <p>尚未點餐</p>
                <button onClick={() => go('menu')}>
                  打開菜單
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
            {courses.map((c) => {
              const rows = order.lines.filter((l) => l.course === c)
              const waiting = rows.some((l) => !l.batch)
              if (!rows.length) return null
              return (
                <section key={c}>
                  <h3>
                    {c}
                    {waiting && (
                      <button onClick={() => desk.send(c)}>
                        <Send size={13} />
                        送出{c}
                      </button>
                    )}
                  </h3>
                  <ul>
                    {rows.map((l) => (
                      <DishRow key={order.lines.indexOf(l)} line={l} desk={desk as WithCheck} />
                    ))}
                  </ul>
                </section>
              )
            })}
            {paid?.map((p) => (
              <button
                key={p.ticket.number}
                className="sm-paid"
                onClick={() => r.show({ name: 'receipt', receipt: p })}
              >
                <CheckCircle size={15} />
                已收 #{p.ticket.number}　{money(totals(p.ticket).total)}
              </button>
            ))}
          </div>
          {sent > 0 && (
            <button className="sm-stage" onClick={() => go('kitchen')}>
              <CookingPot size={15} />
              已出餐 {ready} / {sent} 項　查看內場 <ArrowRight size={15} />
            </button>
          )}
          <div className="sm-sum">
            <div>
              <button
                disabled={!count || !r.access.can('discount') || !!order.parts}
                onClick={() => r.show({ name: 'discount' })}
              >
                折扣{order.discount ? ' ' + order.discount + '%' : ''}
              </button>
              <button onClick={() => r.show({ name: 'note' })}>{order.note ? '已備註' : '備註'}</button>
              <span>{order.parts ? '未收' : '合計'}</span>
              <strong>NT{money(totals(order).total)}</strong>
            </div>
            {count > sent && <small>收款時一併送出未送的餐點。</small>}
            <div className="sm-pay">
              <button disabled={!count} onClick={() => go('split')}>
                <Split size={17} />
                分帳
              </button>
              <button
                className="pos-primary"
                disabled={!count}
                onClick={() => r.show({ name: 'payment' })}
              >
                結帳
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
  )
}

export function PaymentSplit({
  desk,
  qty,
  change,
}: {
  desk: WithCheck
  qty: number[]
  change: (n: number[]) => void
}) {
  const { order, r, go } = desk
  const size = order.guests ?? 1
  const selected = qty.some((n) => n > 0) ? split(order, qty) : undefined
  const check = selected?.due
  const unpaid = selected?.remaining
  const current = totals(order).total
  const before = check ? totals(check).total : 0
  const rest = unpaid ? totals(unpaid).total : current - before
  return (
    <main className="sm-split">
      <section>
        <div className="sm-caption">
          <button onClick={() => go('bill')}>
            <ChevronLeft size={18} />
            {r.active} 桌
          </button>
          <h1>依席分帳</h1>
          <span>#{order.number}</span>
        </div>
        <div className="sm-seat-pick">
          {Array.from({ length: size + 1 }, (_, i) => i).map((seat) => (
            <button
              key={seat}
              disabled={!order.lines.some((l) => l.seat === seat)}
              onClick={() => change(forSeat(order, seat))}
            >
              {seatName(seat)}
            </button>
          ))}
        </div>
        <div className="sm-choose">
          <button onClick={() => change(all(order))}>全選</button>
          <button onClick={() => change(all(order).map(() => 0))}>清除選擇</button>
        </div>
        {order.lines.map((line, i) => {
          const set = (n: number) => change(qty.map((x, index) => (i === index ? n : x)))
          return (
            <div className="sm-split-row" key={i}>
              <label>
                <input
                  type="checkbox"
                  checked={qty[i] > 0}
                  onChange={() => set(qty[i] > 0 ? 0 : line.qty)}
                />
                <Photo item={line.item} />
                <span>
                  {line.item.name}{' '}
                  <small>
                    {seatName(line.seat)}　{description(line)}　剩 {line.qty} 份
                  </small>
                </span>
              </label>
              <Stepper name={'分帳' + line.item.name} qty={qty[i]} max={line.qty} onChange={set} />
              <b>{money(cost({ ...line, qty: qty[i] }))}</b>
            </div>
          )
        })}
      </section>
      <aside>
        <h2>本次分帳</h2>
        <p>
          整桌未收 <b>{money(current)}</b>
        </p>
        {check && check.discount > 0 && (
          <p>
            折扣 {check.discount}% <b>−{money(totals(check).saving)}</b>
          </p>
        )}
        {check?.rounding && <p>以上折扣已含四捨五入尾差 {money(Math.abs(check.rounding))}</p>}
        <p>
          收款後剩餘 <b>{money(rest)}</b>
        </p>
        <div>
          本次應收 <strong>NT{money(before)}</strong>
        </div>
        <small>
          {!before
            ? '選擇席次，或逐項調整本次結帳份數。'
            : rest
              ? '僅結清所選餐點，其餘款項繼續留在原桌。'
              : '全數收清後將釋出桌位。'}
        </small>
        <button disabled={!before} className="pos-primary" onClick={() => r.show({ name: 'payment' })}>
          前往收款 <ArrowRight size={18} />
        </button>
      </aside>
    </main>
  )
}
