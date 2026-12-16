import { useState, type ReactNode } from 'react'
import { photoId } from './women.ts'
import { imagePath, stores } from './catalog.tsx'
import {
  coupon,
  delivery,
  freeAt,
  lineAmount,
  lineId,
  methods,
  money,
  recipients,
  type Checkout as CheckoutData,
  type Line,
  type Order,
} from './commerce.ts'
import { Icon, Quantity } from './Controls.tsx'
import type { ShopProps } from './useShop.ts'

function Lines({ s, rows, edit = false }: ShopProps & { rows: Line[]; edit?: boolean }) {
  return (
    <ul className="sh-lines">
      {rows.map((row) => {
        const { item, variant, qty } = row
        const max = s.stock(item, variant)
        return (
          <li key={lineId(row)}>
            <img src={imagePath(s.shop, photoId(s.shop, item.id, variant))} alt="" />
            <div>
              <h3>{item.name}</h3>
              <p>
                {item.variants[variant].name}
                {!edit && '　× ' + qty}
              </p>
              {edit && (
                <>
                  <Quantity value={qty} max={max} change={(n) => s.change(item, variant, n)} />
                  {qty >= max && <small>已達庫存上限</small>}
                </>
              )}
            </div>
            <div>
              <strong>{money(lineAmount(row))}</strong>
              {edit && (
                <button
                  aria-label={'移除 ' + item.name + ' ' + item.variants[variant].name}
                  onClick={() => s.change(item, variant, 0)}
                >
                  <Icon name="bin" size={18} />
                </button>
              )}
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
      <div>
        <dt>商品小計</dt>
        <dd>{money(cost.subtotal)}</dd>
      </div>
      {cost.discount > 0 && (
        <div>
          <dt>優惠折抵・{coupon}</dt>
          <dd>−{money(cost.discount)}</dd>
        </div>
      )}
      <div>
        <dt>運費・{delivery[shipping].label}</dt>
        <dd>{cost.freight ? money(cost.freight) : '免運費'}</dd>
      </div>
      <div>
        <dt>合計</dt>
        <dd>{money(cost.total)}</dd>
      </div>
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
      {s.applied ? (
        <div>
          <b>已套用 {coupon}・全單九折</b>
          <button className="sh-text" onClick={() => s.setApplied(false)}>
            移除優惠
          </button>
        </div>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              apply(code)
            }}
          >
            <input
              aria-label="優惠碼"
              placeholder="輸入優惠碼"
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                setError('')
              }}
            />
            <button>套用</button>
          </form>
          {error && <p role="alert">{error}</p>}
          <button className="sh-text" onClick={() => apply(coupon)}>
            使用 {coupon} 享全單九折
          </button>
        </>
      )}
    </div>
  )
}

const stages = ['bag', 'checkout', 'review', 'receipt']
const labels = ['購物車', '配送與付款', '核對訂單', '訂單明細']

function OrderLayout({
  s,
  children,
  actions,
  order,
}: ShopProps & { children: ReactNode; actions: ReactNode; order?: Order }) {
  const { cost, checkout } = order ?? s
  const stage = stages.indexOf(s.panel!)
  const totals = <Totals cost={cost} shipping={checkout.shipping} />
  const footer = <div className="sh-foot">{actions}</div>
  const preview = s.panel === 'checkout' && <Lines s={s} rows={s.lines} />
  switch (s.shop) {
    case 'mori':
    case 'friday':
    case 'serie':
      return (
        <div className="wm-order">
          <header>
            {stores[s.shop].mark}
            <span>0{stage + 1} / 04　{labels[stage]}</span>
          </header>
          {preview}
          {children}
          {totals}
          {footer}
        </div>
      )
    case 'hiyori':
      return (
        <div className="hy-paper">
          <div className="hy-stamp">
            <b>日和</b>生活選物　／　{order?.id ?? 'お買い物'}
          </div>
          {children}
          {totals}
          {footer}
        </div>
      )
    case 'eclat':
      return (
        <div className="ec-bag">
          <p>ÉCLAT</p>
          {children}
          {totals}
          {footer}
        </div>
      )
    case 'grid':
      return (
        <>
          <ol className="gd-steps">
            {labels.map((label, i) => (
              <li key={label} aria-current={stage === i ? 'step' : undefined}>
                <b>{i + 1}</b>
                {label}
              </li>
            ))}
          </ol>
          <div className="gd-flow">
            <div>{children}</div>
            <aside>
              <h3>訂單摘要</h3>
              {preview}
              {totals}
              {footer}
            </aside>
          </div>
        </>
      )
    case 'shift':
      return (
        <div className="sf-order">
          <header>
            <b>{['BAG', 'DELIVERY', 'REVIEW', 'ORDER'][stage]}</b>
            <span>SHIFT　/　0{stage + 1}</span>
          </header>
          {children}
          <div className="sf-pay">
            {totals}
            {footer}
          </div>
        </div>
      )
    case 'rove':
      return (
        <div className="rv-order">
          <div>{children}</div>
          <aside>
            <small>ROVE　 /　 {order?.id ?? 'TRAVEL SHOP'}</small>
            {preview || (
              <div className="rv-luggage">
                {(order ?? s).lines.map((row) => (
                  <img key={lineId(row)} src={imagePath('rove', row.item.id)} alt="" />
                ))}
              </div>
            )}
            {totals}
            {footer}
          </aside>
        </div>
      )
  }
}

