import { useState, type CSSProperties } from 'react'
import {
  ArrowDownRight, ArrowUpRight, CalendarDays, ChevronRight, CircleDollarSign,
  Download, ReceiptText, ShoppingBag, UsersRound, Scissors, Droplet, Wind, Sparkles, Waves,
} from 'lucide-react'
import { money } from '../../../features/pos.ts'
import type { Ctx } from './BackOffice.tsx'
import { RevenueChart } from './RevenueChart.tsx'
import { download, toCsv } from './csv.ts'

const percent = (ratio: number) => (100 * ratio).toFixed(1) + '%'

function Metrics({ c }: { c: Ctx }) {
  const { change, seed, revenue, orders, guests, average, receipts } = c
  const yesterday = c.days.at(-2)![1]
  const labor = seed.labor.cost / revenue
  const unit = c.kind === 'retail' ? ' 件' : c.kind === 'salon' ? ' 人次' : c.kind === 'restaurant' ? ' 人' : ' 份'
  const metrics = [
    { title: '今日營業額', value: money(revenue), icon: CircleDollarSign, diff: change, caption: '較昨日同時段' },
    { title: '結帳筆數', value: orders, icon: ReceiptText, diff: orders / seed.prior.orders - 1,
      caption: receipts.length ? '含本次試用 ' + receipts.length + ' 筆' : '較昨日同時段' },
    { title: '平均客單價', value: money(average), icon: ShoppingBag, diff: (revenue / orders) / (yesterday / seed.prior.orders) - 1,
      caption: seed.guestLabel + ' ' + guests + unit },
    { title: '人力成本占比', value: percent(labor), icon: UsersRound,
      diff: labor / (seed.prior.labor / yesterday) - 1, caption: '工時 ' + seed.labor.hours + ' 小時', inverse: true },
  ]
  return <section className="adm-kpis" aria-label="今日指標">
    {metrics.map(({title, icon: Icon, value, diff, caption, inverse}) => <div key={title}>
      <span><Icon size={17}/>{title}</span>
      <strong>{value}</strong>
      <small><b className={(diff >= 0) !== !!inverse ? 'up' : 'down'} title="較昨日同時段的變動幅度">
        {diff >= 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}{percent(Math.abs(diff))}
      </b>{caption}</small>
    </div>)}
  </section>
}

function PaymentMix({ c }: { c: Ctx }) {
  const { revenue, cashShare } = c
  const cash = Math.round(revenue * cashShare)
  const credit = revenue - cash - c.mobile
  const methods: [string, number][] = [['信用卡', credit], ['現金', cash]]
  if (c.mobile) methods.push(['行動支付', c.mobile])
  return <section className="adm-card bo-mix" aria-labelledby="mix-title">
    <header className="bo-card-head">
      <h2 id="mix-title">付款方式</h2>
      <button className="bo-more" onClick={() => c.report('detail')}>查看明細<ChevronRight size={15}/></button>
    </header>
    <div role="img" className="bo-ring" aria-label={'現金 ' + percent(cashShare) + '，信用卡 ' + percent(credit/revenue) + (c.mobile ? '，行動支付 ' + percent(c.mobile/revenue) : '')}
      style={{'--split': credit/revenue * 360 + 'deg', '--cash-end': (credit+cash)/revenue * 360 + 'deg'} as CSSProperties}>
      <div>收款總額<strong>{money(revenue)}</strong></div>
    </div>
    <dl>{methods.map(([title, amount]) => <div key={title}>
      <dt>{title}</dt><dd>{percent(amount/revenue)}</dd><dd>{money(amount)}</dd>
    </div>)}</dl>
  </section>
}

const serviceIcons: Record<string, typeof Scissors> = {
  設計剪髮: Scissors, 質感染髮: Droplet, 柔霧燙髮: Wind, 深層護髮: Sparkles, 頭皮養護: Waves,
}

