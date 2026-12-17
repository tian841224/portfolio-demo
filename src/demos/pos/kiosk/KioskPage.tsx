import { useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, CupSoda, LayoutGrid, Minus, Plus, ShoppingBag, Star, TicketPercent, Trash2, Utensils } from 'lucide-react'
import { cost, description, line, money, ticket, totals, type Product } from '../../../features/pos.ts'
import { DemoBar, RegisterActions, Photo, Stepper } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { useRegister, type Register } from '../useRegister.ts'
import './kiosk.css'

import { groups, items } from './menu.ts'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
const initial = { K037: ticket('K037', '內用', [line(items[0]), line(items[4])]) }

function Burger() {
  return <svg viewBox="0 0 52 46" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M4 20C4 10 13 4 26 4S48 10 48 20Z" fill="#ffcc42" />
    <path d="m17 12 1-1m8 3 1-1m7-2 1 1M4 26c4-5 7 5 12 0s8 5 13 0 8 5 13 0q3-3 6 0" />
    <path d="M4 32H48Q48 42 39 42H13Q4 42 4 32Z" fill="#ffcc42" />
  </svg>
}

function Fries() {
  return <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 15 6 7l5-1 2 10M14 16V3h5v13m2 0 1-10 5 1-1 9m0-2 2-4 3 1-2 7" />
    <path d="M5 14c7 0 6 5 13 5s7-5 13-5l-3 18H8Z" /><path d="M15 25h6" />
  </svg>
}
const icons = [LayoutGrid, Star, Burger, Fries, CupSoda]

function Browse({ r }: { r: Register }) {
  const items = r.products
  const [filter, setFilter] = useState(0)
  const order = r.order!
  const { count, total } = totals(order)
  const open = (item: Product) => r.show({ name: 'options', item })
  return <>
    <div className="bun-body">
      <nav aria-label="餐點分類">
        {groups.map((title, i) => {
          const Icon = icons[i]
          return <button key={title} aria-pressed={filter === i} onClick={() => setFilter(i)}><Icon />{title}</button>
        })}
      </nav>
      <section className="bun-scroll" key={filter} aria-label="菜單">
        {!filter && !r.hidden.includes(12) && <button className="bun-special" onClick={() => open(items[12])}>
          <Photo item={items[12]} />
          <span><small><Star fill="currentColor" size={15} />本月主打</small>
            <strong>{items[12].name}</strong>
            <span>附海鹽薯條＋中杯可樂</span>
          </span>
          <b>{money(items[12].price)} <span><Plus size={24} /></span></b>
        </button>}
        {(filter ? [filter] : [2, 3, 4, 1]).map(group => <div className="bun-section" key={group}>
          <h2>{groups[group]} <span>{['', 'COMBOS', 'BURGERS', 'SIDES', 'DRINKS'][group]}</span></h2>
          <div className="bun-tiles">
            {items.filter(item => !r.hidden.includes(item.photo) && item.category === groups[group]).map(item => {
              const amount = order.lines.reduce((n,l) => n + (l.item.photo === item.photo ? l.qty : 0), 0)
              return <button key={item.name} onClick={() => open(item)}>
                <Photo item={item} />
                {!!amount && <span className="bun-count">× {amount}</span>}
                <span className="bun-label"><b>{item.name}</b><strong>{money(item.price)}</strong><i><Plus /></i></span>
              </button>
            })}
          </div>
        </div>)}
      </section>
    </div>
    <footer className="bun-footer">
      <div className="bun-cart"><ShoppingBag /><strong>我的餐點</strong><b>{count}</b></div>
      {!!count && <div className="bun-mini">{order.lines.slice(0, 4).map((entry, i) =>
        <button key={i} onClick={() => r.show({ name: 'options', item: entry.item, previous: entry })} aria-label={'修改' + entry.item.name + ' ' + description(entry)}><Photo item={entry.item} /></button>)}</div>}
      <button className="bun-next" disabled={!count} onClick={() => r.openBasket(true)}>
        <b>NT{money(total)}</b>確認訂單 <ArrowRight />
      </button>
    </footer>
  </>
}

function Review({ r }: { r: Register }) {
  const order = r.order!
  const { subtotal, saving, total, count } = totals(order)
  const back = () => r.openBasket(false)
  return <section className="bun-review">
    <div>
      <button onClick={back}><ArrowLeft size={20} />繼續點餐</button>
      <h2>確認訂單 <span>{order.service} · 共 {count} 件</span></h2>
      {order.lines.map(entry => <div className="bun-line" key={[entry.item.photo,entry.item.price,entry.variant,entry.extra].join('-')}>
        <button onClick={() => r.show({ name: 'options', item: entry.item, previous: entry })}>
          <Photo item={entry.item} /><span><b>{entry.item.name}</b><small>{description(entry)} <ChevronRight size={14} /></small></span>
        </button>
        <Stepper name={entry.item.name} qty={entry.qty} max={r.left(entry.item, entry.variant, entry)} onChange={qty => {
          if (!qty && order.lines.length === 1) {
            r.update({ lines: [], discount: 0, note: '' })
            back()
          } else r.change({ ...entry, qty }, entry)
        }} />
        <b>{money(cost(entry))}</b>
      </div>)}
    </div>
    <aside>
      <h3>{order.service} · 訂單摘要</h3>
      <button disabled={!r.access.can('discount')} onClick={() => r.show({ name: 'discount' })}><TicketPercent />{saving ? '更換優惠' : '套用優惠'}<ChevronRight /></button>
      <div>餐點小計<b>{money(subtotal)}</b></div>
      {!!saving && <div>折扣 {order.discount}%<b><Minus size={14} />{money(saving)}</b></div>}
      <div className="bun-total">合計<b>NT{money(total)}</b></div>
      <button className="bun-next" onClick={() => r.show({ name: 'payment' })}>前往付款 <ArrowRight /></button>
      <button disabled={!r.access.can('cancel')} onClick={() => r.show({ name: 'clear' })}><Trash2 size={16} />清空訂單</button>
    </aside>
  </section>
}

function Kiosk({ reset }: { reset: () => void }) {
  const [admin, setAdmin] = useOffice()
  const r = useRegister({ kind: 'kiosk', brand: '日日堡 BUN DAY', start: 'K037', orders: initial, sequence: 38 })
  return <div className="pos pos-kiosk">
    <DemoBar register={r} onReturn={admin ? () => setAdmin(false) : undefined} />
    {admin !== null && <BackOffice kind="kiosk" r={r} visible={admin} close={()=>setAdmin(false)}/>}
    {!admin && <>
    <header className="bun-head">
      <h1><Burger /><strong>BUN DAY</strong><span>日日堡</span></h1>
      <div>{['內用', '外帶'].map((service, i) => <button key={service} aria-pressed={r.order!.service === service}
        onClick={() => r.update({ service })}>{i ? <ShoppingBag size={20} /> : <Utensils size={20} />}{service}</button>)}</div>
      <nav aria-label="門市功能">
        <RegisterActions register={r} openAdmin={() => setAdmin(true)} size={20} />
      </nav>
    </header>
    <main>{r.basket ? <Review r={r} /> : <Browse r={r} />}</main>
    </>}
    <Dialogs r={r} reset={reset} />
  </div>
}

export default function KioskPage() {
  const [version, set] = useState(0)
  return <Kiosk key={version} reset={() => set(version + 1)} />
}
