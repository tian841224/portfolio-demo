import { useEffect, useState } from 'react'
import { ArrowRight, BadgeCheck, Check, Copy, Headphones, History, Link2, Minus, Plus, ReceiptText, RefreshCw, Search, Send, Tablet } from 'lucide-react'
import { money, totals } from '../../../features/pos.ts'
import { Photo } from '../Common.tsx'
import type { Ctx } from './BackOffice.tsx'
import { activeChannel, clock, duration, hasKitchen, invoiceId, profile, type Devices as Links } from './business.ts'
import { rights } from './access.ts'
import { Chip, Csv, Page, Panel, Summary, Switch } from './Widgets.tsx'
import { download, toCsv } from './csv.ts'

type Props = { c: Ctx }
export function Members({c}: Props) {
  const {r,ops} = c
  const [selected, select] = useState(r.members[0].id)
  const [search, find] = useState('')
  const [add, create] = useState(false)
  const [name, write] = useState('')
  const [campaign, edit] = useState(false)
  const [segment, target] = useState('全部會員')
  const [message, change] = useState('謝謝您的支持，週三回店消費可享會員限定優惠。')
  const clients = r.members.map(m=>profile(m,c.receipts))
  const filtered = clients.filter(m=>(m.name+m.id).toLowerCase().includes(search.trim().toLowerCase()))
  const user = filtered.find(m=>m.id===selected)||filtered[0]
  const frequent = clients.filter(m=>m.visits>=5)
  const audience = (segment==='熟客' ? frequent : segment==='新客' ? clients.filter(m=>m.visits===1) : clients).filter(m=>m.line)
  const earned = clients.reduce((t,m)=>t+m.spend,0)
  return <Page title="會員與行銷" note="線上與門市每筆滿 $100 累積 1 點。消費滿 5 次列入熟客。"
    actions={<><button className="op-btn" onClick={()=>edit(!campaign)}><Send size={15}/>{campaign?'會員清單':'LINE OA 推播'}</button>
      <button className="op-btn main" onClick={()=>{create(!add);edit(false)}}><Plus size={16}/>新增會員</button></>}>
    <Summary data={[[ '全部會員',clients.length+' 人'],['熟客占比',Math.round(frequent.length/clients.length*100)+'%'],['會員累計消費',money(earned)],['已綁定 LINE',clients.filter(m=>m.line).length+' 人']]}/>
    {campaign ? <div className="op-split">
      <Panel title="建立 LINE 推播" actions={<Chip color={r.devices['LINE OA']?'green':'red'}>{r.devices['LINE OA']?'已串接':'未連線'}</Chip>}>
        <div className="op-fields">
          <label>發送對象<select value={segment} onChange={e=>target(e.target.value)}>{['全部會員','熟客','新客'].map(v=><option key={v}>{v}</option>)}</select></label>
          <label>訊息內容<textarea rows={4} value={message} maxLength={180} onChange={e=>change(e.target.value)}/></label>
          <small>僅預覽已綁定 LINE 的示範會員，不會傳送真實訊息。</small>
          <button className="op-btn main" disabled={!audience.length||!message.trim()||!r.devices['LINE OA']} onClick={()=>{
            ops.post([clock()+' · '+segment+' · '+audience.length+' 人　'+message,...ops.campaigns])
            c.setMessage('已建立模擬推播紀錄')
          }}><Send size={15}/>模擬推播給 {audience.length} 人</button>
        </div>
      </Panel>
      <Panel title="訊息預覽"><div className="op-preview"><b>{c.seed.store}</b><p>{message}</p><small>{audience.map(m=>m.name).join('、')||'無符合條件的會員'}</small></div>
        <h2>推播紀錄</h2>{ops.campaigns.length ? ops.campaigns.map((v,i)=><p key={i} className="op-bordered">{v}</p>):<small>尚未推播</small>}</Panel>
    </div> : <>
      {add && <form className="adm-card op-toolbar" onSubmit={e=>{
        e.preventDefault()
        if(!name.trim()) return
        const id='M'+(1000+r.members.length)
        r.setMembers([{id,name:name.trim(),points:0,visits:0,spend:0,line:false},...r.members])
        select(id);find('');write('');create(false);c.setMessage('會員 '+id+' 已建立')
      }}><input required aria-label="會員姓名" placeholder="會員姓名或暱稱" maxLength={16} value={name} onChange={e=>write(e.target.value)}/>
        <button type="submit" disabled={!name.trim()} className="op-btn main">建立會員</button></form>}
      <div className="op-split"><Panel title="會員名冊" actions={<label className="op-search"><Search size={16}/><input type="search" placeholder="姓名、會員編號" aria-label="搜尋會員" value={search} onChange={e=>find(e.target.value)}/></label>}>
        <div className="adm-table"><table><thead><tr><th>會員</th><th>消費次數</th><th>累計消費</th><th>點數</th></tr></thead>
          <tbody>{filtered.map(m=><tr key={m.id} aria-selected={user===m} onClick={()=>select(m.id)}>
            <td><button className="op-person"><span>{m.name[0]}</span><div>{m.name}<small>{m.id}</small></div></button></td>
            <td>{m.visits} 次</td><td>{money(m.spend)}</td><td><b>{m.points}</b></td>
          </tr>)}</tbody></table></div>
        {!filtered.length && <div className="op-blank"><Search/>查無會員</div>}
      </Panel>
      {user && <Panel title={user.name} actions={<Chip color="orange">{user.visits>=5?'熟客':'一般會員'}</Chip>}>
        <div className="op-pair"><span>平均消費</span><b>{money(user.visits ? Math.round(user.spend/user.visits):0)}</b></div>
        <div className="op-pair"><span>可用點數</span><strong>{user.points} 點</strong></div>
        <div className="op-pair">綁定 LINE OA<Switch label="綁定 LINE OA" value={user.line} toggle={line=>r.setMembers(r.members.map(m=>m.id===user.id?{...m,line}:m))}/></div>
        <h2><History size={17}/>消費紀錄</h2>
        {user.sales.map(s=><div key={s.ticket.number} className="op-bordered op-pair"><div>{s.source||'門市'} · #{s.ticket.number}<small>{s.time}</small></div><b>{money(totals(s.ticket).total)}<small>+{Math.floor(totals(s.ticket).total/100)} 點</small></b></div>)}
        {user.visits > user.sales.length && <div className="op-pair"><span>歷史累計 · {user.visits-user.sales.length} 次</span><b>{money(user.spend-user.sales.reduce((t,s)=>t+totals(s.ticket).total,0))}</b></div>}
        {!user.visits && <small>首次結帳時選擇此會員，即可累積點數。</small>}
      </Panel>}</div>
    </>}
  </Page>
}

export function Billing({ c }: Props) {
  const {ops} = c
  const [filter, choose] = useState('全部')
  const [voidId, confirm] = useState('')
  const rows = [
    ...c.receipts.map(s=>({id:s.ticket.number,source:s.source||'門市',method:s.method,amount:totals(s.ticket).total, invoice:s.invoice, time:s.time})),
    ...c.seed.top.slice(0,4).map(([,,sales],i)=>({id:'D10'+(4-i),source:hasKitchen(c.kind)?['門市','Uber Eats','LINE OA','foodpanda'][i]:'門市',method:i===0?'現金':'信用卡',amount:Math.round(sales/c.seed.top[i][1]),invoice:i%2?'雲端載具':'電子發票',time:'示範 · 11:'+ (55-i*12)})),
  ]
  const displayed = rows.filter(row=>filter==='全部'||(filter==='未對帳'&&!ops.reconciled.includes(row.id))||(filter==='已作廢'&&ops.voids.includes(row.id)))
  const pending = displayed.filter(row=>!ops.reconciled.includes(row.id))
  const total = (list: typeof rows)=>list.reduce((t,v)=>t+v.amount,0)
  const state = (row: typeof rows[number]) => !row.invoice ? '未開立' : ops.voids.includes(row.id)?'已作廢':'已開立'
  const csv = [['發票','單號','通路','時間','收款方式','金額','發票狀態','對帳'],...displayed.map(row=>[row.invoice?invoiceId(row.id):'—',row.id,row.source,row.time,row.method,row.amount,state(row),ops.reconciled.includes(row.id)?'已對帳':'未對帳'])]
  return <Page title="發票與對帳" note="含 4 筆歷史樣本與本次交易。模擬發票無效力，作廢僅調整發票狀態。"
    actions={<>{c.r.access.can('export')&&<Csv name="對帳明細" rows={csv}/>}<button className="op-btn main" disabled={!pending.length} onClick={()=>{ops.reconcile([...ops.reconciled,...pending.map(s=>s.id)]);c.setMessage('已核對 '+pending.length+' 筆款項')}}><Check size={15}/>核對 {pending.length} 筆</button></>}>
    <Summary data={[[ '列示收款', money(total(displayed)) ],['待核對金額',money(total(pending))],['已開發票',displayed.filter(v=>state(v)==='已開立').length+' 張'],['作廢發票',displayed.filter(v=>state(v)==='已作廢').length+' 張']]}/>
    <Panel title="跨平台收款明細" actions={<div className="op-tabs">{['全部','未對帳','已作廢'].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>choose(k)}>{k}</button>)}</div>}>
      <div className="adm-table"><table><thead><tr>{['發票號碼','交易來源','支付方式','金額','發票狀態','對帳','操作'].map(key=><th key={key}>{key}</th>)}</tr></thead>
        <tbody>{displayed.map(row=><tr key={row.id}>
          <td><b>{row.invoice ? invoiceId(row.id):'—'}</b><small>{row.invoice}</small></td>
          <td>{row.source} · #{row.id}<small>{row.time}</small></td><td>{row.method}</td><td>{money(row.amount)}</td>
          <td><Chip color={state(row)==='已開立'?'green':'gray'}>{state(row)}</Chip></td>
          <td>{ops.reconciled.includes(row.id)?'已對帳':<button className="op-text" onClick={()=>ops.reconcile([...ops.reconciled,row.id])}>單筆核對</button>}</td>
          <td>{state(row)==='已開立' && (voidId===row.id ?
            <div className="op-actions"><button className="op-text" onClick={()=>confirm('')}>取消</button><button className="op-btn red" onClick={()=>{ops.cancel([...ops.voids,row.id]);confirm('')}}>確認作廢</button></div> :
            <div className="op-actions"><button className="op-text" disabled={!c.r.access.can('export')} onClick={()=>download(invoiceId(row.id)+'.csv',toCsv([['展示副本，無交易效力'],csv[0],csv[displayed.indexOf(row)+1]]))}><Copy size={14}/>副本</button><button onClick={()=>confirm(row.id)}>作廢</button></div>)}</td>
        </tr>)}</tbody></table></div>
      {!displayed.length && <div className="op-blank"><ReceiptText/>沒有符合的項目</div>}
    </Panel>
    <div className="op-two">{[true,false].map(channel=><Panel key={String(channel)} title={channel?'通路彙總':'付款彙總'}>
      {[...new Set(displayed.map(row=>channel?row.source:row.method))].map(key=><div key={key} className="op-pair op-bordered">{key}<b>{money(total(displayed.filter(row=>(channel?row.source:row.method)===key)))}</b></div>)}
    </Panel>)}</div>
  </Page>
}