function Preferences({ s }: ShopProps) {
  const c = s.checkout
  if (s.shop === 'shift' && c.shipping === 'store')
    return <p>取貨門市　{delivery.store.places[c.place]}　（結帳時可更改）</p>
  if (s.shop === 'rove')
    return (
      <label className="sh-select">
        出發時間
        <select value={c.departure ?? ''} onChange={(e) => s.setCheckout({ ...c, departure: e.target.value })}>
          <option value="">尚未確定</option>
          <option>三天內出發</option>
          <option>一週後出發</option>
        </select>
        {c.departure === '三天內出發' && <small>建議選門市取貨，約 1–2 個工作天，出發前請預留時間。</small>}
      </label>
    )
  if (s.shop !== 'eclat' && s.shop !== 'hiyori') return null
  const gift = s.shop === 'eclat'
  const choices = gift ? ['絨布收納袋', '緞帶禮盒'] : ['分件防撞包裝', '合箱減量包裝']
  return (
    <div className="sh-wrap">
      <label className="sh-select">
        {gift ? '禮物包裝' : '包裝方式'}
        <select
          value={c.wrapping ?? ''}
          onChange={(e) => s.setCheckout({ ...c, wrapping: e.target.value, message: undefined })}
        >
          <option value="">一般包裝</option>
          {choices.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      {c.wrapping === '緞帶禮盒' && (
        <label className="sh-select">
          祝福小卡
          <select value={c.message ?? ''} onChange={(e) => s.setCheckout({ ...c, message: e.target.value })}>
            <option value="">不附卡片</option>
            <option>生日快樂</option>
            <option>謝謝你一直都在</option>
            <option>紀念日快樂</option>
          </select>
        </label>
      )}
    </div>
  )
}

function Options({ choice }: { choice: CheckoutData }) {
  const choices = [choice.wrapping, choice.message, choice.departure].filter(Boolean)
  return choices.length ? <p className="sh-banner">{choices.join('　／　')}</p> : null
}

export function Bag({ s }: ShopProps) {
  const left = freeAt - s.cost.subtotal
  return s.count === 0 ? (
    <div className="sh-empty">
      <Icon name="bag" size={42} />
      <h3>購物車還是空的</h3>
      <button className="sh-primary" onClick={() => s.browse()}>
        逛逛全部商品
      </button>
    </div>
  ) : (
    <OrderLayout
      s={s}
      actions={
        <>
          <button className="sh-primary" onClick={() => s.setPanel('checkout')}>
            前往結帳 <Icon name="arrow" />
          </button>
          <button className="sh-text" onClick={() => s.setPanel(null)}>
            繼續購物
          </button>
        </>
      }
    >
      <p className="sh-banner">
        {left > 0 ? '再選 ' + money(left) + ' 即享宅配免運' : '已達宅配免運門檻'}　·　門市取貨免運
      </p>
      <Lines s={s} rows={s.lines} edit />
      <Preferences s={s} />
      <Voucher s={s} />
    </OrderLayout>
  )
}

export function Checkout({ s }: ShopProps) {
  const { checkout, setCheckout } = s
  const shipping = delivery[checkout.shipping]
  return (
    <OrderLayout
      s={s}
      actions={
        <button className="sh-primary" onClick={() => s.setPanel('review')}>
          核對訂單 <Icon name="arrow" />
        </button>
      }
    >
      <p className="sh-banner">使用下列範例資料體驗，不會出貨或扣款。</p>
      <Options choice={checkout} />
      {s.direct && <Voucher s={s} />}
      {s.declined && <p role="alert">模擬付款失敗，購物車已保留。請改用其他付款方式重試。</p>}
      <div className="sh-shipping">
        <fieldset className="sh-fields">
          <legend>配送方式</legend>
          {(['home', 'store'] as const).map((key) => {
            const option = delivery[key]
            return (
              <label key={key}>
                <input
                  type="radio"
                  name="shipping"
                  checked={key === checkout.shipping}
                  onChange={() => setCheckout({ ...checkout, shipping: key, place: 0 })}
                />
                <span>
                  {option.label}
                  <small>{option.eta}</small>
                </span>
                <b>{option.fee && s.cost.subtotal < freeAt ? money(option.fee) : '免運費'}</b>
              </label>
            )
          })}
        </fieldset>
        <label className="sh-select">
          示範收件人
          <select
            value={checkout.recipient}
            onChange={(e) => setCheckout({ ...checkout, recipient: Number(e.target.value) })}
          >
            {recipients.map((person, index) => (
              <option key={person} value={index}>
                {person}
              </option>
            ))}
          </select>
        </label>
        <label className="sh-select">
          {checkout.shipping === 'home' ? '示範宅配地址' : '取貨門市'}
          <select value={checkout.place} onChange={(e) => setCheckout({ ...checkout, place: Number(e.target.value) })}>
            {shipping.places.map((place, index) => (
              <option key={place} value={index}>
                {place}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="sh-fields">
        <legend>付款方式</legend>
        {(['card', 'cash', 'decline'] as const).map((key) => (
          <label key={key}>
            <input
              type="radio"
              name="payment"
              checked={checkout.method === key}
              onChange={() => {
                setCheckout({ ...checkout, method: key })
                s.setDeclined(false)
              }}
            />
            {methods[key]}
          </label>
        ))}
      </fieldset>
    </OrderLayout>
  )
}

export function Summary({ s, order }: ShopProps & { order?: Order }) {
  const { checkout, cost, lines } = order ?? s
  const option = delivery[checkout.shipping]
  return (
    <OrderLayout
      s={s}
      order={order}
      actions={
        order ? (
          <>
            <button className="sh-primary" onClick={() => s.browse()}>
              繼續購物
            </button>
            <button className="sh-text" onClick={() => s.setPanel('orders')}>
              查看所有訂單
            </button>
            {!order.cancelled && (
              <button className="sh-text" onClick={() => s.setPanel('cancel')}>
                取消訂單
              </button>
            )}
          </>
        ) : (
          <button className="sh-primary" disabled={s.busy} onClick={s.submit}>
            {s.busy ? '處理中…' : '送出模擬訂單 · ' + money(cost.total)}
          </button>
        )
      }
    >
      {order && (
        <div className="sh-status" role="status">
          <Icon name={order.cancelled ? 'close' : 'check'} size={32} />
          <div>
            <h3>{order.cancelled ? '訂單已取消' : '訂單已成立'}</h3>
            <p>
              {order.id}　／　
              {order.cancelled ? '庫存已回復' : checkout.method === 'cash' ? '待取貨付款' : '模擬付款完成'}
            </p>
          </div>
        </div>
      )}
      <Lines s={s} rows={lines} />
      <div className="sh-destination">
        <h3>
          {option.label}・{option.eta}
        </h3>
        <Options choice={checkout} />
        <p>{recipients[checkout.recipient]}</p>
        <p>{option.places[checkout.place]}</p>
        <p>付款方式　{methods[checkout.method]}</p>
      </div>
      <small className="sh-privacy">純前端展示，沒有實際交易。離開此店後資料會清除。</small>
    </OrderLayout>
  )
}

export function Orders({ s }: ShopProps) {
  return s.orders.length === 0 ? (
    <div className="sh-empty">
      <Icon name="orders" size={42} />
      <h3>尚無訂單</h3>
      <button className="sh-primary" onClick={() => s.browse()}>
        開始選購
      </button>
    </div>
  ) : (
    <div className="sh-orders">
      {s.orders.map((o) => (
        <button
          key={o.id}
          onClick={() => {
            s.setOrderId(o.id)
            s.setPanel('receipt')
          }}
        >
          <img alt="" src={imagePath(s.shop, photoId(s.shop, o.lines[0].item.id, o.lines[0].variant))} />
          <span>
            <b>{o.id}</b>
            <small>
              {o.cancelled ? '已取消' : '已成立'}　{money(o.cost.total)}
            </small>
          </span>
          <Icon name="next" />
        </button>
      ))}
    </div>
  )
}
