import { useState } from 'react'
import { ArrowRight, Banknote, Smartphone, Check, CheckCircle2, ChevronRight, CreditCard, History, PauseCircle } from 'lucide-react'
import { barcode, cost, description, money, paymentError, totals, type Line, type Product, type Receipt } from '../../features/pos.ts'
import { Modal, Photo, Stepper } from './Common.tsx'
import { invoiceId, profile } from './admin/business.ts'
import type { Register } from './useRegister.ts'

function Options({ r, item, previous, preset }: { r: Register, item: Product, previous?: Line, preset?: number }) {
  const [variant, setVariant] = useState(previous?.variant ?? preset ?? Math.max(0, item.variants.findIndex((_, i) => r.left(item, i) > 0)))
  const [extra, setExtra] = useState(previous?.extra ?? false)
  const [qty, setQty] = useState(previous?.qty ?? 1)
  const limit = r.left(item, variant, previous)
  const entry = { item, variant, extra, qty }
  return <>
    <div className="pos-choice-head"><Photo item={item} />
      <div><b>{money(cost({ ...entry, qty: 1 }))}</b>
        <p>{item.stock ? item.color + ' · 條碼 ' + barcode(item, variant) : item.category}</p>
      </div>
    </div>
    <h3>{item.stock ? '尺寸' : '選擇規格'}</h3>
    <div className="pos-options">
      {item.variants.map(([name, fee], i) =>
        <button key={name} disabled={!r.left(item, i, previous)} aria-pressed={variant === i}
          onClick={() => { setVariant(i); setQty(Math.min(qty, r.left(item, i, previous))) }}>
          {name}{fee > 0 && ' +' + money(fee)}
          {item.stock && <small>剩 {r.left(item, i, previous)} 件</small>}
        </button>)}
    </div>
    {item.extra && <>
      <h3>加購選項</h3>
      <button className="pos-extra" aria-pressed={extra} onClick={() => setExtra(!extra)}>
        <span>{extra && <Check size={15} />}</span>{item.extra[0]}<b>+{money(item.extra[1])}</b>
      </button>
    </>}
    <div className="pos-option-submit">
      <Stepper name={item.name} qty={qty} onChange={setQty} min={1} max={limit} />
      <button className="pos-primary" disabled={qty > limit} onClick={() => { r.change(entry, previous); r.show(null) }}>
        {previous ? '更新' : '加入訂單'} {money(cost(entry))}
      </button>
    </div>
  </>
}

