import { useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, Check, CheckCheck, ChevronRight, Clock3, CookingPot, Inbox, Minus, Plus, Printer, QrCode, ShoppingBag, UserRound, Users } from 'lucide-react'
import { cost, description, line, money, ticket, totals, type Ticket } from '../../../features/pos.ts'
import { Photo } from '../Common.tsx'
import { areas, seats } from '../restaurant/menu.ts'
import type { Ctx } from './BackOffice.tsx'
import { activeChannel, channels, clock, isCounter, minutes, prepKey, stationOf, stations, type Booking, type Channel, type Stage, type WebOrder } from './business.ts'
import { Chip, Page, Panel, Switch } from './Widgets.tsx'

type Props = { c: Ctx }
const statusColor = (stage: Stage) => ({ 待接單: 'orange', 製作中: 'blue', 待交付: 'green', 已完成: 'gray', 已取消: 'red' } as const)[stage]
const fees: Partial<Record<Channel, number>> = { 'Uber Eats': .3, foodpanda: .28 }

const sections = (bill: Ticket) => stations.map((_,i)=>i).filter(i=>bill.lines.some(l=>stationOf(l.item.category)===i))

export function Orders({ c }: Props) {
  const { r, ops } = c
  const [filter, setFilter] = useState('進行中')
  const [channel, setChannel] = useState('全部來源')
  const [cancel, setCancel] = useState('')
  const orders = r.online.filter(o => channel === '全部來源' || channel === o.source)
  const visible = (key: string) => orders.filter(o => key === '進行中' ? !['已完成','已取消'].includes(o.stage) : o.stage === key)
  const list = visible(filter)
  const selected = list.find(o => o.bill.number === ops.focusOrder) || list[0]
  const current = selected?.bill
  function advance(stage: Stage) {
    r.setOnline(r.online.map(o => o === selected ? { ...o, stage } : o))
    if (stage === '待交付') {
      ops.prep({ ...ops.prepared, ...Object.fromEntries(sections(current).map(i=>[prepKey(current,i),current])) })
    }
    if (stage === '已完成') {
      r.record({ ticket: current, method: selected.method, source: selected.source,
        invoice: r.devices.電子發票 ? selected.invoice : undefined, member: selected.member, paid: totals(current).total })
    }
    setCancel('')
    c.setMessage('#' + current.number + ' · ' + (stage === '製作中' ? '已送往廚房' : stage))
  }
  const detail = (o: WebOrder) => {
    const {total, count} = totals(o.bill)
    const fee = Math.round(total * (fees[o.source] || 0))
    return <Panel className="op-ticket" title={'#' + o.bill.number} actions={<Chip color={statusColor(o.stage)}>{o.stage}</Chip>}>
      <div className="op-row"><UserRound size={16}/><strong>{o.name}</strong><span>{o.member || '一般顧客'}</span></div>
      <div className="op-pair"><span>取餐方式</span><b>{o.bill.service} · {o.due}</b></div>
      <div className="op-pair"><span>訂單來源</span><b>{o.source} · {o.time}</b></div>
      <div className="op-lines">{o.bill.lines.map((l,i) => <div key={i} className="op-row">
        <Photo item={l.item}/><div className="op-flex"><b>{l.item.name}</b><small>{description(l)}</small></div><span>× {l.qty}</span><b>{money(cost(l))}</b>
      </div>)}</div>
      {o.bill.note && <p className="op-memo">{o.bill.note}</p>}
      <div className="op-pair"><b>合計 · {count} 件</b><strong>{money(total)}</strong></div>
      <div className="op-pair"><span>{o.method} · {o.stage === '已完成' ? '已入帳' : o.stage === '已取消' ? '已取消' : '模擬預付'}</span><span>{o.invoice}</span></div>
      {!!fee && <div className="op-pair"><span>平台費試算 −{money(fee)}</span><b>預估實收 {money(total-fee)}</b></div>}
      {o.stage === '待接單' && <div className="op-actions">
        {cancel === o.bill.number ? <><button className="op-btn" onClick={() => setCancel('')}>返回</button><button className="op-btn red" onClick={() => advance('已取消')}>確認拒單</button></> :
          <><button className="op-btn" onClick={() => setCancel(o.bill.number)}>拒單</button><button className="op-btn main" onClick={() => advance('製作中')}><Check size={17}/>接單並出單</button></>}
      </div>}
      {o.stage === '製作中' && <div className="op-actions"><button className="op-btn" onClick={() => c.setTab('kitchen')}>查看廚房</button><button className="op-btn main" onClick={() => advance('待交付')}>完成備餐</button></div>}
      {o.stage === '待交付' && <button className="op-btn main" onClick={() => advance('已完成')}><CheckCheck size={17}/>確認交付並入帳</button>}
      {o.stage === '已完成' && r.access.can('invoice') && <button className="op-btn" onClick={() => c.setTab('billing')}>查看對帳</button>}
    </Panel>
  }
  return <Page title="訂單中心" note={c.seed.store.split(' ').at(-1) + ' · ' + ops.pending + ' 筆待接單，' + r.online.filter(o => o.stage === '待交付').length + ' 筆待交付'}
    actions={<><span className="op-row">自動接單 <Switch label="自動接單" value={ops.auto} toggle={v=>{ops.automate(v); c.setMessage(v ? '後續新單會自動送往廚房' : '後續新單需手動確認')}}/></span>
      <button disabled={!r.access.can('catalog')} className="op-btn main" onClick={() => c.setTab('menu')}><Plus size={17}/>模擬新單</button></>}>
    <div className="op-split">
      <Panel className="op-inbox">
        <div className="op-toolbar">
          <div className="op-tabs">{['進行中','待接單','製作中','待交付','已完成','已取消'].map(key =>
            <button key={key} aria-pressed={filter===key} onClick={() => setFilter(key)}>{key}<small>{visible(key).length}</small></button>)}</div>
          <select aria-label="訂單來源" value={channel} onChange={e=>setChannel(e.target.value)}>{['全部來源', ...channels].map(ch=><option key={ch}>{ch}</option>)}</select>
        </div>
        <div className="op-order-list">
          {list.map(o => <button className="op-order" key={o.bill.number} aria-pressed={o===selected} onClick={() => ops.focus(o.bill.number)}>
            <div className="op-pair"><span className="op-row"><b>#{o.bill.number}</b><span data-channel={o.source}>{o.source}</span></span><Chip color={statusColor(o.stage)}>{o.stage}</Chip></div>
            <div className="op-pair"><b>{o.name} · {o.bill.service}</b><strong>{money(totals(o.bill).total)}</strong></div>
            <span className="op-desc">{o.bill.lines.map(l=>l.item.name+' ×'+l.qty).join('、')}</span>
            <div className="op-pair"><small><Clock3 size={13}/> {o.time} 收到</small><small>預計 {o.due} <ChevronRight size={13}/></small></div>
          </button>)}
          {!list.length && <div className="op-blank"><Inbox/>此篩選條件下沒有訂單</div>}
        </div>
      </Panel>
      {selected ? detail(selected) : <Panel><div className="op-blank"><ShoppingBag/>選擇訂單查看內容</div></Panel>}
    </div>
  </Page>
}

