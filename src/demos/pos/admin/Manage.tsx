import { useState } from 'react'
import { BellRing, Check, LockKeyhole, Plus, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { money, totals, type Ticket } from '../../../features/pos.ts'
import { Photo } from '../Common.tsx'
import { rights, roles, type Right } from './access.ts'
import { prepKey, stationOf } from './business.ts'
import type { Role } from './data.ts'
import type { Ctx } from './BackOffice.tsx'
import type { CloseRecord } from './useOperations.ts'
import { Chip, Csv, Page, Panel, Summary, Switch } from './Widgets.tsx'

type Props={c:Ctx}
export function Access({c}:Props) {
  const a=c.r.access
  const [name,write]=useState('')
  const [role,choose]=useState<Role>('收銀員')
  const admin=a.role==='店長'
  const duplicate=a.staff.some(([n])=>n.toLowerCase()===name.trim().toLowerCase())
  return <Page title="角色與權限" note="切換示範人員即可試用該角色的操作範圍。只有店長可以調整角色與權限。"
    actions={<label className="ops-login"><UserRound size={17}/>體驗身分<select value={a.user} onChange={e=>a.login(e.target.value)}>
      {a.staff.map(([user,role])=><option key={user} value={user}>{user} · {role}</option>)}
    </select></label>}>
    <div className="op-split">
      <Panel title="功能權限" actions={<Chip color={admin?'green':'blue'}>{admin?'即時套用':'檢視模式'}</Chip>}>
        <div className="adm-table"><table className="ops-matrix"><thead><tr><th>操作項目</th>{roles.map(r=><th key={r}>{r}</th>)}</tr></thead>
        <tbody>{(Object.keys(rights) as Right[]).map(key=><tr key={key}><td>{rights[key]}</td>{roles.map(r=><td key={r}>
          {r==='店長'?<Check size={17}/>:key==='settings'?<LockKeyhole size={14}/>:
          <input aria-label={r+' '+rights[key]} disabled={!admin} type="checkbox" checked={a.matrix[r].includes(key)} onChange={e=>{
            a.configure({...a.matrix,[r]:e.target.checked?[...a.matrix[r],key]:a.matrix[r].filter(k=>k!==key)})
            c.setMessage(r+' 的權限已更新')
          }}/>}
        </td>)}</tr>)}</tbody></table></div>
      </Panel>
      <Panel title="門市成員" actions={<UsersRound size={17}/>}>
        {a.staff.map(([n,position],i)=><div key={n} className="op-pair op-bordered"><b>{n}{n===a.user&&<small>目前使用者</small>}</b>
          <select value={position} aria-label={n+' 的角色'} disabled={!admin||i===0||n===a.user}
            onChange={e=>a.setStaff(a.staff.map(([user,r])=>[user,user===n ? e.target.value as Role : r]))}>
            {roles.map(r=><option key={r}>{r}</option>)}</select>
        </div>)}
        {admin && <form className="op-fields" onSubmit={e=>{
          e.preventDefault()
          if(name.trim()&&!duplicate){a.add(name.trim(),role);write('');c.setMessage('已新增門市人員')}
        }}>
          <h2>新增員工</h2><label>員工姓名<input maxLength={14} required value={name} onChange={e=>write(e.target.value)} placeholder="輸入姓名或暱稱"/></label>
          {duplicate&&<small role="alert">此名稱已存在</small>}
          <label>指派角色<select value={role} onChange={e=>choose(e.target.value as Role)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label>
          <button className="op-btn main" disabled={!name.trim()||duplicate}><Plus size={16}/>新增員工</button>
        </form>}
        <p className="op-help">所有人員均可收銀與個人打卡。系統管理保留給店長，僅在此展示頁模擬權限。</p>
      </Panel>
    </div>
  </Page>
}

export function Products({c}:Props) {
  const {r}=c
  const [adding,show]=useState(false)
  const [name,write]=useState('')
  const [template,choose]=useState(0)
  const [price,change]=useState('')
  const exists=r.products.some(p=>p.name===name.trim())
  const [rates,edit]=useState(()=>r.products.map(p=>String(p.price)))
  const [excluded,toggle]=useState(r.hidden)
  const valid=rates.every(price=>/^[1-9]\d{0,5}$/.test(price))
  return <Page title="商品管理" note="調整售價與門市供應狀態。新價格適用於之後加入的品項，已開單的餐點保留原價。"
    actions={<><button className="op-btn" onClick={()=>show(!adding)}><Plus size={16}/>新增商品</button><button className="op-btn main" disabled={!valid||excluded.length===rates.length} onClick={()=>{
      r.setProducts(r.products.map((p,i)=>p.price===+rates[i]?p:{...p,price:+rates[i]}))
      r.hide(excluded);c.setMessage('已更新門市與線上供應狀態')
    }}><Check size={15}/>儲存商品</button></>}>
    {adding&&<Panel title="新增商品">
      <form className="op-fields" onSubmit={e=>{
        e.preventDefault()
        if(!name.trim()||exists)return
        const photo=r.products.length
        const original=r.products[template]
        const item={...original,photo,image:original.image??original.photo,name:name.trim(),price:+price}
        r.setProducts([...r.products,item]);r.setRecipes({...r.recipes,[photo]:{...r.recipes[template]}})
        edit([...rates,price]);write('');change('');show(false);c.setMessage('已新增 '+item.name)
      }}>
        <div className="op-two"><label>商品名稱<input required maxLength={18} value={name} onChange={e=>write(e.target.value)}/></label>
          <label>新商品售價<input required type="number" min="1" max="999999" value={price} onChange={e=>change(e.target.value)}/></label></div>
        <label>沿用商品的分類、照片、規格與配方<select value={template} onChange={e=>choose(+e.target.value)}>
          {r.products.map((item,i)=><option value={i} key={i}>{item.category} · {item.name}</option>)}</select></label>
        {exists&&<p role="alert" className="adm-error">商品名稱重複</p>}
        <button className="op-btn main" disabled={!name.trim()||exists}>建立並上架</button>
      </form>
    </Panel>}
    <Panel title={'商品清單 · '+r.products.length+' 項'} actions={<Chip color="green">供應中 {rates.length-excluded.length}</Chip>}>
      {!valid && <p role="alert">售價須為 1 至 999999 的整數。</p>}
      {excluded.length===rates.length&&<p role="alert">至少保留一個供應中的品項。</p>}
      {r.products.map((item,i)=><div className="op-row op-bordered ops-item" key={i}><Photo item={item}/>
        <div className="op-flex"><b>{item.name}</b><small>{item.category} · {item.variants.map(([n])=>n).join('、')}</small></div>
        <label>單價<input aria-label={item.name+' 售價'} inputMode="numeric" maxLength={6} value={rates[i]} onChange={e=>edit(rates.map((v,k)=>k===i?e.target.value:v))}/></label>
        <Switch label={item.name+' 供應'} value={!excluded.includes(i)} toggle={on=>toggle(on?excluded.filter(v=>v!==i):[...excluded,i])}/>
      </div>)}
    </Panel>
  </Page>
}

function jobs(t:Ticket) {
  return [...new Set(t.lines.map(l=>stationOf(l.item.category)))].map(i=>prepKey(t,i))
}
export function Pickup({c}:Props) {
  const {ops}=c
  const sales=c.receipts.filter(s=>!s.source)
  const state=(t:Ticket)=>ops.collected.includes(t.number)?2:jobs(t).every(k=>ops.prepared[k])?1:0
  return <Page title="取餐叫號" note="櫃檯及自助機付款後進入製作佇列。各工作站完成出餐即可叫號。"
    actions={<button className="op-btn main" onClick={()=>c.setTab('kitchen')}>廚房出單</button>}>
    <div className="ops-calls">{['製作中','待取餐','已取餐'].map((label,i)=>{
      const orders=sales.filter(s=>state(s.ticket)===i)
      return <Panel title={label} key={label} actions={<Chip color={i===1?'green':'gray'}>{orders.length} 筆</Chip>}>
        {!orders.length&&<div className="op-blank"><BellRing/>尚無{label}訂單</div>}
        {orders.map(({ticket:t})=><div key={t.number} className="op-bordered op-fields">
          <div className="op-pair"><strong>#{t.number}</strong>{t.service}</div>
          {t.lines.map((l,k)=><div key={k} className="op-row"><Photo item={l.item}/>{l.item.name} × {l.qty}</div>)}
          {i===0&&<button className="op-btn" onClick={()=>ops.prep({...ops.prepared,...Object.fromEntries(jobs(t).map(k=>[k,t]))})}>完成備餐</button>}
          {i===1&&<div className="op-actions"><button className="op-btn main" onClick={()=>{ops.call([t.number,...ops.called.filter(id=>id!==t.number)]);c.setMessage('請 '+t.number+' 至櫃台取餐')}}><BellRing size={16}/>{ops.called.includes(t.number)?'再次叫號':'叫號'}</button>
          <button className="op-btn" disabled={!ops.called.includes(t.number)} onClick={()=>ops.collect([...ops.collected,t.number])}>確認取餐</button></div>}
        </div>)}
      </Panel>
    })}</div>
    {ops.called.some(id=>!ops.collected.includes(id))&&<Panel title="取餐顯示"><div className="ops-numbers">{[...new Set(ops.called)].filter(id=>!ops.collected.includes(id)).map(id=><b key={id}>{id}</b>)}</div></Panel>}
  </Page>
}

const statement=(s:CloseRecord)=>
  [['班別','經手人','結算時間','筆數','實收','現金','信用卡','行動支付','備用金','實點','差額','備註'],
    [s.id,s.user,s.time,s.count,s.revenue,s.cash,s.card,s.mobile,s.float,s.counted,s.counted-s.cash-s.float,s.note],[],...s.commissions]

export function Settlement({c}:Props) {
  const {ops,receipts,seed,r,salon}=c
  const [opening,change]=useState('1000')
  const [actual,count]=useState('')
  const [note,write]=useState('')
  const [confirm,review]=useState(false)
  const last=ops.closings[0]
  const pending=receipts.slice(0,receipts.length-(last?.through||0))
  const amount=(method?:string)=>pending.filter(s=>!method||s.method===method).reduce((n,s)=>n+totals(s.ticket).total,0)
  const start=last?0:seed.hours.reduce((t,v)=>t+v,0)
  const revenue=start+amount()
  const cash=Math.round(start*seed.cash)+amount('現金')
  const mobile=amount('行動支付')
  const card=revenue-cash-mobile
  const expected=cash+Number(opening)
  const diff=Number(actual)-expected
  const size=pending.length+(last?0:seed.orders)
  const valid=[opening,actual].every(v=>/^\d{1,9}$/.test(v)) && size>0 && (!diff || !!note.trim())
  const base=[Math.round(start*.4),Math.round(start*.35),start-Math.round(start*.4)-Math.round(start*.35)]
  const share=salon?.team.map((p,i)=>{
    const payments=pending.filter(s=>s.ticket.stylist===p.name)
    const sales=(base[i]||0)+payments.reduce((n,s)=>n+totals(s.ticket).total,0)
    const fee=Math.round((base[i]||0)*p.initialRate/100)+payments.reduce((n,s)=>n+Math.round(totals(s.ticket).total*(s.ticket.rate??p.rate)/100),0)
    return [p.name,(last?0:[5,5,4][i]||0)+payments.length,sales,p.rate+'%',fee]
  })||[]
  const commissions=salon?[['設計師','結帳筆數','業績','目前抽成率','應付抽成'],...share]:[]
  function submit() {
    if(!valid) return
    if(!confirm) return review(true)
    ops.closeShift([{id:'S'+String(ops.closings.length+1).padStart(3,'0'),time:new Date().toLocaleString('zh-TW',{hour12:false}),
      user:r.access.user,count:size,revenue,cash,card,mobile,float:Number(opening),counted:Number(actual),note,through:receipts.length,commissions},...ops.closings])
    count('');write('');review(false);c.setMessage('結算完成，已開啟下一班')
  }
  return <Page title={salon?'業績與結算':'交班結算'} note={last?'僅計入上次結算後的新交易。':'本班含今日示範業績及本次交易。結算後可下載班別明細。'}
    actions={<Chip color="green">{r.access.user} · 第 {ops.closings.length+1} 班</Chip>}>
    <Summary data={[[ '本班實收',money(revenue)],['現金',money(cash)],['信用卡',money(card)],['行動支付',money(mobile)]]}/>
    <div className="op-split"><div className="op-stack">
      {salon&&<Panel title="設計師業績" actions={<Chip color="blue">應付抽成 {money(share.reduce((n,row)=>n+Number(row[4]),0))}</Chip>}>
        <div className="adm-table"><table><thead><tr>{commissions[0].map(v=><th key={v}>{v}</th>)}</tr></thead>
          <tbody>{share.map(row=><tr key={row[0]}>{row.map((v,j)=><td key={j}>{j===2||j===4?money(+v):v}</td>)}</tr>)}</tbody>
        </table></div><p className="op-help">按每筆折後實收與結帳當時的抽成率計算，四捨五入至整元。</p>
      </Panel>}
      <Panel title={'本班交易 · '+size+' 筆'} actions={r.access.can('sales')&&<button className="op-text" onClick={()=>c.report('detail')}>結帳明細</button>}>
        {pending.map(s=><div key={s.ticket.number} className="op-pair op-bordered"><span>#{s.ticket.number} · {s.ticket.service}<small>{s.clerk}　{s.time}</small></span>{s.method}<b>{money(totals(s.ticket).total)}</b></div>)}
        {!last && <div className="op-pair">今日示範交易 · {seed.orders} 筆<b>{money(start)}</b></div>}
        {!size&&<p className="op-help">本班尚未收款，無須再次結算。</p>}
      </Panel>
    </div>
    <Panel title="現金盤點">
      <form className="op-fields" onSubmit={e=>{e.preventDefault();submit()}} onChange={()=>review(false)}>
        <label>開班備用金<input inputMode="numeric" value={opening} onChange={e=>change(e.target.value)}/></label>
        <div className="op-pair">應有現金<strong>{Number.isFinite(expected)?money(expected):'—'}</strong></div>
        <label>實點現金<input inputMode="numeric" placeholder="含備用金" value={actual} onChange={e=>count(e.target.value)}/></label>
        <button type="button" className="op-btn" onClick={()=>{count(String(expected));review(false)}}>帳實相符，帶入金額</button>
        <div className="op-pair">盤點差額<b className={diff?'down':'up'}>{actual&&Number.isFinite(diff)?money(diff):'—'}</b></div>
        <label>{diff&&actual?'差額原因（必填）':'交班備註'}<input value={note} onChange={e=>write(e.target.value)} maxLength={80}/></label>
        {confirm&&<p className="op-memo">將結清本班 {size} 筆交易，合計 {money(revenue)}。確認後開啟下一班。</p>}
        <button className="op-btn main" disabled={!valid}>{confirm?'確認結算':'結算本班'}</button>
      </form>
    </Panel></div>
    <Panel title="結算紀錄">{ops.closings.length===0&&<small>本次尚未結算</small>}
      {ops.closings.map(s=><div className="op-toolbar op-bordered" key={s.id}><div><b>{s.id} · {s.user}</b><small>{s.time}　{s.note}</small></div>
        <span>{s.count} 筆 · {money(s.revenue)}　差額 {money(s.counted-s.float-s.cash)}</span>
        {r.access.can('export')&&<Csv name={'結算單-'+s.id} rows={statement(s)}/>}</div>)}
    </Panel>
  </Page>
}
