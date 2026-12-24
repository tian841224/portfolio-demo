import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, CircleCheck, Download, PackageCheck, Search } from 'lucide-react'
import { bom, issued, materials, ready, stamp, type ForgeProps, type Move } from './model'
import { time } from './plan'
import { nextStep } from './factory'
import { download, lotError, materialBalance, movementSheet, nextLot, qty, signed, unit } from './stockLogic'
import './stock.css'

type Mode = '領料'|'退料'|'收料'
const tabs=['備料領退','庫存補貨','成品入庫','異動紀錄']
const orderStage = (props:ForgeProps) => props.state.jobs[props.order.id].status

function Movement({moves,open}:{moves:Move[],open?:(id:string)=>void}) {
  const dated=moves.some(m=>m.at>=1440)
  return <div className="fgs-ledger" data-dated={dated}>
    {moves.length===0&&<p className="fgs-note">尚無符合的異動紀錄。</p>}
    {moves.map((m,i)=><div className="fgs-entry" key={i}>
      <span>{stamp(m.at,dated)}<small>{m.actor}</small></span>
      <div><strong>{m.kind}　{m.lot}</strong><small>{m.code}</small></div>
      <b data-positive={signed(m)>0}>{signed(m)>0?'+':''}{qty(signed(m))} {unit(m.code)}</b>
      {open&&(m.orderId?<button type="button" onClick={()=>open(m.orderId)}>{m.orderId}<ChevronRight size={14}/></button>:<span>原料倉</span>)}
    </div>)}
  </div>
}