export function Kitchen({ c }: Props) {
  const {r,ops} = c
  const [filter, show] = useState(-1)
  const [finished, view] = useState(false)
  const work = [...r.online.filter(o=>o.stage==='製作中').map(o => o.bill), ...(isCounter(c.kind) ? r.history.filter(s=>!s.source).map(s=>s.ticket) : Object.values(r.orders))]
  const jobs = work.flatMap(bill => sections(bill).map(i => ({ bill, i, key: prepKey(bill,i) })))
  const completed = Object.entries(ops.prepared).map(([key,bill]) => ({bill, i:Number(key.split('/')[1]), key}))
  const queue = finished ? completed : jobs.filter(j=>!ops.prepared[j.key])
  function done(bill: Ticket, key: string) {
    const prepared = { ...ops.prepared, [key]: bill }
    ops.prep(prepared)
    if (sections(bill).every(i=>prepared[prepKey(bill,i)])) {
      r.setOnline(r.online.map(o=>o.bill===bill ? {...o,stage:'待交付'} : o))
      c.setMessage('#' + bill.number + ' 已完成備餐')
    }
  }
  return <Page title="廚房出單" note="內用與線上訂單依品項分站。線上訂單全站完成後會轉為待交付。"
    actions={<><button className="op-btn" onClick={()=>view(!finished)}>{finished?'回到製作中':'已完成工作 ' + completed.length}</button>
      <button className="op-btn main" onClick={()=>c.setTab('orders')}>訂單中心<ArrowRight size={15}/></button></>}>
    <div className="op-tabs">{['全部工作站', ...stations].map((name,i)=><button key={name} aria-pressed={filter===i-1} onClick={()=>show(i-1)}>{name}<small>{queue.filter(j=>!i||j.i===i-1).length}</small></button>)}</div>
    <div className="op-kds">{queue.filter(j=>filter===-1||j.i===filter).map(({bill,i,key}) =>
      <Panel key={key} className={'op-prep station-'+i} title={bill.service + (bill.guests?' 桌':'')} actions={<Chip color="blue">{stations[i]}</Chip>}>
        <div className="op-pair"><small>#{bill.number}</small><small>{stations[i]}出單機{ops.prints.includes(key)?' · 已補印':''}</small></div>
        {bill.lines.filter(l=>stationOf(l.item.category)===i).map((l,index)=><div className="op-row" key={index}>
          <Photo item={l.item}/><div className="op-flex"><b>{l.item.name}</b><small>{description(l)}</small></div><strong>× {l.qty}</strong>
        </div>)}
        {bill.note && <p className="op-memo">{bill.note}</p>}
        <div className="op-actions"><button className="op-btn" disabled={!activeChannel(stations[i]+'出單機',r.devices)}
          onClick={()=>{ops.print([key,...ops.prints]);c.setMessage(stations[i]+'出單機 · 已模擬列印 #'+bill.number)}}><Printer size={15}/>{activeChannel(stations[i]+'出單機',r.devices) ? '補印' : '離線'}</button>
          {!finished && <button className="op-btn main" onClick={()=>done(bill,key)}><Check size={16}/>完成出餐</button>}{finished && <Chip color="green">已出餐</Chip>}</div>
      </Panel>)}</div>
    {!queue.some(j=>filter===-1||j.i===filter) && <Panel><div className="op-blank"><CookingPot/>{finished ? '此工作站尚無已出餐項目' : '工作站目前沒有待製作餐點'}</div></Panel>}
  </Page>
}

