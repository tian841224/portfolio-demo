import { useState } from 'react'
import { ArrowRight, Check, Columns3, History, List, Monitor, PackageSearch, PauseCircle, Plus, ScanBarcode, ShoppingBag } from 'lucide-react'
import { barcode, line, money, ticket, type Product } from '../../../features/pos.ts'
import { Basket } from '../Basket.tsx'
import { Clock, DemoBar, NoResults, Photo, SearchField } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
import { useRegister } from '../useRegister.ts'
import './retail.css'

function product(photo: number, name: string, price: number, color: string, category: string, stock: number[], sizes = ['S', 'M', 'L']): Product {
  return { photo, name, price, color, category, stock, variants: sizes.map(s => [s, 0]) }
}
const items = [
  product(0, '機能防風外套', 3280, '鈷藍', '外套', [3, 5, 0]),
  product(1, '重磅寬版短袖', 890, '米白', '上衣', [4, 12, 9]),
  product(2, '多口袋工裝褲', 1980, '橄欖綠', '褲款', [0, 2, 1]),
  product(3, '尼龍斜背包', 1280, '黑', '配件', [10], ['F']),
  product(4, '經典棒球帽', 680, '橘', '配件', [3], ['F']),
  product(5, '復古慢跑鞋', 2680, '銀灰', '鞋款', [2, 2, 3], ['25', '26', '27']),
  product(6, '條紋翻領長袖', 1580, '海軍藍', '上衣', [4, 4, 3]),
  product(7, '純棉帆布提袋', 590, '原胚白', '配件', [0], ['F']),
  product(8, '立領鋪棉背心', 2280, '黑', '外套', [2, 3, 1]),
]
const initial = {
  S108: ticket('S108', '門市', [line(items[0], 1, 1), line(items[1], 2, 1), line(items[4])]),
}
const groups = ['全部', '外套', '上衣', '褲款', '配件', '鞋款']

function Retail({ reset }: { reset: () => void }) {
  const r = useRegister({ kind: 'retail', brand: 'OUTLINE', start: 'S108', orders: initial, sequence: 109 })
  const [admin, setAdmin] = useOffice()
  const [query, setQuery] = useState('')
  const [group, filter] = useState('全部')
  const [grid, display] = useState(false)
  const key = query.trim()
  const search = (s: string) => { setQuery(s); filter('全部') }
  const visible = items.filter(item => (group === '全部' || group === item.category) &&
    ((item.name + item.color + item.category).includes(key) || item.variants.some((_, i) => barcode(item, i).includes(key))))
  const exact = visible.find(item => item.variants.some((_, i) => barcode(item, i) === key))
  const variant = exact?.variants.findIndex((_, i) => barcode(exact, i) === key) ?? 0
  const unavailable = exact && !r.left(exact, variant)
  function scan() {
    if (!exact || unavailable) return
    r.change(line(exact, 1, variant))
    search('')
  }
  return <div className="pos pos-retail">
    <DemoBar register={r} admin={!!admin} toggleAdmin={() => setAdmin(!admin)} />
    {admin !== null && <BackOffice kind="retail" r={r} visible={admin} close={() => setAdmin(false)} />}
    {!admin && <>
    <div className="out-shell">
      <nav aria-label="門市功能" className="out-rail">
        <svg viewBox="0 0 48 42" fill="none" aria-hidden="true">
          <path d="M19 5H43L29 37H5Z" stroke="currentColor" strokeWidth="5" />
          <path d="M31 5L17 37" stroke="currentColor" strokeWidth="5" />
        </svg>
        <button aria-current="page" onClick={() => { search(''); display(false) }}><ShoppingBag />銷售</button>
        <button onClick={() => r.show({ name: 'held' })}><PauseCircle />暫存單{!!r.held.length && <b>{r.held.length}</b>}</button>
        <button onClick={() => r.show({ name: 'history' })}><History />交易紀錄</button>
        <span>YC</span>
      </nav>
      <header className="out-head">
        <strong>OUTLINE</strong>
        <span>中山門市</span>
        <small><Monitor size={16} />POS 01</small>
        <b><Check size={12} />營業中</b><Clock />
      </header>
      <main className="pos-work">
        <Basket r={r} />
        <section className="pos-main">
          <div className="out-title"><h1><PackageSearch />商品查詢</h1>
            <div>
              <button aria-label="清單檢視" aria-pressed={!grid} onClick={() => display(false)}><List size={19} /></button>
              <button aria-label="圖格檢視" aria-pressed={grid} onClick={() => display(true)}><Columns3 size={18} /></button>
            </div>
          </div>
          <div className="out-search">
            <SearchField value={query} set={search} onEnter={scan} prefix={<ScanBarcode size={24} />} placeholder="輸入條碼、商品名稱或顏色" />
            {exact && <button disabled={unavailable} className="pos-primary" onClick={scan}>
              {unavailable ? '缺貨' : <>加入 {exact.variants[variant][0]} <ArrowRight size={16} /></>}
            </button>}
          </div>
          <div className="out-tabs">
            {groups.map(name => <button key={name} aria-pressed={group === name}
              onClick={() => { setQuery(''); filter(name) }}>{name}</button>)}
          </div>
          <div className={grid ? 'out-products is-grid' : 'out-products'} key={key + group}>
            {!grid && !!visible.length && <div className="out-columns"><span>商品 / 條碼</span><span>{exact ? '庫存' : '總庫存'}</span><span>單價</span></div>}
            {visible.map(item => {
              const stock = exact === item ? r.left(item, variant) : item.variants.reduce((sum, _, i) => sum + r.left(item, i), 0)
              const codeIndex = exact === item ? variant : Math.max(0, item.variants.findIndex((_, i) => r.left(item, i)))
              return <button className="out-row" key={item.photo} disabled={!stock} onClick={() => r.show({ name: 'options', item, variant: codeIndex })}>
                <span className="out-name"><Photo item={item} /><span>
                  <b>{item.name}</b>
                  <small>{item.color} · {item.variants[codeIndex][0]}　{barcode(item, codeIndex)}</small>
                </span></span>
                <span className="out-stock" data-low={stock <= 3}>{stock ? stock + ' 件' : '售罄'}</span>
                <strong>{money(item.price)}</strong>
                <i><Plus size={18} /></i>
              </button>
            })}
            {!visible.length && <NoResults clear={() => search('')} />}
          </div>
        </section>
      </main>
    </div>
    </>}
    <Dialogs r={r} reset={reset} />
  </div>
}

export default function RetailPage() {
  const [version, set] = useState(0)
  return <Retail key={version} reset={() => set(version + 1)} />
}
