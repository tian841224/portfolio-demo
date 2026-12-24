import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpDown, Check, ChevronRight, Pencil, Plus, Search, TriangleAlert } from 'lucide-react'
import { Drawing } from './Drawing'
import { Handover } from './Handover'
import { Prompt } from './Prompt'
import { canEdit, customers, nextStep, orderFrom } from './factory'
import { available, bom, dayOf, locked, materials, planned, products, stamp, type Factory, type ForgeProps, type Sale } from './model'
import { dueText, earliest, finish, late, line, machines, operations, time, type Order } from './plan'
import './work.css'

function SaleForm({state,order,apply,close,edit}:{close:()=>void,edit:boolean}&ForgeProps){
  const job=state.jobs[order.id]
  const first=Math.ceil((state.clock-480)/15)
  const [customer,setCustomer]=useState(edit?job.customer:customers[0])
  const [part,setPart]=useState(edit?order.part:'plate' as Sale['part'])
  const [amount,setAmount]=useState(edit?String(order.quantity):'12')
  const [due,setDue]=useState(Math.max(edit?order.due:36,first+1))
  const quantity=Number(amount)
  const sale={customer,part,quantity,due}
  const sample=orderFrom(edit?order.id:'preview',sale,dayOf(state))
  const badQty=!Number.isInteger(quantity)||quantity<1||quantity>60
  const error=badQty?'請輸入 1 到 60 的整數':first+sample.duration>48?'本班剩餘的工時不足，請調低數量':''
  const slot=!error&&earliest([...planned(state).filter(o=>o.id!==sample.id),sample],sample,
    state.maintenance.filter(m=>!m.cancelled),state.faults,first,false)
  return <Prompt title={edit?'編輯訂單 '+job.sales:'新增訂單'} close={close}>
    <form onSubmit={e=>{
      e.preventDefault()
      if(!error&&apply({type:'sale',data:sale,id:edit?order.id:undefined}))close()
    }}>
      <div className="fw-fields">
        <label className="f-field">客戶<select value={customer} onChange={e=>setCustomer(e.target.value)}>
          {customers.map(c=><option key={c}>{c}</option>)}
        </select></label>
        <label className="f-field">產品<select value={part} onChange={e=>setPart(e.target.value as Sale['part'])}>
          {products.map(p=><option key={p.part} value={p.part}>{p.name}</option>)}
        </select></label>
        <label className="f-field">訂購數量（件）<input type="number" min={1} max={60} required inputMode="numeric" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <label className="f-field">今日交期<select value={due} onChange={e=>setDue(+e.target.value)}>
          {Array.from({length:Math.max(0,48-first)},(_,i)=><option key={i} value={first+1+i}>{time(first+1+i)}</option>)}
        </select></label>
      </div>
      <div className="fw-bill">
        <b>工藝與用料</b>
        {error?<p role="alert">{error}</p>:<>
          <div><span>{operations[line(sample.machine)]}</span><b>預估 {sample.duration*15} 分鐘</b></div>
          {materials.filter(m=>m.code===sample.material||m.code==='CF-02').map(m=>{
            const required=m.per*quantity,stock=available(state,m.code)
            return <div key={m.code}><span>{m.code} × {required} {m.unit}</span>
              {stock<required?<b className="f-warn">缺 {required-stock} {m.unit}</b>:<span>庫存 {stock} {m.unit}</span>}
            </div>
          })}
          {slot?<div className={late(slot)?'f-warn':''}>最早完工 {machines[slot.machine]} ・ {time(finish(slot))}{late(slot)>0?'，超出交期':''}</div>:
            <div className="f-warn">本班暫無連續空檔，須調整排程或減量。</div>}
        </>}
      </div>
      {edit&&job.status==='已排程'&&<p className="f-muted">變更後將釋出原機台時段，這張工單需重新排程。</p>}
      <footer><button className="f-btn" type="button" onClick={close}>取消</button>
        <button className="f-primary" type="submit" disabled={!!error}>{edit?'儲存訂單':'建立工單'}<ArrowRight size={16}/></button>
      </footer>
    </form>
  </Prompt>
}

