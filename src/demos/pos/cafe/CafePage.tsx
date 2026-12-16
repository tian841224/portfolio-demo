import { useState } from 'react'
import { CakeSlice, Coffee, CupSoda, Croissant, Grid2X2, History, LayoutGrid, PauseCircle, Plus, Store } from 'lucide-react'
import { line, money, ticket, type Option, type Product } from '../../../features/pos.ts'
import { Basket } from '../Basket.tsx'
import { Clock, DemoBar, NoResults, Photo, SearchField } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { useRegister } from '../useRegister.ts'
import './cafe.css'

const groups = [
  ['全部', Grid2X2], ['咖啡', Coffee], ['非咖啡', CupSoda], ['烘焙', Croissant], ['甜點', CakeSlice],
] as const
const hot: Option[] = [['中杯・熱', 0], ['大杯・熱', 20]]
const iced: Option[] = [['正常冰', 0], ['少冰', 0], ['去冰', 0]]
const milk: Option = ['換燕麥奶', 20]
const espresso: Option = ['加濃縮咖啡', 20]
const sweet: Option[] = [['單份', 0], ['雙人分享', 90]]
const items: Product[] = [
  { photo: 0, name: '經典拿鐵', category: '咖啡', price: 130, variants: hot, extra: milk },
  { photo: 1, name: '冰美式咖啡', category: '咖啡', price: 100, variants: iced, extra: espresso },
  { photo: 2, name: '宇治抹茶歐蕾', category: '非咖啡', price: 150, variants: iced, extra: milk },
  { photo: 3, name: '法式奶油可頌', category: '烘焙', price: 80, variants: [['回烤', 0], ['常溫', 0]], extra: ['加奶油', 15] },
  { photo: 4, name: '冰燕麥拿鐵', category: '咖啡', price: 150, variants: iced, extra: espresso },
  { photo: 5, name: '巴斯克乳酪', category: '甜點', price: 160, variants: sweet, extra: ['加鮮奶油', 15] },
  { photo: 6, name: '卡布奇諾', category: '咖啡', price: 130, variants: hot, extra: milk },
  { photo: 7, name: '柚香氣泡飲', category: '非咖啡', price: 140, variants: iced, extra: ['加蜂蜜', 10] },
  { photo: 8, name: '莓果法式吐司', category: '烘焙', price: 190, variants: sweet, extra: ['加冰淇淋', 40] },
  { photo: 9, name: '濃縮咖啡', category: '咖啡', price: 90, variants: [['單份', 0], ['雙份', 30]] },
  { photo: 10, name: '蜂蜜檸檬紅茶', category: '非咖啡', price: 120, variants: iced, extra: ['加蜂蜜', 10] },
  { photo: 11, name: '提拉米蘇', category: '甜點', price: 150, variants: sweet, extra: ['加冰淇淋', 40] },
]
const initial = {
  A028: ticket('A028', '內用', [line(items[0], 1, 0, true), line(items[3], 2), line(items[2], 1, 1)]),
  A027: ticket('A027', '外帶', [line(items[1]), line(items[8])]),
}

function Cafe({ reset }: { reset: () => void }) {
  const r = useRegister({ kind: 'cafe', brand: '日隅 hibi', start: 'A028', orders: initial, sequence: 29 })
  const [group, filter] = useState('全部')
  const [query, search] = useState('')
  const visible = items.filter(item => (group === '全部' || item.category === group) && item.name.includes(query.trim()))
  const all = () => { search(''); filter('全部') }

  return <div className="pos pos-cafe">
    <DemoBar register={r} />
    <header className="cafe-head">
      <div className="cafe-word">
        <svg viewBox="0 0 44 44" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="22" cy="11" rx="4.5" ry="10.5" transform={'rotate(' + i * 36 + ' 22 22)'} />)}
          <circle cx="22" cy="22" r="6" />
        </svg>
        hibi
      </div>
      <span className="cafe-store"><Store size={16} />日隅咖啡 · 大安店</span>
      <nav aria-label="櫃台功能">
        <button aria-current="page" onClick={all}><LayoutGrid size={18} />點餐台</button>
        <button onClick={() => r.show({ name: 'held' })}><PauseCircle size={19} />暫存單{!!r.held.length && <b>{r.held.length}</b>}</button>
        <button onClick={() => r.show({ name: 'history' })}><History size={19} />交易紀錄</button>
      </nav>
      <div className="cafe-user"><Clock /><span>林</span><b>林小安</b></div>
    </header>
    <main className="pos-work">
      <section className="pos-main" aria-label="點餐台">
        <div className="cafe-tools"><h1>選擇餐點</h1><SearchField value={query} set={search} placeholder="搜尋餐點" /></div>
        <div className="cafe-filters">
          {groups.map(([name, Icon]) => <button key={name} aria-pressed={name === group} onClick={() => filter(name)}><Icon size={18} />{name}</button>)}
        </div>
        <div className="cafe-grid" key={group + query}>
          {visible.map(item => {
            const qty = r.order!.lines.reduce((sum, l) => sum + (l.item === item ? l.qty : 0), 0)
            return <button key={item.photo} className="cafe-tile"
              aria-label={item.name + ' ' + money(item.price) + (qty ? '，已選 ' + qty + ' 件' : '')}
              onClick={() => r.show({ name: 'options', item })}>
              <Photo item={item} />
              {!!qty && <span className="cafe-count">{qty}</span>}
              <span className="cafe-label"><b>{item.name}</b><strong>{money(item.price)}</strong><i><Plus size={19} /></i></span>
            </button>
          })}
          {!visible.length && <NoResults clear={all} />}
        </div>
      </section>
      <Basket r={r} />
    </main>
    <Dialogs r={r} reset={reset} />
  </div>
}

export default function CafePage() {
  const [version, set] = useState(0)
  return <Cafe key={version} reset={() => set(version + 1)} />
}