function MovementHistory({state,open}:{state:ForgeProps["state"],open:(id:string)=>void}) {
  const [q,setQ]=useState('')
  const [mode,setMode]=useState('全部')
  const moves=[...state.moves].reverse().sort((a,b)=>b.at-a.at).filter(m=>(mode==='全部'||m.kind===mode)&&
    [m.lot,m.orderId,m.code,m.actor].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  return <>
    <div className="fgs-filters">
      <label className="fgs-query"><Search size={17}/>
        <input type="search" value={q} onChange={e=>setQ(e.target.value)} aria-label="搜尋庫存異動" placeholder="批號、工單、料號或經手人"/>
      </label>
      <select aria-label="異動類型" value={mode} onChange={e=>setMode(e.target.value)}>
        {['全部','收料','領料','退料','入庫','出貨'].map(k=><option key={k}>{k}</option>)}
      </select>
      <button className="fgs-btn" onClick={()=>download('庫存異動',movementSheet(moves))} disabled={!moves.length}>
        <Download size={15}/>匯出 {moves.length} 筆
      </button>
    </div>
    <Movement moves={moves} open={open}/>
  </>
}

function Finish(props:ForgeProps) {
  const {state,order,go,apply}=props
  const job=state.jobs[order.id]
  const waiting=state.work.filter(o=>state.jobs[o.id].status==='待入庫')
  const stored=state.work.filter(o=>state.jobs[o.id].batch)
  const [batch,setBatch]=useState(()=>nextLot(state,'FG'+order.id))
  const inspected=[...job.checks].reverse().find(c=>c.phase==='終檢')
  const canStore=job.status==='待入庫'
  const error=lotError(state,batch)
  return <div className="fgs-grid">
    <section>
      <h2>終檢放行，待入庫 <span>{waiting.length} 張</span></h2>
      {waiting.map(o=><button className="fgs-line" key={o.id} onClick={()=>go('stock',o.id)} aria-pressed={o.id===order.id}>
        <strong>{o.id}　{o.name}</strong><span>{o.quantity} 件</span><ChevronRight size={16}/>
      </button>)}
      {!waiting.length&&<p className="fgs-note">目前沒有待入庫工單。</p>}
      <h2>成品批號 <span>{stored.length} 批</span></h2>
      {stored.map(o=><button className="fgs-line" key={o.id} onClick={()=>go('stock',o.id)} aria-pressed={o.id===order.id}>
        <div><strong>{state.jobs[o.id].batch}</strong><small>{o.id} · {o.name} · {o.quantity} 件</small></div>
        <span>{state.jobs[o.id].status}</span><ChevronRight size={16}/>
      </button>)}
    </section>
    <section className="fgs-ticket">
      <h2>{order.id}　{order.name}<small>{job.status}</small></h2>
      <div className="fgs-details">
        <p>客戶<span>{job.customer}</span></p>
        <p>訂單數量<b>{order.quantity} 件</b></p>
        <p>報工良品<b>{job.good} 件</b></p>
        <p>終檢<span>{inspected?inspected.inspector+' · '+(inspected.pass?'合格':'未通過'):'尚未終檢'}</span></p>
      </div>
      {canStore?<form onSubmit={e=>{e.preventDefault();if(!error)apply({type:'store',id:order.id,lot:batch,qty:order.quantity})}}>
        <label>成品批號<input value={batch} maxLength={20} spellCheck={false} onChange={e=>setBatch(e.target.value.toUpperCase())}/></label>
        {error&&<p className="fgs-error" role="alert">{error}</p>}
        <button className="fgs-action" disabled={!!error}><PackageCheck size={18}/>確認入庫 {order.quantity} 件</button>
      </form>:job.batch?<div>
        <p className="fgs-done"><CircleCheck size={18}/>{job.batch}　{job.status}</p>
        {job.status==='已入庫'&&<button className="fgs-action" type="button" onClick={()=>go('orders',order.id)}>前往訂單交付 <ArrowRight size={16}/></button>}
        <button className="fgs-link" onClick={()=>go('reports',order.id)}>查看生產與檢驗紀錄 <ArrowRight size={15}/></button>
      </div>:<>
        <p>成品須完成終檢並放行，才能整批入庫。</p>
        <button className="fgs-link" onClick={()=>go('quality',order.id)}>查看品管進度 <ArrowRight size={15}/></button>
      </>}
    </section>
  </div>
}

function Ticket({props,code,mode,defaultLot,advance,received}:{
  props:ForgeProps,code:string,mode:Mode,defaultLot:string,
  advance:(code:string)=>void,received:(id:string)=>void
}){
  const {state,order,apply}=props
  const job=state.jobs[order.id]
  const item=materials.find(m=>m.code===code)!
  const row=bom(state,order).find(m=>m.code===code)
  const receive=mode==='收料'
  const issue=mode==='領料'
  const related=state.lots.filter(l=>l.code===code).map(l=>({...l,held:issued(state,order.id,l.code,l.id)}))
  const lots=related.filter(l=>issue?l.quantity>0:l.held>0)
  const [picked,setPicked]=useState(defaultLot)
  const lot=lots.find(l=>l.id===picked)??lots[0]
  const [added,setAdded]=useState(()=>nextLot(state,code))
  const [text,setText]=useState<string|null>(null)
  const remaining=row?Math.max(0,row.required-row.issued):0
  const max=receive?99999:issue?Math.min(remaining,lot?.quantity??0):lot?.held??0
  const recommended=receive?Math.min(max,Math.max(1,materialBalance(state).find(m=>m.code===code)!.deficit)):max
  const n=text===null?recommended:Number(text)
  const lotMessage=receive?lotError(state,added):''
  const bad=!Number.isInteger(n)||n<1||n>max
  const blocked=receive?'':job.status!=='已排程'?'工單'+job.status+'，目前不能領退料。'
    :!issue&&job.started!==undefined?'工單已開工，已投入的材料不能退回。'
    :issue&&!remaining?'這項材料已領足。'
    :!lots.length?(issue?'這項材料沒有庫存，請先收料。':'這項材料沒有可退數量。'):''
  function submit(){
    if(blocked||bad||lotMessage)return
    const lotId=receive?added:lot.id
    const ok=apply(receive?{type:'receive',code,lot:lotId,qty:n}:
      {type:issue?'issue':'return',id:order.id,code,lot:lotId,qty:n})
    if(!ok)return
    setText(null)
    if(receive)received(lotId)
    else {
      const next=issue&&n===remaining?bom(state,order).find(m=>m.code!==code&&m.issued<m.required):undefined
      advance(next?.code??code)
    }
  }
  return <div>
    <div className="fgs-part"><b>{code}</b><span>{item.name}</span></div>
    {blocked?<p className="fgs-note">{blocked}</p>:<form onSubmit={e=>{e.preventDefault();submit()}} noValidate>
      {receive?<label>新原料批號
        <input value={added} maxLength={20} spellCheck={false} onChange={e=>setAdded(e.target.value.toUpperCase())}/>
      </label>:<label>原料批號
        <select value={lot.id} onChange={e=>{setPicked(e.target.value);setText(null)}}>
          {lots.map(l=><option key={l.id} value={l.id}>{l.id}　{issue?'庫存 '+qty(l.quantity):'可退 '+qty(l.held)} {item.unit}</option>)}
        </select>
      </label>}
      <div className="fgs-quantity">
        <label>{mode}數量（{item.unit}）
          <input type="number" min="1" max={max} inputMode="numeric" value={text??recommended}
            onChange={e=>setText(e.target.value)}/>
        </label>
        <button type="button" className="fgs-btn" onClick={()=>setText(null)}>{receive?'建議量':'填入上限'}</button>
      </div>
      {lotMessage&&<p className="fgs-error" role="alert">{lotMessage}</p>}
      {bad?<p className="fgs-error" role="alert">請輸入 1 到 {qty(max)} 的整數。</p>:
        <div className="fgs-preview">
          <span>{receive?'此料庫存':'本批庫存'}</span>
          <b>{qty(receive?related.reduce((s,l)=>s+l.quantity,0):lot.quantity)}</b><ArrowRight size={15}/>
          <b>{qty((receive?related.reduce((s,l)=>s+l.quantity,0):lot.quantity)+(issue?-n:n))} {item.unit}</b>
        </div>}
      <button className="fgs-action" disabled={!!lotMessage||bad}>確認{mode}<ArrowRight size={17}/></button>
    </form>}
  </div>
}

export default function Stock(props:ForgeProps){
  const [tab,setTab]=useState(()=>['待入庫','已入庫','已結案'].includes(orderStage(props))?2:0)
  const key=props.order.id
  return <section className="fgs f-page">
    <div className="fgs-top">
      <h1>庫存領用</h1>
      <div className="fgs-rail" aria-label="倉庫作業" role="group">
        {tabs.map((name,i)=><button key={name} aria-pressed={i===tab} onClick={()=>setTab(i)}>{name}</button>)}
      </div>

    </div>
    {tab===3?<MovementHistory state={props.state} open={id=>{setTab(0);props.go('stock',id)}}/>:tab===2?<Finish key={key} {...props}/>:<Prepare key={key} props={props} tab={tab} change={setTab}/>}
  </section>
}

function Prepare({props,tab,change}:{props:ForgeProps,tab:number,change:(n:number)=>void}){
  const {state,order,go}=props
  const job=state.jobs[order.id]
  const rows=bom(state,order)
  const [selected,select]=useState(()=>rows.find(m=>m.issued<m.required)?.code??order.material)
  const [mode,setMode]=useState<'領料'|'退料'>('領料')
  const [newLot,setNewLot]=useState('')
  const [search,setSearch]=useState('')
  const restock=tab===1
  const moves=[...state.moves].reverse().sort((a,b)=>b.at-a.at).filter(m=>m.orderId===order.id)
  const supply=materialBalance(state)
  const deficits=supply.filter(m=>m.deficit>0)
  const matching=supply.filter(m=>(m.code+m.name).toLowerCase().includes(search.trim().toLowerCase()))
  const code=restock
    ?matching.find(m=>m.code===selected)?.code??matching[0]?.code??selected
    :rows.find(m=>m.code===selected)?.code??order.material
  const row=rows.find(m=>m.code===code)
  const pending=state.work.filter(o=>o.id!==order.id&&state.jobs[o.id].status==='已排程'&&!ready(state,o))
    .sort((a,b)=>a.start-b.start)
  const stock=state.lots.filter(l=>l.code===code)
  const done=ready(state,order)
  const step=nextStep(state,order)
  const selectedCode=(id:string)=>{
    select(id)
    setNewLot('')
  }
  const ticketMode=restock?'收料':mode
  const ticket=<Ticket key={[code,ticketMode,state.moves.length].join(':')} props={props} mode={ticketMode} code={code}
    defaultLot={newLot} received={setNewLot} advance={selectedCode}/>
  const active=job.status==='已排程'
  return <>
    <div className="fgs-grid">
      <section className="fgs-stock">
        {restock?<div>
          <div className="fgs-head">
            <h2>全廠物料 <span data-deficit={!!deficits.length}>{deficits.length?deficits.length+' 項待補':'庫存充足'}</span></h2>
            <label className="fgs-query"><Search size={16}/>
              <input type="search" aria-label="搜尋物料" placeholder="料號或名稱" value={search} onChange={e=>setSearch(e.target.value)}/>
            </label>
          </div>
          <div className="fgs-list">
            <div className="fgs-data"><span>原料／單位</span><span>待領</span><span>庫存</span><span>短缺</span></div>
            {matching.map(m=><button key={m.code} className="fgs-data" onClick={()=>selectedCode(m.code)} aria-pressed={m.code===code}>
              <span><b>{m.code}</b><small>{m.name} · {m.unit}</small></span>
              <span>{qty(m.pending)}</span><span>{qty(m.stock)}</span>
              <strong data-deficit={!!m.deficit}>{m.deficit?qty(m.deficit):'—'}</strong>
            </button>)}
          </div>
          {!matching.length&&<p className="fgs-note">找不到符合的物料。</p>}
          <p className="fgs-note">待領量依所有有效工單計算，含未排程與追加補製。</p>
        </div>:<div>
          <div className="fgs-head">
            <h2>{order.id}　{order.name} <span>{order.quantity} 件{job.extra?' ＋ 補製 '+job.extra+' 件':''}</span></h2>
            <span>{job.customer}　{job.status==='待排程'||job.status==='已撤銷'?job.status:time(order.start)+' 開工預定'}</span>
          </div>
          <div className="fgs-list">
            <div className="fgs-data fgs-bom"><span>原料／單位</span><span>需求</span><span>已領</span><span>庫存</span><span>待領</span></div>
            {rows.map(m=><button className="fgs-data fgs-bom" key={m.code} onClick={()=>selectedCode(m.code)} aria-pressed={code===m.code}>
              <span><b>{m.code}</b><small>{m.name} · {m.unit}</small></span>
              <span>{qty(m.required)}</span><span>{qty(m.issued)}</span><span>{qty(m.stock)}</span>
              <strong data-deficit={!!m.missing}>{m.issued===m.required?<><Check size={14}/>齊</>:qty(m.required-m.issued)}
                {!!m.missing&&<small>缺 {qty(m.missing)}</small>}</strong>
            </button>)}
          </div>
          {active&&done?<div className="fgs-complete"><CircleCheck size={18}/>備料完成
            <button className="fgs-link" onClick={()=>go(step.view,order.id)}>{step.label}<ArrowRight size={16}/></button>
          </div>:!active?<div className="fgs-complete">工單{job.status}
            <button className="fgs-link" onClick={()=>go(step.view,order.id)}>{step.label}<ArrowRight size={16}/></button>
          </div>:null}
        </div>}
      </section>
      <section className="fgs-ticket">
        {restock?<h2>原料收貨<small>{stamp(state.clock)} · 倉管</small></h2>:<div className="fgs-rail" role="group" aria-label="領退類型">
          {(['領料','退料'] as const).map(v=><button key={v} onClick={()=>setMode(v)} aria-pressed={mode===v}>{v}</button>)}
        </div>}
        {restock&&!matching.length?<p className="fgs-note">請重新搜尋並選取要收貨的物料。</p>:ticket}
        {restock&&matching.length>0&&row&&active&&row.issued<row.required?<button className="fgs-link" onClick={()=>{select(code);change(0);setMode('領料')}}>返回 {order.id} 領料 <ArrowRight size={16}/></button>
        :!restock&&row&&!!row.missing&&active?<button className="fgs-link" onClick={()=>{selectedCode(code);setSearch('');change(1)}}>短缺 {qty(row.missing)} {row.unit}，前往補貨 <ArrowRight size={15}/></button>:null}
      </section>
      <section className="fgs-history">
        {restock?<><h2>{code} 在庫批號 <span>{stock.length} 批</span></h2>
          {stock.map(l=><div className="fgs-lot" key={l.id}>
            <span>{l.id}</span><span>{qty(l.quantity)} {unit(l.code)}</span>
          </div>)}</>:<>
          {moves.length>0&&<><h2>工單異動 <span>{moves.length} 筆</span></h2>
            <Movement moves={moves}/></>}
          {pending.length>0&&<div className="fgs-pending">
            <h2>接續備料 <span>另有 {pending.length} 張待領</span></h2>
            {pending.slice(0,3).map(o=>{
              const lack=bom(state,o).filter(m=>m.missing).map(m=>m.code+' 缺 '+qty(m.missing)+' '+m.unit)
              return <button key={o.id} className="fgs-line" onClick={()=>go('stock',o.id)}>
                <span><strong>{o.id}　{o.name}</strong><small>{time(o.start)} 開工預定 · {o.quantity} 件</small></span>
                <span data-deficit={!!lack.length}>{lack.join('、')||'可領料'}</span>
                <ChevronRight size={15}/>
              </button>
            })}
          </div>}
        </>}
      </section>
    </div>
  </>
}