const filters=['全部','待排程','備料中','生產中','待交付','歷史'] as const
function group(state:Factory,o:Order){
  switch(state.jobs[o.id].status){
    case '待排程':return '待排程'
    case '已排程':return '備料中'
    case '已入庫':return '待交付'
    case '已結案':case '已撤銷':return '歷史'
    default:return '生產中'
  }
}

function priority(state:Factory,o:Order){
  const stage=state.jobs[o.id].status
  if(stage==='待排程')return 0
  if(stage==='已撤銷'||stage==='已結案')return 9
  if(stage==='暫停'||stage==='待補製'||stage==='隔離中')return 1
  if(late(o))return 2
  if(stage==='已排程')return 4
  return 3
}
function Ticket({state,order,go,open}:ForgeProps&{open:(mode:'edit'|'ship'|'cancel')=>void}){
  const job=state.jobs[order.id]
  const step=nextStep(state,order)
  const revise=job.status==='已排程'&&!locked(state,order)&&late(order)>0
  const active=job.status!=='已撤銷'&&job.status!=='待排程'
  const editable=canEdit(state,order)
  const bill=bom(state,order)
  const detail=job.batch||job.worker||job.customer
  return <article className="f-sheet fw-ticket">
    <div className="fw-tear">
      <div className="fw-serial"><b>{order.id}</b><span>{job.status}</span></div>
      <h2>{order.name}<span>{order.quantity} 件</span></h2>
      <Drawing shape={order.part}/>
      <div className="fw-spec">{order.material}<span>{operations[line(order.machine)]}</span></div>
    </div>
    <div className="fw-info">
      <dl>
        <div><dt>{job.customer}</dt><dd>{job.sales}</dd></div>
        {active&&<div><dt>{job.started!==undefined?'開工':'預排'}・{machines[order.machine]}</dt>
          <dd>{job.started!==undefined?stamp(job.started,dayOf(state)>0):time(order.start)} – {job.finished?stamp(job.finished,dayOf(state)>0):job.started!==undefined?'作業中':time(finish(order))}</dd></div>}
        <div><dt>客戶交期</dt><dd>{revise&&<strong>預估逾期 {late(order)} 分</strong>} {dueText(order)}</dd></div>
        {detail!==job.customer&&<div><dt>{job.batch?'成品批號':'作業員'}</dt><dd>{detail}</dd></div>}
      </dl>
      {job.status!=='已撤銷'&&<button className="fw-material" onClick={()=>go('stock')}>
        {bill.map(m=><span key={m.code}><span>{m.code} × {m.required} {m.unit}</span><b>
          {m.missing?<strong>缺 {m.missing} {m.unit}</strong>:m.required===m.issued?'領齊':m.issued?'已領 '+m.issued:'未領'}</b></span>)}
        <ChevronRight size={17}/>
      </button>}
      <div className="fw-actions">
        {revise&&<button className="f-primary" onClick={()=>go('plan')}>調整排程 <ArrowRight size={17}/></button>}
        <button className={revise?'f-btn':'f-primary'} onClick={()=>step.view==='orders'?open('ship'):go(step.view,order.id)}>
          {step.label}{!revise&&<ArrowRight size={17}/>}
        </button>
      </div>
      <div className="fw-tools">
        {editable&&<><button onClick={()=>open('edit')}><Pencil size={14}/>編輯訂單</button><button onClick={()=>open('cancel')}>撤銷</button></>}
        {job.status==='已排程'&&!editable&&job.started===undefined&&<button onClick={()=>go('stock')}>退料後可編輯</button>}
        {step.view!=='reports'&&<button onClick={()=>go('reports',order.id)}>工單履歷</button>}
      </div>
    </div>
  </article>
}