function Ranking({ c }: { c: Ctx }) {
  const [quantity, setQuantity] = useState(false)
  const {kind, ranked, seed} = c
  const entries = quantity ? [...ranked].sort((a,b) => b[1][0] - a[1][0]) : ranked
  const unit = kind === 'salon' ? '次' : kind === 'retail' ? '件' : '份'
  return <section className="adm-card bo-ranking" aria-labelledby="rank-title">
    <header className="bo-card-head">
      <h2 id="rank-title">{kind === 'salon' ? '熱門服務' : '熱銷品項'}</h2>
      <button className="bo-more" onClick={() => c.report('items')}>完整報表<ChevronRight size={15}/></button>
    </header>
    <table>
      <thead><tr><th>排名</th><th>{kind === 'salon' ? '服務' : '品項'}名稱</th>
        {['銷量','銷售額'].map((name,i) => <th key={name} aria-sort={quantity === (i === 0) ? 'descending' : 'none'}>
          <button onClick={() => setQuantity(i === 0)}>{name}<span aria-hidden="true">{quantity === (i === 0) ? '↓' : '↕'}</span></button>
        </th>)}
      </tr></thead>
      <tbody>{entries.slice(0, 5).map(([name,[qty,amount]], i) => {
        const Icon = serviceIcons[name] ?? Sparkles
        const photo = c.r.products.find(d=>d.name===name)?.image ?? seed.top.find(row => row[0] === name)?.[3] ??
          c.receipts.flatMap(r => r.ticket.lines).find(line => line.item.name === name)?.item.photo
        return <tr key={name}><td>{String(i + 1).padStart(2,'0')}</td><td><div>
          {kind === 'salon' ? <span className="bo-service"><Icon size={17}/></span> :
            <span aria-hidden="true" className="pos-photo" data-photo={photo} style={{'--photo': photo} as CSSProperties}/>}
          {name}
        </div></td><td>{qty} {unit}</td><td>{money(amount)}</td></tr>
      })}</tbody>
    </table>
  </section>
}

function StockAlerts({c}: {c: Ctx}) {
  const {low, stockOf, setTab} = c
  const ordered = [...low].sort((a,b) => stockOf(a) / a.safety - stockOf(b) / b.safety)
  return <section className="adm-card bo-stock-note" aria-labelledby="stock-title">
    <header className="bo-card-head">
      <h2 id="stock-title">庫存提醒 <small>{low.length}</small></h2>
      <button className="bo-more" onClick={() => setTab('stock')}>全部庫存<ChevronRight size={15}/></button>
    </header>
    {low.length ? <ul className="adm-alerts">
      {ordered.slice(0, 4).map(item => {
        const left = stockOf(item)
        return <li key={item.id}>
          <div><strong>{item.name}</strong> <b className={'adm-chip '+(left ? 'warn' : 'bad')}>{left ? '偏低' : '缺貨'}</b>
            <small>{c.kind === 'retail' && item.spec + ' · '}剩 {left} {item.unit} ／ 安全量 {item.safety} {item.unit}</small>
          </div>
          <button aria-label={'補貨 ' + item.name + ' ' + item.spec} onClick={() => c.restock(item)}>補貨</button>
        </li>
      })}
    </ul> : <p className="adm-empty">所有品項庫存充足。</p>}
  </section>
}

export function Overview({ c }: { c: Ctx }) {
  function daily() {
    const rows = [
      ['門市','日期','營業額','結帳筆數','平均客單價',c.seed.guestLabel,'人力成本','現金','信用卡','行動支付'],
      [c.seed.store, c.today, c.revenue, c.orders, c.average, c.guests, c.seed.labor.cost,
        Math.round(c.revenue*c.cashShare), c.revenue - Math.round(c.revenue*c.cashShare) - c.mobile, c.mobile],
      [], ['時段', '營業額'], ...c.hours.map((value, i) => [c.slot(i), value]),
    ]
    const file = c.seed.store + '-營運日報-' + c.today.replaceAll('/', '') + '.csv'
    download(file, toCsv(rows))
    c.setMessage('已下載營運日報')
  }
  return <>
    <header className="adm-head bo-daily">
      <h1>營運總覽</h1>
      <time><CalendarDays size={16}/> {c.today} <span>週{'日一二三四五六'[new Date().getDay()]}</span></time>
      <button disabled={!c.r.access.can('export')} onClick={daily}><Download size={16}/>下載日報</button>
    </header>
    <Metrics c={c}/>
    <div className="adm-grid">
      <RevenueChart c={c}/>
      <PaymentMix c={c}/>
      <Ranking c={c}/>
      {c.r.access.can('stock') ? <StockAlerts c={c}/> :
        <section className="adm-card"><h2>庫存提醒</h2><p className="op-help">此角色沒有庫存檢視權限。</p></section>}
    </div>
  </>
}
