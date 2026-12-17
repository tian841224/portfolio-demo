import { useState } from 'react'
import { CakeSlice, Coffee, CupSoda, Croissant, Grid2X2, LayoutGrid, PauseCircle, Plus, Store } from 'lucide-react'
import { line, money, ticket, type Product } from '../../../features/pos.ts'
import { Basket } from '../Basket.tsx'
import { Clock, DemoBar, RegisterActions, NoResults, Photo, SearchField } from '../Common.tsx'
import { Dialogs } from '../Dialogs.tsx'
import { useRegister } from '../useRegister.ts'
import './cafe.css'

const groups = [
  ['全部', Grid2X2], ['咖啡', Coffee], ['非咖啡', CupSoda], ['烘焙', Croissant], ['甜點', CakeSlice],
] as const
import { items } from './menu.ts'
import { BackOffice, useOffice } from '../admin/BackOffice.tsx'
const initial = {
  A028: ticket('A028', '內用', [line(items[0], 1, 0, true), line(items[3], 2), line(items[2], 1, 1)]),
  A027: ticket('A027', '外帶', [line(items[1]), line(items[8])]),
}

function Cafe({ reset }: { reset: () => void }) {
  const [admin, setAdmin] = useOffice()
  const r = useRegister({ kind: 'cafe', brand: '日隅 hibi', start: 'A028', orders: initial, sequence: 29 })
  const [group, filter] = useState('全部')
  const [query, search] = useState('')
  const visible = r.products.filter(item => !r.hidden.includes(item.photo) && (group === '全部' || item.category === group) && item.name.includes(query.trim()))
  const all = () => { search(''); filter('全部') }

  return <div className="pos pos-cafe">
    <DemoBar register={r} onReturn={admin ? () => setAdmin(false) : undefined} />
    {admin !== null && <BackOffice kind="cafe" r={r} visible={admin} close={()=>setAdmin(false)}/>}
    {!admin && <>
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
        <RegisterActions register={r} openAdmin={() => setAdmin(true)} size={19} />
      </nav>
      <div className="cafe-user"><Clock /><span>{r.access.user[0]}</span><b>{r.access.user}</b></div>
    </header>
    <main className="pos-work">
      <section className="pos-main" aria-label="點餐台">
        <div className="cafe-tools"><h1>選擇餐點</h1><SearchField value={query} set={search} placeholder="搜尋餐點" /></div>
        <div className="cafe-filters">
          {groups.map(([name, Icon]) => <button key={name} aria-pressed={name === group} onClick={() => filter(name)}><Icon size={18} />{name}</button>)}
        </div>
        <div className="cafe-grid" key={group + query}>
          {visible.map(item => {
            const qty = r.order!.lines.reduce((sum, l) => sum + (l.item.photo === item.photo ? l.qty : 0), 0)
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
    </>}
    <Dialogs r={r} reset={reset} />
  </div>
}

export default function CafePage() {
  const [version, set] = useState(0)
  return <Cafe key={version} reset={() => set(version + 1)} />
}