function Payment({ r,rate }: { r: Register,rate?:number }) {
  const kiosk = r.kind === 'kiosk'
  const { total } = totals(r.order!)
  const options: Receipt['method'][] = (['現金','信用卡','行動支付'] as const).filter(v => r.methods[v] &&
    (v === '現金' || (v === '信用卡' ? r.devices.刷卡機 : r.devices.行動支付)))
  const [method, setMethod] = useState<Receipt['method']>(kiosk && options.includes('信用卡') ? '信用卡' : options[0])
  const [member, setMember] = useState(r.order?.member || '')
  const [invoice, setInvoice] = useState('電子發票')
  const [code, setCode] = useState('')
  const needsCode = invoice === '手機載具' || invoice === '公司統編'
  const invalid = invoice === '手機載具' ? !/^\/[0-9A-Z+.-]{7}$/.test(code) : !/^\d{8}$/.test(code)
  const issue = r.devices.電子發票
  const [input, setInput] = useState('')
  const [validate, setValidate] = useState(false)
  const cash = method === '現金'
  const error = cash ? paymentError(input, total) : ''
  const quick = [...new Set([100, 500, 1000, 2000, 5000, 10000, 50000].map(step => (Math.floor(total / step) + 1) * step))].slice(0, 3)
  return <form onSubmit={e => {
    e.preventDefault()
    if (error) setValidate(true)
    else if (options.length && !(issue && needsCode && invalid)) r.settle(method, cash ? Number(input) : total,
      member || undefined, issue ? invoice + (needsCode ? ' ' + code : '') : undefined, rate)
  }}>
    <div className="pos-pay-amount">{kiosk ? '應付金額' : '應收金額'}<strong>NT{money(total)}</strong></div>
    <div className="pos-options">
      {options.map(value =>
        <button key={value} type="button" aria-pressed={method === value} onClick={() => setMethod(value)}>
          {value === '現金' ? <Banknote size={20} /> : value === '信用卡' ? <CreditCard size={20} /> : <Smartphone size={20}/>}{value}
        </button>)}
    </div>
    {cash && <>
      <h3><label htmlFor="cash">{kiosk ? '投入金額' : '實收金額'}</label></h3>
      <input id="cash" className="pos-input" inputMode="numeric" autoComplete="off" placeholder="輸入整數金額"
        value={input} onChange={e => setInput(e.target.value)} maxLength={9} />
      <div className="pos-quick">{[total, ...quick].map((value, index) =>
        <button type="button" key={value} onClick={() => setInput(String(value))}>{index ? money(value) : '剛好'}</button>)}</div>
      {validate && error ? <p role="alert">{error}</p> :
        <div className="pos-change">找零<b>{error ? '—' : money(Number(input) - total)}</b></div>}
    </>}
    <div className="checkout-extra">
      {!options.length && <p role="alert">請至後台啟用收款方式與對應設備。</p>}
      {method === '行動支付' && <p>行動支付 · 已讀取示範付款碼</p>}
      {method === '信用卡' && <p>刷卡機 · 等待模擬感應</p>}
      <label>會員集點<select value={member} onChange={e => setMember(e.target.value)}>
        <option value="">一般顧客</option>
        {r.members.map(m => <option key={m.id} value={m.id}>{m.name} · {profile(m,r.history).points} 點</option>)}
      </select></label>
      {member && <small>本筆可累積 {Math.floor(total / 100)} 點</small>}
      {issue && <label>發票類型<select value={invoice} onChange={e => {setInvoice(e.target.value); setCode('')}}>
        {['電子發票','手機載具','公司統編','捐贈發票'].map(s => <option key={s}>{s}</option>)}
      </select></label>}
      {issue && needsCode && <label>{invoice}號碼<input required className="pos-input" maxLength={8}
        value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder={invoice === '公司統編' ? '例如 12345678' : '例如 /ABC1234'}/></label>}
      {issue && needsCode && invalid && <small>{invoice === '公司統編' ? '請輸入 8 位數字' : '請輸入 / 和 7 位載具碼'}</small>}
    </div>
    <p className="pos-explain">僅模擬交易，不會實際扣款或開立發票。</p>
    <button type="submit" disabled={!options.length || (issue && needsCode && invalid)} className="pos-primary">{kiosk ? '確認付款' : '確認收款'} <ArrowRight size={18} /></button>
  </form>
}

function Slip({ brand, receipt }: { brand: string, receipt: Receipt }) {
  const { ticket, time, paid, method } = receipt
  const { total, subtotal, saving } = totals(ticket)
  return <div className="pos-slip">
    <CheckCircle2 size={38} />
    <h3>{brand}</h3>
    <p>#{ticket.number} · {ticket.service}{ticket.guests && ' 桌 · ' + ticket.guests + ' 人'}</p>
    <p>{time}</p>
    <hr />
    {ticket.lines.map((line, i) => <div key={i}>
      <span>{line.item.name} × {line.qty}<small>{description(line)}</small></span><b>{money(cost(line))}</b>
    </div>)}
    {ticket.note && <p>備註　{ticket.note}</p>}
    <hr />
    {saving > 0 && <><div>小計<span>{money(subtotal)}</span></div><div>折扣 {ticket.discount}%<span>−{money(saving)}</span></div></>}
    {!!ticket.rounding && <p>折扣已含分帳尾差 {ticket.rounding > 0 ? '＋' : '−'}{money(Math.abs(ticket.rounding))}</p>}
    <div><strong>合計</strong><strong>NT{money(total)}</strong></div>
    <div>{method}實收<span>{money(paid)}</span></div>
    {method === '現金' && <div>找零<b>{money(paid - total)}</b></div>}
    {receipt.member && <div>{receipt.member}<b>集點 +{Math.floor(total / 100)}</b></div>}
    {receipt.invoice && <div>模擬發票 {invoiceId(ticket.number)}<span>{receipt.invoice}</span></div>}
    <p>展示版收據，無交易效力</p>
  </div>
}

function Note({ r }: { r: Register }) {
  const [value, setValue] = useState(r.order!.note)
  return <>
    <textarea className="pos-input" aria-label="訂單備註" value={value} maxLength={80} onChange={e => setValue(e.target.value)}
      placeholder={r.kind === 'salon' ? '例如：偏好無香產品' : r.kind === 'retail' ? '例如：分開包裝' : '例如：不需要餐具'} />
    <button className="pos-primary" onClick={() => { r.update({ note: value.trim() }); r.show(null) }}>儲存備註</button>
  </>
}