const tables = areas.flat()
const modes = ['外帶','預約自取','宅配','桌邊點餐','外送']
export function Menu({ c }: Props) {
  const { r, ops } = c
  const dishes=r.products
  const params = new URLSearchParams(useLocation().search)
  const checkout = useRef<HTMLFormElement>(null)
  const [edit, setEdit] = useState(false)
  const [category, choose] = useState('全部')
  const [table, setTable] = useState(tables.find(t=>t===params.get('table')) || 'A03')
  const [source, setSource] = useState<Channel>(params.get('mode') === 'table' ? '桌邊掃碼' : params.get('mode') === 'pickup' ? '掃碼外帶' : '訂餐網站')
  const [mode, setMode] = useState('預約自取')
  const [qty, setQty] = useState<Record<number, number>>({})
  const [note, setNote] = useState('')
  const [time, setTime] = useState('18:30')
  const [member, identify] = useState('')
  const [method, pay] = useState<'信用卡'|'行動支付'>('行動支付')
  const [code, open] = useState(!!params.get('mode'))
  const [draft, setDraft] = useState(ops.hidden)
  const [address, setAddress] = useState('台北市信義區・示範地址')
  const delivery = source==='Uber Eats' || source==='foodpanda'
  const qr = source === '桌邊掃碼' || source === '掃碼外帶'
  const service = delivery ? '外送' : source === '桌邊掃碼' ? '桌邊點餐' : source === '掃碼外帶' ? '外帶' : mode
  const seated = service === '桌邊點餐'
  const shipping = service === '宅配' || service === '外送'
  const available = dishes.filter(d=>!ops.hidden.includes(d.photo)&&!r.hidden.includes(d.photo))
  const items = available.filter(d=>qty[d.photo]).map(d=>line(d,qty[d.photo]))
  const bill = ticket('W'+String(400+r.online.length), seated ? table+' 桌' : service, items)
  const {total,count} = totals(bill)
  const route = useLocation().pathname
  const offline = location.protocol==='file:'
  const link = (offline ? 'SUMI-DEMO' : location.href.split('#')[0]+'#'+route) +
    '?view=admin&tab=menu&mode=' + (seated ? 'table&table='+table : 'pickup')
  function send() {
    if (!count) return
    const id = r.members.find(m=>m.id===member)
    const web: WebOrder = {
      bill: {...bill,note:[shipping && address, note.trim()].filter(Boolean).join(' · ')}, member: id?.id,
      source, method, name: id?.name || '訪客', invoice: '雲端載具', stage: ops.auto ? '製作中' : '待接單',
      time: clock(), due: service==='預約自取' ? time : service==='宅配' ? '明日' : '儘快',
    }
    r.setOnline([web,...r.online])
    ops.focus(bill.number)
    c.setMessage('已收到 #' + bill.number + (ops.auto?' · 已自動接單':' · 待確認'))
    c.setTab('orders')
  }
  const publish = () => {
    choose('全部')
    ops.hide(draft)
    ops.sync('menu', (dishes.length-draft.length)+' 項已更新至 '+channels.filter(ch=>activeChannel(ch,r.devices)).length+' 個通路')
    c.setMessage('已同步各連線通路的線上菜單')
    setEdit(false)
  }
  return <Page title="線上菜單" note={c.seed.store+" · 顧客點餐預覽，送出後可在本頁的訂單中心接單。"}
    actions={<><button className="op-btn" onClick={()=>{
        open(!code);setEdit(false)
        if (!code) requestAnimationFrame(()=>checkout.current?.scrollIntoView?.({block:'start'}))
      }}><QrCode size={16}/>掃碼點餐</button>
      <button className="op-btn main" onClick={()=>{setEdit(!edit);setDraft(ops.hidden)}}>{edit?'返回點餐':'管理菜單'}</button></>}>
    {edit ? <Panel title="多平台菜單同步" actions={<button className="op-btn main" disabled={draft.length===dishes.length} onClick={publish}>發布至各通路</button>}>
      <div className="op-actions">{channels.map(ch=><Chip key={ch} color={activeChannel(ch,r.devices)?'green':'gray'}>{ch}</Chip>)}</div>
      <p className="op-help">{ops.syncs.menu || '選擇線上供應的餐點，至少保留一項。門市菜單獨立供應。'}</p>
      {dishes.map(d=><div key={d.photo} className="op-row op-bordered"><Photo item={d}/><b className="op-flex">{d.name}{r.hidden.includes(d.photo)?'（門市停售）':''}</b>{money(d.price)}
        {!r.hidden.includes(d.photo) && <Switch label={d.name+' 線上供應'} value={!r.hidden.includes(d.photo)&&!draft.includes(d.photo)} toggle={on=>setDraft(on?draft.filter(n=>n!==d.photo):[...draft,d.photo])}/>}</div>)}
    </Panel> : <div className="op-split">
      <div className="op-stack">
        <Panel className="op-storefront">
          <div className="op-cover"><b>{c.kind==='restaurant'?'澄川食堂':c.kind==='cafe'?'日隅咖啡':'日日堡'}</b><span>{c.seed.store.split(' ').slice(1).join('　')}</span></div>
          <div className="op-tabs">{['全部',...new Set(available.map(d=>d.category))].map(cat=><button key={cat} aria-pressed={category===cat} onClick={()=>choose(cat)}>{cat}</button>)}</div>
          <div className="op-products">{available.filter(d=>category==='全部'||d.category===category).map(d=>
            <button key={d.photo} onClick={()=>setQty({...qty,[d.photo]:(qty[d.photo]||0)+1})}><Photo item={d}/>
              <span>{d.name}<small>{money(d.price)}</small></span><b>{qty[d.photo]||<Plus size={16}/>}</b></button>)}</div>
        </Panel>
      {!!count && <button className="op-btn main op-jump" onClick={()=>checkout.current?.scrollIntoView?.({block:'start'})}>
        <ShoppingBag size={16}/>查看訂單 · {count} 件　{money(total)}<ArrowRight size={16}/>
      </button>}
      </div>
      <form ref={checkout} className="op-stack op-checkout" onSubmit={e=>{e.preventDefault();send()}}>
        <Panel title="點餐設定" actions={<Chip color="green">營業中</Chip>} className="op-fields">
          <label>通路<select value={source} onChange={e=>{setSource(e.target.value as Channel);identify('')}}>{channels.filter(ch=>activeChannel(ch,r.devices)).map(ch=><option key={ch}>{ch}</option>)}</select></label>
          {!delivery && !qr && <label>取餐方式<select value={mode} onChange={e=>setMode(e.target.value)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label>}
          {seated && <label>桌號<select value={table} onChange={e=>setTable(e.target.value)}>{tables.map(t=><option key={t}>{t}</option>)}</select></label>}
          {service==='預約自取' && <label>預約自取時間<input type="time" value={time} required onChange={e=>setTime(e.target.value)}/></label>}
          {shipping && <label>收件地址<input required maxLength={56} value={address} onChange={e=>setAddress(e.target.value)}/></label>}
          {(code || qr) && <div className="op-qr"><QRCodeSVG value={link} size={116} marginSize={3}/>
            <div><b>{seated ? table+' 桌掃碼' : '掃碼外帶'}</b>
              <small>{offline ? '離線示範碼，請在本頁模擬掃碼。' : '掃碼開啟獨立展示，跨裝置不共用資料。'}</small>
              <div className="op-actions">{(['桌邊掃碼','掃碼外帶'] as const).map(ch=><button key={ch} type="button" className="op-text" onClick={()=>{setSource(ch);identify('')}}>{ch}</button>)}</div></div>
          </div>}
        </Panel>
        <Panel title={'我的訂單 · '+count+' 件'} className="op-fields">
          {items.map(l=><div className="op-pair" key={l.item.photo}>{l.item.name}
            <div className="op-row"><button type="button" aria-label={'減少'+l.item.name} className="op-btn" onClick={()=>setQty({...qty,[l.item.photo]:l.qty-1})}><Minus size={14}/></button>
            {l.qty}<b>{money(cost(l))}</b></div></div>)}
          {!count && <small>點選餐點即可加入訂單</small>}
          <label>會員<select value={member} onChange={e=>identify(e.target.value)}><option value="">一般顧客</option>
            {r.members.filter(m=>source!=='LINE OA'||m.line).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
          <label>備註<input value={note} onChange={e=>setNote(e.target.value)} maxLength={60} placeholder="餐具份數、口味需求"/></label>
          <label>線上預付<select value={method} onChange={e=>pay(e.target.value as typeof method)}><option>行動支付</option><option>信用卡</option></select></label>
          <small>{r.devices.電子發票?'電子發票存入雲端載具。':''}本頁只模擬付款與送單。</small>
          <button className="op-btn main" type="submit" disabled={!count||(shipping&&!address.trim())}>送出訂單　{money(total)}<ArrowRight size={16}/></button>
        </Panel>
      </form>
    </div>}
  </Page>
}

export function Reservations({c}: Props) {
  const {r,ops} = c
  const [day, change] = useState('今天')
  const [name, write] = useState('')
  const [time, setTime] = useState('18:00')
  const [source, choose] = useState('訂餐網站')
  const [guests, count] = useState(2)
  const [table, pick] = useState('')
  const [member, identify] = useState('')
  const today = ops.reservations.filter(b=>b.day===day).sort((a,b)=>a.time.localeCompare(b.time))
  const available = tables.filter(t=>seats(t)>=guests && !today.some(b=>b.table===t && b.status!=='已取消' && Math.abs(minutes(time)-minutes(b.time))<90))
  const selected = available.includes(table) ? table : available[0]
  function set(b: Booking, status: Booking['status']) {
    ops.reserve(ops.reservations.map(v=>v===b?{...b,status}:v))
    if (status==='已入座') { r.seat(b.table,b.guests,b.member); c.close() }
  }
  const active = today.filter(b=>b.status!=='已取消')
  return <Page title="訂位管理" note="線上與現場訂位共用桌位，每筆預留 90 分鐘。"
    actions={<div className="op-tabs">{['今天','明天','後天'].map(d=><button key={d} aria-pressed={day===d} onClick={()=>change(d)}>{d}</button>)}</div>}>
    <div className="op-split"><Panel title={day+' · '+active.length+' 組訂位'} actions={<span className="op-row"><Users size={16}/>{active.reduce((sum,b)=>sum+b.guests,0)} 位</span>}>
      {today.map(b=><div key={b.id} className="op-res op-bordered">
        <strong>{b.time}</strong><div><b>{b.name} · {b.guests} 位</b><small>{b.source}　{b.table} 桌</small></div>
        <Chip color={b.status==='已確認'?'green':b.status==='待確認'?'orange':'gray'}>{b.status}</Chip>
        <div className="op-actions">{['已確認','待確認'].includes(b.status) && <button className="op-text" onClick={()=>set(b,'已取消')}>取消</button>}
          {b.status==='待確認' && <button className="op-btn" onClick={()=>set(b,'已確認')}>確認訂位</button>}
          {b.status==='已確認' && day==='今天' && <button className="op-btn" disabled={!!r.orders[b.table]} onClick={()=>set(b,'已入座')}>{r.orders[b.table]?'桌位使用中':'入座開桌'}</button>}
        </div>
      </div>)}
      {!today.length && <div className="op-blank"><Users/>尚無訂位</div>}
    </Panel>
    <Panel title="新增訂位"><form className="op-fields" onSubmit={e=>{
      e.preventDefault()
      if (!selected || !name.trim()) return
      ops.reserve([...ops.reservations,{id:ops.reservations.length+1,day,source,name:name.trim(),time,table:selected,guests,status:'待確認',member}])
      write('');identify('');c.setMessage('已新增 '+day+' '+time+' 訂位')
    }}>
      <label>來源<select value={source} onChange={e=>choose(e.target.value)}>{['訂餐網站','Google','LINE OA','電話'].filter(ch=>activeChannel(ch,r.devices)).map(ch=><option key={ch}>{ch}</option>)}</select></label>
      <label>帶入會員<select value={member} onChange={e=>{identify(e.target.value);write(r.members.find(m=>m.id===e.target.value)?.name||'')}}>
        <option value="">非會員</option>{r.members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      <label>訂位人<input required maxLength={16} value={name} onChange={e=>{write(e.target.value);identify('')}} placeholder="顧客稱呼"/></label>
      <div className="op-two"><label>{day}入座時間<input required type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        <label>人數<select value={guests} onChange={e=>count(+e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} 位</option>)}</select></label></div>
      <label>可選桌位<select value={selected||''} onChange={e=>pick(e.target.value)}>{available.map(t=><option key={t} value={t}>{t} 桌 · {seats(t)} 人座</option>)}</select></label>
      {!selected && <small>這個時段已滿，請調整人數或時間。</small>}
      <button className="op-btn main" disabled={!selected||!name.trim()}><Plus size={16}/>新增訂位</button>
    </form></Panel></div>
  </Page>
}
