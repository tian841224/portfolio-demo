import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Inbox, CalendarDays, CookingPot, Check, ChevronRight, History, LayoutDashboard, Plus, UsersRound, Utensils } from 'lucide-react'
import { money, totals } from '../../../features/pos.ts'
import { Basket } from '../Basket.tsx'
import { Clock, DemoBar, NoResults, Photo, SearchField } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
import { useRegister, type Register } from '../useRegister.ts'
import './restaurant.css'

import { initial, areas, seats } from './menu.ts'

function Waves() {
  return <svg viewBox="0 0 48 40" fill="none" aria-hidden="true">
    {[0, 7, 14].map(y => <path key={y} transform={'translate(0 ' + y + ')'} d="M3 15Q12 2 24 12T45 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />)}
  </svg>
}

function Floor({ r }: { r: Register }) {
  const floor = areas[0].includes(r.active) ? 0 : 1
  const tables = areas[floor]
  const busy = tables.filter(id => r.orders[id]?.lines.length).length
  const opened = tables.filter(id => r.orders[id] && !r.orders[id].lines.length).length
  return <>
    <div className="sumi-title"><h1>桌位總覽</h1>
      <div>{['1F 大廳', '2F 包廂'].map((name, i) =>
        <button key={name} aria-pressed={floor === i} onClick={() => r.select(areas[i].find(id => r.orders[id]) ?? areas[i][0])}>{name}</button>)}</div>
    </div>
    <div className="sumi-legend">
      <span>空桌 <b>{tables.length - busy - opened}</b></span>
      <span>已開桌 <b>{opened}</b></span>
      <span>用餐中 <b>{busy}</b></span>
      <p>{tables.length} 桌 · {tables.reduce((sum, id) => sum + (r.orders[id]?.guests ?? 0), 0)} 位用餐</p>
    </div>
    <div className="sumi-plan-scroll">
      <div className={'sumi-plan plan-' + floor}>
        <div className="sumi-windows">窗 邊</div>
        {!floor && <div className="sumi-bar"><Waves />料理吧台</div>}
        {tables.map(id => {
          const check = r.orders[id]
          const size = seats(id)
          const status = !check ? '空桌' : check.lines.length ? '用餐中' : '已開桌'
          return <button key={id} aria-label={id + ' 桌，' + status} aria-pressed={id === r.active}
            className={'sumi-table seats-' + size} data-status={status}
            onClick={() => {
              r.select(id)
              if (window.matchMedia?.('(max-width: 900px)').matches) {
                if (check) r.openBasket(true)
                else r.show({ name: 'guests' })
              }
            }}>
            <span className="sumi-chairs" aria-hidden="true">{Array.from({ length: size }, (_, i) => <i key={i} />)}</span>
            <strong>{id}</strong>
            <span>{check ? <><UsersRound size={14} />{check.guests} 人</> : size + ' 人座'}</span>
            {check && <small>{check.lines.length ? money(totals(check).total) : '已開桌'}</small>}
            {r.active === id && <Check size={16} />}
          </button>
        })}
        <div className="sumi-entrance">入 口</div>
      </div>
    </div>
  </>
}

function Menu({ r, back }: { r: Register, back: () => void }) {
  const [query, search] = useState('')
  const visible = r.products.filter(item => !r.hidden.includes(item.photo) && (item.name + item.category).includes(query.trim()))
  return <>
    <div className="sumi-title"><button onClick={back}><ArrowLeft size={19} />桌位</button>
      <h1>{r.active} 桌 <ChevronRight size={16} />點餐</h1>
      <SearchField value={query} set={search} />
    </div>
    <div className="sumi-menu">
      {visible.map(item => <button key={item.photo} onClick={() => r.show({ name: 'options', item })}>
        <Photo item={item} /><span>{item.name}<small>{money(item.price)}</small></span><Plus size={18} />
      </button>)}
      {!visible.length && <NoResults clear={() => search('')} />}
    </div>
  </>
}

function Restaurant({ reset }: { reset: () => void }) {
  const r = useRegister({ kind: 'restaurant', brand: '澄川 SUMI', start: 'A03', orders: initial, sequence: 47 })
  const [admin, setAdmin] = useOffice()
  const [menu, setMenu] = useState(false)
  const ordering = menu && !!r.order
  useEffect(() => { if (!r.order) setMenu(false) }, [r.order])
  function operations(id: 'orders' | 'bookings' | 'kitchen') {
    r.go(id)
    r.openBasket(false)
    setAdmin(true)
  }
  function orderFood() {
    r.openBasket(false)
    setMenu(true)
  }

  return <div className="pos pos-restaurant">
    <DemoBar register={r} admin={!!admin} toggleAdmin={() => setAdmin(!admin)}>
      <a href={import.meta.env.BASE_URL + 'POS-Layouts.html'} target="_blank" rel="noopener noreferrer">
        比較三種版面 <BookOpen size={13} />
      </a>
    </DemoBar>
    {admin !== null && <BackOffice kind="restaurant" r={r} visible={admin} close={() => setAdmin(false)} />}
    {!admin && <>
    <header className="sumi-head">
      <div><Waves />澄川<small>SUMI</small></div>
      <nav aria-label="餐廳功能">
        <button aria-pressed={!ordering} onClick={() => setMenu(false)}><LayoutDashboard size={18} />桌位</button>
        <button aria-pressed={ordering} onClick={() => r.order ? orderFood() : r.show({ name: 'guests' })}><BookOpen size={18} />點餐</button>
        <button onClick={() => operations('orders')}><Inbox size={18} />接單{r.online.some(o => o.stage === '待接單') && <b>{r.online.filter(o => o.stage === '待接單').length}</b>}</button>
        <button onClick={() => operations('bookings')}><CalendarDays size={18} />訂位</button>
        <button onClick={() => operations('kitchen')}><CookingPot size={18} />廚房</button>
        <button onClick={() => r.show({ name: 'history' })}><History size={18} />交易紀錄</button>
      </nav>
      <span><Utensils size={16} />信義店</span><Clock />
    </header>
    <main className="pos-work">
      <section className="pos-main">
        {ordering ? <Menu r={r} back={() => setMenu(false)} /> : <Floor r={r} />}
      </section>
      <Basket r={r} menu={orderFood} capacity={seats(r.active)} />
    </main>
    </>}
    <Dialogs r={r} reset={reset} menu={orderFood} capacity={seats(r.active)} />
  </div>
}

export default function RestaurantPage() {
  const [version, set] = useState(0)
  return <Restaurant key={version} reset={() => set(version + 1)} />
}