export default function Orders(props:ForgeProps){
  const {state,order,go,apply}=props
  const job=state.jobs[order.id]
  const [q,query]=useState('')
  const [mode,setMode]=useState<'new'|'edit'|'ship'|'cancel'>()
  const [tab,setTab]=useState<typeof filters[number]>('全部')
  const [sort,setSort]=useState<'交期'|'單號'|'優先'>('優先')
  const detail=useRef<HTMLDivElement>(null)
  const close=()=>setMode(undefined)
  const rows=state.work.filter(o=>{
    const j=state.jobs[o.id]
    return [o.id,o.name,j.customer,j.sales,j.status,o.material].join(' ').toLowerCase().includes(q.trim().toLowerCase())
  })
  const filtered=rows.filter(o=>tab==='全部'||group(state,o)===tab).sort((a,b)=>{
    if(sort==='單號')return b.id.localeCompare(a.id)
    if(sort==='優先'){
      const diff=priority(state,a)-priority(state,b)
      if(diff)return diff
    }
    return (a.dueDay??0)-(b.dueDay??0)||a.due-b.due
  })
  function show(id:string){
    go('orders',id)
    if(window.matchMedia?.('(max-width: 850px)').matches)detail.current?.scrollIntoView({block:'start'})
  }
  return <div className="f-page fw-orders">
    <div className="fw-list">
      <div className="fw-heading">
        <h1 className="f-title">訂單與工單</h1>
        {state.clock>1170?<Handover {...props}/>:<button className="f-primary" onClick={()=>setMode('new')}><Plus size={17}/>新增訂單</button>}
      </div>
      <div className="fw-filters">
        <label><Search size={16}/><input aria-label="搜尋工單" type="search" value={q} placeholder="單號、客戶、品項或料號" onChange={e=>query(e.target.value)}/></label>
        <label><ArrowUpDown size={16}/><select aria-label="排序" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}>
          <option value="優先">優先處理</option><option value="交期">交期較近</option><option value="單號">最新單號</option>
        </select></label>
      </div>
      <div className="fw-tabs">
        {filters.map(k=>{
          const count=k==='全部'?rows.length:rows.filter(o=>group(state,o)===k).length
          return <button key={k} onClick={()=>setTab(k)} aria-pressed={tab===k}>{k} <b>{count}</b></button>
        })}
      </div>
      <div className="fw-columns" aria-hidden="true"><span>工單</span><span>品項 / 客戶</span><span>機台</span>
        <span>良品 / 訂購</span><span>交期</span><span>狀態</span></div>
      <div className="fw-rows" aria-label="工單清單" role="group">
        {!filtered.length&&<p>沒有符合條件的工單。<button onClick={()=>{query('');setTab('全部')}}>清除篩選</button></p>}
        {filtered.map(o=>{
          const j=state.jobs[o.id]
          const running=['加工中','待首件','待終檢','待入庫'].includes(j.status)
          const noMachine=['待排程','已撤銷'].includes(j.status)
          const delay=late(o)>0&&j.status==='已排程'
          return <button className="fw-row" key={o.id} aria-pressed={order.id===o.id} onClick={()=>show(o.id)}>
            <b>{o.id}</b>
            <span>{o.name}<small>{j.customer}</small></span>
            <span>{noMachine?'—':machines[o.machine]}</span>
            <span>{j.good} <small>/ {o.quantity}</small><i><i style={{width:j.good/o.quantity*100+'%'}}/></i></span>
            <span className={delay?'f-warn':''}>{dueText(o)}{delay&&<small>+{late(o)} 分</small>}</span>
            <span data-tone={delay||priority(state,o)===1?'warn':running?'active':undefined}>
              {delay?<TriangleAlert size={14}/>:j.status==='已結案'?<Check size={15}/>:<i/>}{j.status}
            </span>
          </button>
        })}
      </div>
    </div>
    <div className="fw-side" ref={detail}><Ticket key={order.id} {...props} open={setMode}/></div>
    {(mode==='new'||mode==='edit')&&<SaleForm {...props} edit={mode==='edit'} close={close}
      apply={a=>{if(!apply(a))return false;query('');setTab('全部');setSort('單號');document.documentElement.scrollTop=0;return true}}/>}
    {(mode==='ship'||mode==='cancel')&&<Prompt title={mode==='ship'?'交付結案':'撤銷訂單'} close={close}>
      <p>{job.customer} ・ {job.sales}<br/>{order.id}　{order.name} {order.quantity} 件</p>
      <p>{mode==='ship'?'成品批號 '+job.batch+' 將全數出貨，並結束此工單。':'將釋出已排時段。工單仍可在歷史分類中查詢。'}</p>
      <footer><button className="f-btn" onClick={close}>取消</button>
        <button className="f-primary" onClick={()=>{if(apply({type:mode,id:order.id}))close()}}>
          {mode==='ship'?'確認出貨':'確認撤銷'}
        </button>
      </footer>
    </Prompt>}
  </div>
}
