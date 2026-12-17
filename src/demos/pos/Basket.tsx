import { ArrowRight, ChevronDown, ChevronUp, ClipboardList, PencilLine, Plus, ShoppingBag, Tags, Trash2, UsersRound, Pause } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { cost, description, money, totals } from '../../features/pos.ts'
import { Modal, Photo, Stepper } from './Common.tsx'
import type { Register } from './useRegister.ts'

type Props = { r: Register, menu?: () => void, capacity?: number }

function TicketContent({ r, menu, capacity }: Props) {
  const { order, kind, show } = r
  const lines = useRef<HTMLDivElement>(null)
  const length = order?.lines.length ?? 0
  const previous = useRef({ length, id: order?.number })
  useEffect(() => {
    if (lines.current) {
      if (previous.current.id !== order?.number) lines.current.scrollTop = 0
      else if (previous.current.length < length) lines.current.scrollTop = lines.current.scrollHeight
    }
    previous.current = { length, id: order?.number }
  }, [length, order?.number])
  if (!order) return <div className="pos-empty">
    <UsersRound size={38} /><h2>{r.active} 桌</h2>{capacity} 人座，尚未開桌
    <button className="pos-primary" onClick={() => show({ name: 'guests' })}>開桌</button>
  </div>
  const { subtotal, saving, total, count } = totals(order)
  const dining = kind === 'restaurant'
  return <>
    <div className="ticket-head">
      <h2>{dining ? r.active + ' 桌' : kind === 'cafe' ? '本次訂單' : '銷售明細'}</h2>
      <span>#{order.number}</span>
      <button className="pos-icon" aria-label={dining ? '取消開桌' : '清空訂單'} disabled={!r.access.can('cancel') || (!dining && !count)}
        onClick={() => show({ name: 'clear' })}><Trash2 size={18} /></button>
    </div>
    {kind === 'cafe' && <div className="ticket-service">
      {['內用', '外帶'].map(service => <button key={service} aria-pressed={service === order.service} onClick={() => r.update({ service })}>{service}</button>)}
    </div>}
    {dining && <div className="ticket-guests">
      <button onClick={() => show({ name: 'guests' })}><UsersRound size={16} />{order.guests} 人 <ChevronDown size={14} /></button>
      <button onClick={menu}><Plus size={17} />加點餐點</button>
    </div>}
    <div className="ticket-lines" ref={lines}>
      {!count && <div className="pos-empty"><ShoppingBag size={34} />{dining ? '點選「加點餐點」開始點餐' : '選擇商品加入訂單'}</div>}
      {order.lines.map(entry => {
        const { item, variant, qty, extra } = entry
        return <div className="ticket-line" key={[item.photo, item.price, variant, extra].join('-')}>
          <button className="ticket-detail" aria-label={'編輯' + item.name + ' ' + description(entry)}
            onClick={() => show({ name: 'options', item, previous: entry })}>
            <Photo item={item} /><span><b>{item.name}</b><small>{description(entry)}</small></span>
          </button>
          <b>{money(cost(entry))}</b>
          <Stepper name={item.name} qty={qty} max={r.left(item, variant, entry)} onChange={n => r.change({ ...entry, qty: n }, entry)} />
        </div>
      })}
    </div>
    <div className="ticket-actions">
      <button disabled={!count||!r.access.can('discount')} onClick={() => show({ name: 'discount' })} aria-pressed={!!saving}><Tags size={17} />折扣</button>
      <button disabled={!count} onClick={() => show({ name: 'note' })} aria-pressed={!!order.note}><PencilLine size={16} />備註</button>
      {!dining && <button disabled={!count} onClick={() => r.leaveCurrent(true)}><Pause size={16} />暫存</button>}
    </div>
    {order.note && <button className="ticket-note" onClick={() => show({ name: 'note' })}>{order.note}</button>}
    <div className="ticket-summary">
      <div>小計（{count} 件）<b>{money(subtotal)}</b></div>
      <div>折扣{saving > 0 && ' ' + order.discount + '%'}<b>{saving > 0 && '−'}{money(saving)}</b></div>
      <div>合計<strong>NT{money(total)}</strong></div>
    </div>
    <button className="pos-primary ticket-pay" disabled={!count} onClick={() => show({ name: 'payment' })}>
      {kind === 'retail' ? '前往收款' : '結帳'} <ArrowRight size={21} />
    </button>
  </>
}

export function Basket(props: Props) {
  const { r } = props
  const summary = r.order && totals(r.order)
  const close = () => r.openBasket(false)
  useEffect(() => {
    const mq = window.matchMedia?.('(min-width: 901px)')
    const onResize = () => { if (mq?.matches) r.openBasket(false) }
    mq?.addEventListener('change', onResize)
    return () => mq?.removeEventListener('change', onResize)
  }, [r.openBasket])
  return <>
    <aside className="pos-basket" aria-label="目前訂單"><TicketContent {...props} /></aside>
    <div className="pos-dock">
      <button className="pos-primary" onClick={() => r.order ? r.openBasket(true) : r.show({ name: 'guests' })}>
        <ClipboardList size={19} />
        {r.kind === 'restaurant' && r.active + ' 桌 · '}
        {summary ? <>查看訂單 ({summary.count}) <b>NT{money(summary.total)}</b><ChevronUp size={18} /></> : '開桌'}
      </button>
    </div>
    {r.basket && <Modal title="目前訂單" close={close} sheet>
      <button className="pos-close-sheet" onClick={close}><ChevronDown size={19} />收起訂單</button>
      <div className="pos-basket"><TicketContent {...props} /></div>
    </Modal>}
  </>
}
