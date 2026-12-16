import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ChevronRight, History, LayoutDashboard, Plus, UsersRound, Utensils } from 'lucide-react'
import { line, money, ticket, totals, type Option, type Product } from '../../../features/pos.ts'
import { Basket } from '../Basket.tsx'
import { Clock, DemoBar, NoResults, Photo, SearchField } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
import { useRegister, type Register } from '../useRegister.ts'
import './restaurant.css'

const plate: Option[] = [['單份', 0], ['加量', 90]]
const dishes: Product[] = [
  { photo: 0, name: '蔥燒雞腿串', price: 180, category: '炭火', variants: [['醬燒', 0], ['鹽烤', 0]], extra: ['加一串', 60] },
  { photo: 1, name: '厚切鮭魚刺身', price: 320, category: '前菜', variants: plate, extra: ['加山葵', 15] },
  { photo: 2, name: '海老天婦羅', price: 280, category: '主餐', variants: plate, extra: ['加白飯', 30] },
  { photo: 3, name: '明太子玉子燒', price: 160, category: '前菜', variants: plate, extra: ['加起司', 40] },
  { photo: 4, name: '炭燒牛小排', price: 480, category: '炭火', variants: [['五分熟', 0], ['七分熟', 0], ['全熟', 0]], extra: ['加白飯', 30] },
  { photo: 5, name: '鹽味毛豆', price: 90, category: '前菜', variants: [['薄鹽', 0], ['蒜香', 10]] },
  { photo: 6, name: '蒲燒鰻魚飯', price: 420, category: '主餐', variants: [['正常飯', 0], ['少飯', 0]], extra: ['溫泉蛋', 30] },
  { photo: 7, name: '焙火烏龍茶', price: 90, category: '甘味飲品', variants: [['正常冰', 0], ['去冰', 0]] },
  { photo: 8, name: '抹茶冰淇淋', price: 130, category: '甘味飲品', variants: [['兩球', 0], ['三球', 50]], extra: ['加紅豆', 20] },
]

const initial = {
  A01: ticket('A042', 'A01', [line(dishes[4]), line(dishes[7], 2)], 2),
  A03: ticket('A046', 'A03', [line(dishes[1]), line(dishes[0], 2), line(dishes[2])], 3),
  B01: ticket('A045', 'B01', [line(dishes[2]), line(dishes[6], 2), line(dishes[5])], 4),
  C02: ticket('A043', 'C02', [line(dishes[4]), line(dishes[1])], 2),
  C03: ticket('A044', 'C03', [line(dishes[3]), line(dishes[0])], 2),
  D02: ticket('A041', 'D02', [line(dishes[6]), line(dishes[2])], 2),
}
const areas = [
  ['A01', 'A02', 'A03', 'A04', 'B01', 'B02', 'C01', 'C02', 'C03', 'C04'],
  ['D01', 'D02', 'D03', 'D04', 'E01', 'E02'],
]

function seats(id: string) {
  if (id.startsWith('B') || id.startsWith('E')) return 6
  if (['A01', 'A02', 'C03', 'C04'].includes(id)) return 2
  return 4
}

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
  const visible = dishes.filter(item => (item.name + item.category).includes(query.trim()))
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
    {admin !== null && <BackOffice kind="restaurant" receipts={r.history} visible={admin} />}
    {!admin && <>
    <header className="sumi-head">
      <div><Waves />澄川<small>SUMI</small></div>
      <nav aria-label="餐廳功能">
        <button aria-pressed={!ordering} onClick={() => setMenu(false)}><LayoutDashboard size={18} />桌位</button>
        <button aria-pressed={ordering} onClick={() => r.order ? orderFood() : r.show({ name: 'guests' })}><BookOpen size={18} />點餐</button>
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