function Guests({ r, capacity, menu }: { r: Register, capacity: number, menu?: () => void }) {
  const [guests, setGuests] = useState(r.order?.guests ?? Math.min(2, capacity))
  return <>
    <div className="pos-party"><span>用餐人數</span><Stepper name="用餐人數" min={1} max={capacity} qty={guests} onChange={setGuests} /></div>
    <button className="pos-primary" onClick={() => {
      r.openTable(guests)
      if (!r.order) menu?.()
    }}>{r.order ? '更新人數' : '開桌點餐'}</button>
  </>
}

export function Dialogs({ r, reset, menu, capacity = 0,rate }: { r: Register, rate?:number, reset: () => void, menu?: () => void, capacity?: number }) {
  const { layer, order, show } = r
  const close = () => show(null)
  if (!layer) return <div role="status">{r.message && !(r.kind === 'kiosk' && r.basket) && <div className="pos-toast"><Check size={18} />{r.message}</div>}</div>
  const modal = (title: string, content: React.ReactNode) =>
    <Modal key={layer.name} title={title} close={close}>{content}</Modal>
  switch (layer.name) {
    case 'options': return modal(layer.item.name, <Options r={r} item={layer.item} previous={layer.previous} preset={layer.variant} />)
    case 'payment': return modal(r.kind === 'kiosk' ? '模擬付款' : '模擬收款', <Payment r={r} rate={rate} />)
    case 'receipt': return modal(r.kind === 'kiosk' ? '付款完成' : '收款完成', <>
      {r.kind === 'kiosk' && <div className="bun-number">取餐號碼 <strong>{layer.receipt.ticket.number}</strong></div>}
      <Slip brand={r.brand} receipt={layer.receipt} />
      <button className="pos-primary" onClick={close}>完成</button>
    </>)
    case 'guests': return modal(r.active + ' 桌 · ' + capacity + ' 人座', <Guests r={r} menu={menu} capacity={capacity} />)
    case 'note': return modal('訂單備註', <Note r={r} />)
    case 'discount': return modal('整單折扣', <div className="pos-discounts">
      {([['不折扣', 0], ['95 折', 5], ['9 折', 10], ['8 折', 20]] as const).map(([title, discount]) =>
        <button key={discount} aria-pressed={order?.discount === discount} onClick={() => { r.update({ discount }); close() }}>
          {title}<b>{money(totals({ ...order!, discount }).total)}</b>
        </button>)}
    </div>)
    case 'reset': return modal('重設展示', <>
      <p className="pos-explain">所有訂單與交易紀錄將還原為開啟此展示時的狀態。</p>
      <button className="pos-primary" onClick={reset}>確認重設</button>
    </>)
    case 'clear': return modal(r.kind === 'restaurant' ? '取消開桌' : '清空訂單', <>
      <p className="pos-explain">將移除 #{order?.number} 的所有品項、折扣與備註。</p>
      <button className="pos-primary" onClick={() => { r.leaveCurrent(); close() }}>確認移除</button>
    </>)
    case 'history': return modal('交易紀錄', r.history.length ? r.history.map(receipt =>
      <button key={receipt.ticket.number} className="pos-record" onClick={() => show({ name: 'receipt', receipt })}>
        <span>#{receipt.ticket.number} · {receipt.ticket.service}<small>{receipt.time}</small></span>
        <b>{money(totals(receipt.ticket).total)}</b><ChevronRight size={17} />
      </button>) : <div className="pos-empty"><History />結帳後可在這裡查看收據</div>)
    case 'held': return modal('暫存訂單', r.held.length ? <>
      {!!order?.lines.length && <p className="pos-explain">取回訂單時，會自動暫存目前的品項。</p>}
      {r.held.map(([id, pending]) => <button key={id} className="pos-record" onClick={() => r.resume(id)}>
        <span>#{id} · {pending.service}<small>{pending.lines.map(l => l.item.name).join('、')}</small></span>
        <b>{money(totals(pending).total)}</b>取回<ChevronRight size={17} />
      </button>)}
    </> : <div className="pos-empty"><PauseCircle />點選「暫存」即可保留訂單</div>)
  }
}
