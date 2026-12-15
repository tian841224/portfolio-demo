import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { coupon, delivery, freeAt, lineAmount, lineId, methods, money, recipients, type Checkout as CheckoutData, type Line, type Order } from './commerce.ts'
import { Icon, Quantity } from './Controls.tsx'
import type { ShopProps } from './useShop.ts'

function Lines({ s, rows, edit = false }: ShopProps & { rows: Line[]; edit?: boolean }) {
  return (
    <ul className="sh-lines">
      {rows.map(row => {
        const { item, variant, qty } = row
        const max = s.stock(item, variant)
        return (
          <li key={lineId(row)}>
            <img src={imagePath(s.shop, item.id)} alt="" />
            <div>
              <h3>{item.name}</h3>
              <p>{item.variants[variant].name}{!edit && '　× ' + qty}</p>
              {edit && <>
                <Quantity value={qty} max={max} change={n => s.change(item, variant, n)} />
                {qty >= max && <small>已達庫存上限</small>}
              </>}
            </div>
            <div>
              <strong>{money(lineAmount(row))}</strong>
              {edit && <button aria-label={'移除 ' + item.name + ' ' + item.variants[variant].name} onClick={() => s.change(item, variant, 0)}><Icon name="bin" size={18} /></button>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Totals({ cost, shipping }: { cost: Order['cost']; shipping: CheckoutData['shipping'] }) {
  return (
    <dl className="sh-totals" aria-live="polite">
      <div><dt>商品小計</dt><dd>{money(cost.subtotal)}</dd></div>
      {cost.discount > 0 && <div><dt>優惠折抵・{coupon}</dt><dd>−{money(cost.discount)}</dd></div>}
      <div><dt>運費・{delivery[shipping].label}</dt><dd>{cost.freight ? money(cost.freight) : '免運費'}</dd></div>
      <div><dt>合計</dt><dd>{money(cost.total)}</dd></div>
    </dl>
  )
}

function Voucher({ s }: ShopProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  function apply(value: string) {
    const normalized = value.trim().toUpperCase()
    if (normalized !== coupon) {
      setError(normalized === 'OLD10' ? '優惠券已過期' : '無效的優惠碼，請試試 ' + coupon)
      return
    }
    setError('')
    setCode('')
    s.setApplied(true)
  }
  return (
    <div className="sh-voucher">
      {s.applied ? <div><b>已套用 {coupon}・全單九折</b><button className="sh-text" onClick={() => s.setApplied(false)}>移除優惠</button></div> :
        <>
          <form onSubmit={e => { e.preventDefault(); apply(code) }}>
            <input aria-label="優惠碼" placeholder="輸入優惠碼" value={code} onChange={e => { setCode(e.target.value); setError('') }} />
            <button>套用</button>
          </form>
          {error && <p role="alert">{error}</p>}
          <button className="sh-text" onClick={() => apply(coupon)}>使用 {coupon} 享全單九折</button>
        </>}
    </div>
  )
}

export function Bag({ s }: ShopProps) {
  const left = freeAt - s.cost.subtotal
  return s.count === 0 ? (
    <div className="sh-empty"><Icon name="bag" size={42} /><h3>購物車還是空的</h3>
      <button className="sh-primary" onClick={() => s.browse()}>逛逛全部商品</button></div>
  ) : (
    <>
      <p className="sh-banner">{left > 0 ? '再選 ' + money(left) + ' 即享宅配免運' : '已達宅配免運門檻'}　·　門市取貨免運</p>
      <Lines s={s} rows={s.lines} edit />
      <Voucher s={s} />
      <Totals cost={s.cost} shipping={s.checkout.shipping} />
      <div className="sh-foot">
        <button className="sh-primary" onClick={() => s.setPanel('checkout')}>前往結帳 <Icon name="arrow" /></button>
        <button className="sh-text" onClick={() => s.setPanel(null)}>繼續購物</button>
      </div>
    </>
  )
}

export function Checkout({ s }: ShopProps) {
  const { checkout, setCheckout } = s
  const shipping = delivery[checkout.shipping]
  return (
    <>
      <p className="sh-banner">使用下列範例資料體驗，不會出貨或扣款。</p>
      {s.declined && <p role="alert">模擬付款失敗，購物車已保留。請改用其他付款方式重試。</p>}
      <fieldset className="sh-fields">
        <legend>配送方式</legend>
        {(['home', 'store'] as const).map(key => {
          const option = delivery[key]
          return <label key={key}>
            <input type="radio" name="shipping" checked={key === checkout.shipping}
              onChange={() => setCheckout({ ...checkout, shipping: key, place: 0 })} />
            <span>{option.label}<small>{option.eta}</small></span>
            <b>{option.fee && s.cost.subtotal < freeAt ? money(option.fee) : '免運費'}</b>
          </label>
        })}
      </fieldset>
      <label className="sh-select">示範收件人
        <select value={checkout.recipient} onChange={e => setCheckout({ ...checkout, recipient: Number(e.target.value) })}>
          {recipients.map((person, index) => <option key={person} value={index}>{person}</option>)}
        </select>
      </label>
      <label className="sh-select">{checkout.shipping === 'home' ? '示範宅配地址' : '取貨門市'}
        <select value={checkout.place} onChange={e => setCheckout({ ...checkout, place: Number(e.target.value) })}>
          {shipping.places.map((place, index) => <option key={place} value={index}>{place}</option>)}
        </select>
      </label>
      <fieldset className="sh-fields">
        <legend>付款方式</legend>
        {(['card', 'cash', 'decline'] as const).map(key => (
          <label key={key}>
            <input type="radio" name="payment" checked={checkout.method === key} onChange={() => {
              setCheckout({ ...checkout, method: key })
              s.setDeclined(false)
            }} />
            {methods[key]}
          </label>
        ))}
      </fieldset>
      <Totals cost={s.cost} shipping={s.checkout.shipping} />
      <div className="sh-foot"><button className="sh-primary" onClick={() => s.setPanel('review')}>核對訂單 <Icon name="arrow" /></button></div>
    </>
  )
}

export function Summary({ s, order }: ShopProps & { order?: Order }) {
  const { checkout, cost, lines } = order ?? s
  const option = delivery[checkout.shipping]
  return (
    <>
      {order && <div className="sh-status" role="status">
        <Icon name={order.cancelled ? 'close' : 'check'} size={32} />
        <div><h3>{order.cancelled ? '訂單已取消' : '訂單已成立'}</h3>
          <p>{order.id}　／　{order.cancelled ? '庫存已回復' : checkout.method === 'cash' ? '待取貨付款' : '模擬付款完成'}</p>
        </div>
      </div>}
      <Lines s={s} rows={lines} />
      <div className="sh-destination">
        <h3>{option.label}・{option.eta}</h3>
        <p>{recipients[checkout.recipient]}</p>
        <p>{option.places[checkout.place]}</p>
        <p>付款方式　{methods[checkout.method]}</p>
      </div>
      <Totals cost={cost} shipping={checkout.shipping} />
      <small className="sh-privacy">純前端展示，沒有實際交易。離開此店後資料會清除。</small>
      <div className="sh-foot">
        {order ? <>
          <button className="sh-primary" onClick={() => s.browse()}>繼續購物</button>
          <button className="sh-text" onClick={() => s.setPanel('orders')}>查看所有訂單</button>
          {!order.cancelled && <button className="sh-text" onClick={() => s.setPanel('cancel')}>取消訂單</button>}
        </> : <button className="sh-primary" disabled={s.busy} onClick={s.submit}>{s.busy ? '處理中…' : '送出模擬訂單 · ' + money(cost.total)}</button>}
      </div>
    </>
  )
}

export function Orders({ s }: ShopProps) {
  return s.orders.length === 0 ? <div className="sh-empty"><Icon name="orders" size={42} /><h3>尚無訂單</h3>
    <button className="sh-primary" onClick={() => s.browse()}>開始選購</button></div> : (
    <div className="sh-orders">
      {s.orders.map(o => (
        <button key={o.id} onClick={() => { s.setOrderId(o.id); s.setPanel('receipt') }}>
          <img alt="" src={imagePath(s.shop, o.lines[0].item.id)} />
          <span><b>{o.id}</b><small>{o.cancelled ? '已取消' : '已成立'}　{money(o.cost.total)}</small></span>
          <Icon name="next" />
        </button>
      ))}
    </div>
  )
}