export function Recipes({ c }: Props) {
  const {r,seed} = c
  const dishes=r.products
  const [id, select] = useState(hasKitchen(c.kind)?6:0)
  const [draft, edit] = useState(r.recipes[id])
  const dish = dishes[id]
  const cost = (formula: Record<string, number>) => seed.stock.reduce((sum,item)=>sum+(formula[item.id]||0)*item.cost,0)
  const next = seed.stock.find(i=>!(i.id in draft))
  const parts = seed.stock.filter(i=>i.id in draft)
  return <Page title="配方與成本" note="BOM 依每份標準用量計算。結帳或線上交付後自動扣料，負值代表待補庫存。"
    actions={<button className="op-btn" onClick={()=>c.setTab('stock')}>查看進出貨<ArrowRight size={16}/></button>}>
    <div className="op-two"><Panel title="菜單成本分析">
      <div className="adm-table"><table><thead><tr><th>品項</th><th>售價</th><th>食材成本</th><th>成本率</th></tr></thead>
        <tbody>{dishes.map(d=><tr key={d.photo} aria-selected={id===d.photo} onClick={()=>{select(d.photo);edit(r.recipes[d.photo])}}>
          <td><button className="op-person"><Photo item={d}/>{d.name}</button></td><td>{money(d.price)}</td>
          <td>{money(+cost(r.recipes[d.photo]).toFixed(2))}</td><td>{(cost(r.recipes[d.photo])/d.price*100).toFixed(1)}%</td>
        </tr>)}</tbody>
      </table></div>
    </Panel><Panel title={dish.name+' · 每份用量'} actions={<Chip color="blue">BOM</Chip>}>
      <div className="op-recipe"><Photo item={dish}/><div>單份成本<strong>{money(+cost(draft).toFixed(2))}</strong></div><div>預估毛利<strong>{money(+(dish.price-cost(draft)).toFixed(2))}</strong></div></div>
      <form className="op-fields" onSubmit={e=>{e.preventDefault();r.setRecipes({...r.recipes,[id]:draft});c.setMessage('已更新配方，從下一筆交易生效')}}>
        {parts.map(item=><div key={item.id} className="op-part">
          <label>食材<select value={item.id} onChange={e=>{const temp={...draft};delete temp[item.id];edit({...temp,[e.target.value]:draft[item.id]})}}>
            {seed.stock.filter(i=>i===item||!(i.id in draft)).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
          <label>用量（{item.unit}）<input type="number" step=".001" min=".001" max="100" required value={draft[item.id]||''} onChange={e=>edit({...draft,[item.id]:+e.target.value})}/></label>
          <button className="op-btn" type="button" aria-label={'移除'+item.name} onClick={()=>{const temp={...draft};delete temp[item.id];edit(temp)}}><Minus size={14}/></button>
          <small>現貨 {c.stockOf(item)} {item.unit} · {money(item.cost)} / {item.unit}</small>
        </div>)}
        <button className="op-btn" type="button" disabled={!next} onClick={()=>next&&edit({...draft,[next.id]:1})}><Plus size={16}/>加入食材</button>
        <button className="op-btn main" disabled={!parts.length}>儲存配方</button>
      </form>
    </Panel></div>
  </Page>
}

function rCapabilities(c:Ctx,role:keyof Ctx['r']['access']['matrix']) {
  return c.r.access.matrix[role].map(right=>rights[right])
}

function useClock() {
  const [now, set] = useState(clock)
  useEffect(()=>{
    const timer = window.setInterval(()=>set(clock()),10000)
    return ()=>window.clearInterval(timer)
  },[])
  return now
}

export function Staff({c}: Props) {
  const {seed,ops} = c
  const now = useClock()
  const team=c.r.access.can('team')
  const staff=team?seed.staff:seed.staff.filter(([name])=>name===c.r.access.user)
  const shifts=team?ops.shifts:ops.shifts.filter(s=>s.name===c.r.access.user)
  const mins = (name: string) => shifts.filter(s=>s.name===name).reduce((n,s)=>n+duration(s,now),0)
  const hours = (n: number) => Math.floor(n/60)+' 小時 '+(n%60)+' 分'
  const hourly = 210
  const rows = [['員工','權限','工時（分）','試算時薪','預估工資'],...staff.map(([name])=>[name,c.roles[name],mins(name),hourly,Math.round(mins(name)*hourly/60)])]
  const total = staff.reduce((n,[name])=>n+mins(name),0)
  return <Page title="員工打卡" note="示範班表按打卡時間計算，跨午夜自動接續。薪資試算採每小時 $210。"
    actions={<>{team&&c.r.access.can('export')&&<Csv name="薪資試算" rows={rows}/>}<button className="op-btn main" onClick={()=>c.setTab('access')}>管理權限<ArrowRight size={16}/></button></>}>
    <Summary data={[[ '門市時間',now ],['出勤中',shifts.filter(v=>!v.end).length+' 人'],['合計工時',hours(total)],['預估工資',money(rows.slice(1).reduce((n,row)=>n+Number(row[4]),0))]]}/>
    <Panel title="當班人員" actions={<Chip color="blue">今日</Chip>}>
      {staff.map(([name])=>{
        const active=ops.shifts.find(s=>s.name===name&&!s.end)
        return <div className="op-staff op-bordered" key={name}>
          <div className="op-person"><span>{name[0]}</span><div>{name}<small>{c.roles[name]}</small></div></div>
          <Chip color={active?'green':'gray'}>{active?'出勤中':'未上班'}</Chip>
          <span>{hours(mins(name))}</span><small>{['收銀',...rCapabilities(c,c.roles[name])].slice(0,4).join(' · ')}</small>
          <button className={'op-btn '+(active?'':'main')} onClick={()=>{
            ops.punch(active ? ops.shifts.map(s=>s===active?{...s,end:clock()}:s) : [{name,start:clock(),end:''},...ops.shifts])
            c.setMessage(name+(active?' 已下班':' 已上班'))
          }}>{active?'下班打卡':'上班打卡'}</button>
        </div>
      })}
    </Panel>
    <Panel title="打卡紀錄" actions={<button className="op-text" onClick={()=>c.setTab('devices')}>人資薪資串接<ArrowRight size={14}/></button>}>
      <div className="adm-table"><table><thead><tr><th>姓名</th><th>上班</th><th>下班</th><th>工時</th><th>試算</th></tr></thead>
        <tbody>{shifts.map((s,i)=><tr key={i}><td>{s.name}</td><td>{s.start}</td><td>{s.end||'出勤中'}</td><td>{hours(duration(s,now))}</td><td>{money(Math.round(duration(s,now)*hourly/60))}</td></tr>)}</tbody>
      </table></div>
    </Panel>
  </Page>
}

export function Headquarters({c}: Props) {
  const {ops,seed,r} = c
  const brand = seed.store.split(' ')[0]
  const [scope, change] = useState('全部品牌')
  const [targets, pick] = useState<string[]>(['中山店','板橋店'])
  const other = c.kind==='cafe'?'澄川':hasKitchen(c.kind)?'日隅咖啡':c.kind==='retail'?'序衣':'森理'
  const stores = [
    {brand,store:seed.store.split(' ').at(-1)!,sales:c.revenue,orders:c.orders},
    {brand,store:'中山店',sales:26740,orders:30},
    {brand,store:'板橋店',sales:19380,orders:24},
    {brand:other,store:'新竹店',sales:17600,orders:38},
  ]
  const filtered = stores.filter(s=>scope==='全部品牌'||s.brand===scope)
  const total = filtered.reduce((n,s)=>n+s.sales,0)
  const orders = filtered.reduce((n,s)=>n+s.orders,0)
  const rows = [['品牌','門市','營業額','訂單數','客單價'],...filtered.map(s=>[s.brand,s.store,s.sales,s.orders,Math.round(s.sales/s.orders)])]
  const product = hasKitchen(c.kind)?'菜單':c.kind==='retail'?'商品目錄':'服務價目表'
  const count = hasKitchen(c.kind) ? r.products.filter(d=>!ops.hidden.includes(d.photo)&&!r.hidden.includes(d.photo)).length : seed.top.length
  return <Page title="連鎖總部" note="今日跨品牌報表。本店含本次交易，其他據點為示範數據。"
    actions={<><select aria-label="篩選品牌" value={scope} onChange={e=>change(e.target.value)}>{['全部品牌',brand,other].map(v=><option key={v}>{v}</option>)}</select><Csv name="跨店報表" rows={rows}/></>}>
    <Summary data={[[ '合計營業額',money(total)],['營運門市',filtered.length+' 間'],['結帳筆數',orders],['平均客單價',money(Math.round(total/orders))]]}/>
    <Panel title="各門市表現">
      <div className="adm-table"><table><thead><tr>{rows[0].map(h=><th key={h}>{h}</th>)}<th>銷售占比</th></tr></thead>
        <tbody>{filtered.map((s,i)=><tr key={s.store}>{rows[i+1].map((v,j)=><td key={j}>{j===2||j===4?money(+v):v}</td>)}
          <td><span className="op-bar"><i style={{width:s.sales/total*100+'%'}}/></span>{(s.sales/total*100).toFixed(1)}%</td></tr>)}</tbody>
      </table></div>
    </Panel>
    <div className="op-two">
      <Panel title={brand+' · 統一'+product+'派發'} actions={<Chip color="blue">{count} 項</Chip>}>
        {stores.slice(1,3).map(({store})=><div key={store} className="op-pair op-bordered">
          <label className="adm-check"><input type="checkbox" checked={targets.includes(store)} onChange={e=>pick(e.target.checked?[...targets,store]:targets.filter(t=>t!==store))}/>{store}</label>
          <small>{ops.dispatched[store] || '待派發'}</small></div>)}
        <button className="op-btn main" disabled={!targets.length} onClick={()=>{
          ops.dispatch({...ops.dispatched,...Object.fromEntries(targets.map(s=>[s,clock()+' 已更新 '+count+' 項']))})
          c.setMessage('已模擬派發至 '+targets.length+' 間分店')
        }}><Send size={15}/>派發{product}</button>
      </Panel>
      <Panel title="分店管理權限">
        {stores.slice(1).map(({brand,store})=><div className="op-pair op-bordered" key={store}><b>{brand} {store}</b>
          <select aria-label={store+'管理權限'} value={ops.access[store]||'僅本店'} onChange={e=>{ops.assign({...ops.access,[store]:e.target.value});c.setMessage(store+' 權限已更新')}}>
            <option>僅本店</option><option>同品牌報表</option><option>總部管理</option></select></div>)}
        <small>展示權限設定，不會修改真實帳號。</small>
      </Panel>
    </div>
  </Page>
}

export function Devices({c}: Props) {
  const {ops,r} = c
  const restaurant = hasKitchen(c.kind)
  const [problem, describe] = useState('')
  const [help, request] = useState(false)
  const integrations: (keyof Links)[] = ['LINE OA','Google','ERP','人資薪資']
  if (restaurant) integrations.unshift('Uber Eats','foodpanda')
  const hardware: (keyof Links)[] = ['電子發票','行動支付','刷卡機','錢箱','掃碼器']
  if (restaurant) hardware.push('熱台出單機','冷台出單機','飲品甜點出單機')
  function action(key: keyof Links) {
    if(key==='ERP') {
      download('ERP-庫存.csv',toCsv([['品號','名稱','庫存','單位成本'],...c.seed.stock.map(s=>[s.id,s.name,c.stockOf(s),s.cost])]))
      return '已輸出庫存'
    }
    if(key==='人資薪資') {
      download('工時串接.csv',toCsv([['姓名','上班','下班','工時分鐘'],...ops.shifts.map(s=>[s.name,s.start,s.end,duration(s,clock())])]))
      return '已輸出打卡紀錄'
    }
    if(key==='Google') return restaurant?'已模擬更新訂位與菜單連結':'已模擬更新商家資料'
    if(key==='LINE OA') return '已同步 '+r.members.filter(m=>m.line).length+' 位示範會員'
    if(key==='Uber Eats'||key==='foodpanda') return '已同步 '+(r.products.filter(d=>!ops.hidden.includes(d.photo)&&!r.hidden.includes(d.photo)).length)+' 項餐點'
    if(key==='錢箱') return '模擬開箱成功'
    if(key==='掃碼器') return '已讀取示範條碼'
    if(key.includes('出單')) return '測試單已列印'
    return '模擬測試成功'
  }
  const link = (key: keyof Links) => <div className="op-row op-bordered" key={key}>
    <div className="op-flex"><b>{key}</b><small>{r.devices[key] ? ops.syncs[key]||'已連線' : '未連線'}</small></div>
    <button className="op-text" disabled={!activeChannel(key,r.devices)} onClick={()=>{
      const result=action(key)
      ops.sync(key,result)
      c.setMessage(key+' · '+result)
    }}>{['ERP','人資薪資'].includes(key)?'匯出':integrations.includes(key)?'同步':'測試'}</button>
    <Switch label={'連線 '+key} value={r.devices[key]} toggle={on=>r.setDevices({...r.devices,[key]:on})}/>
  </div>
  return <Page title="設備與串接" note="在本頁模擬同步、硬體測試與客服工單。所有外部連線均為示範。"
    actions={<button className="op-btn main" onClick={()=>request(!help)}><Headphones size={16}/>IT 支援與客服</button>}>
    {help && <Panel title="支援中心" actions={<button className="op-text" onClick={()=>ops.sync('update','已是最新版本')}>檢查更新</button>}>
      <form className="op-fields" onSubmit={e=>{e.preventDefault();ops.sync('help','模擬工單已建立 · '+problem);describe('')}}>
        <small>{ops.syncs.update || '示範版本 1.0 · 每週檢查更新'}</small>
        <label>問題描述<input value={problem} onChange={e=>describe(e.target.value)} maxLength={120} placeholder="例如出單機無法列印"/></label>
        <button className="op-btn" disabled={!problem.trim()}>建立模擬工單</button><small>{ops.syncs.help}</small>
      </form>
    </Panel>}
    <Panel title={<><Tablet size={18}/>iPad 同步</>} actions={<button className="op-btn" onClick={()=>{ops.sync('ipad',(ops.extra+1)+' 台已同步 · '+Object.keys(r.orders).length+' 筆現場單');c.setMessage('模擬同步完成')}}><RefreshCw size={15}/>立即同步</button>}>
      <div className="op-toolbar"><span className="op-row">主機 1 台　擴充 <button className="op-btn" aria-label="減少擴充台" disabled={!ops.extra} onClick={()=>ops.setExtra(ops.extra-1)}><Minus size={16}/></button>{ops.extra} 台
        <button aria-label="增加擴充台" className="op-btn" disabled={ops.extra>=5} onClick={()=>ops.setExtra(ops.extra+1)}><Plus size={16}/></button></span>
        <small>{ops.syncs.ipad||'可加 1 至 5 台擴充機'}</small></div>
      <div className="op-devices">{Array.from({length:ops.extra+1},(_,i)=><div key={i}><Tablet size={23}/><span>{i===0?'主收銀台':restaurant?['','桌邊點餐','廚房','外帶取餐','二樓點餐','接待櫃台'][i]:'擴充台 '+i}<small>iPad 0{i+1}</small></span><BadgeCheck size={17}/></div>)}</div>
    </Panel>
    <div className="op-two"><Panel title={<><Link2 size={18}/>平台整合</>}>{integrations.map(link)}</Panel>
      <Panel title="收款與周邊設備">{hardware.map(link)}</Panel></div>
  </Page>
}
