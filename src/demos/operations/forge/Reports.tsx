import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronRight, Download, Search } from 'lucide-react'
import { type ForgeProps, type Factory, dayOf, stamp } from './model'
import { calendar, machines, type Order } from './plan'
import { recipe } from './factory'
import { actual, download, handoverSheet, machineName, productionSheet, qty, sourceLots, timeline, toRate, trace, unit } from './stockLogic'
import './stock.css'

type SearchProps={state:Factory,rows:Order[],term:string,setTerm:(text:string)=>void}
function SearchBox({state,rows,term,setTerm}:SearchProps){
  return <div className="fgs-filters">
    <label className="fgs-query"><Search size={16}/>
      <input type="search" aria-label="搜尋工單、批號、客戶或人員" placeholder="工單、批號、客戶或人員"
        value={term} onChange={e=>setTerm(e.target.value)}/>
    </label>
    {term&&<button className="fgs-btn" onClick={()=>setTerm('')}>清除</button>}
    <button className="fgs-btn" disabled={!rows.length} onClick={()=>download('工單實績',productionSheet(state,rows))}>
      <Download size={15}/>匯出 {rows.length} 張
    </button>
  </div>
}

function Summary({state,open}:{state:Factory,open:(id:string)=>void}){
  const [term,setTerm]=useState('')
  const [machine,setMachine]=useState('')
  const hits=trace(state,term).filter(o=>state.jobs[o.id].status!=='已撤銷')
  const rows=hits.filter(o=>!machine||machineName(state,o)===machine)
  const result=actual(state,rows)
  const groups=[...machines,'未排機'].map(name=>{
    const list=hits.filter(o=>machineName(state,o)===name)
    return {...actual(state,list),name}
  })
  return <>
    <SearchBox {...{state,term,setTerm,rows}}/>
    <div className="fgs-report">
      <section className="fgs-bars">
        <h2>機台達成率 <button className="fgs-link" aria-pressed={!machine} onClick={()=>setMachine('')}>全部機台</button></h2>
        <div className="fgs-scale"><span>機台</span><span>良品數／需求</span></div>
        {groups.filter(g=>g.name!=='未排機'||g.planned||g.name===machine).map(g=>
          <button className="fgs-bar" key={g.name} aria-pressed={g.name===machine} onClick={()=>setMachine(v=>v===g.name?'':g.name)}>
            <b>{g.name}</b><span><i style={{width:g.planned?g.completion:'0%'}}/></span>
            <strong>{qty(g.good)} / {qty(g.planned)}</strong>
          </button>)}
        <p className="fgs-note">選取機台可篩選下方工單，已撤銷工單不列入統計。</p>
      </section>
      <section className="fgs-ticket fgs-output">
        <h2>{machine||'全廠'}實績<small>{rows.length} 張工單</small></h2>
        <div className="fgs-rate"><span>達成率</span><b>{result.completion}</b></div>
        <div className="fgs-details">
          <p>工單需求<b>{qty(result.planned)} 件</b></p>
          <p>良品／報廢<b>{qty(result.good)} ／ {qty(result.scrap)} 件</b></p>
          <p>累計入庫<b>{qty(result.stored)} 件</b></p>
          <p>良率<b>{result.yieldRate}</b></p>
        </div>
        <p className="fgs-note">達成率以良品除以需求。良率以良品除以報工總量。</p>
      </section>
    </div>
    <h2>工單明細 <span>選取工單追溯批次</span></h2>
    <div className="fgs-list">
      <div className="fgs-result"><span>工單／品項</span><span>機台</span><span>狀態</span><span>需求</span>
        <span>良品</span><span>報廢</span><span>良率</span><span>入庫</span></div>
      {rows.map(o=>{
        const j=state.jobs[o.id]
        return <button className="fgs-result" key={o.id} onClick={()=>open(o.id)}>
          <span><b>{o.id}</b><small>{o.name}</small></span><span>{machineName(state,o)}</span><span>{j.status}</span>
          <span><small>需求</small>{o.quantity}</span><span><small>良品</small>{j.good}</span>
          <span data-deficit={!!j.scrap}><small>報廢</small>{j.scrap}</span>
          <span><small>良率</small>{toRate(j.good,j.good+j.scrap)}</span><span><small>入庫</small>{j.stored}</span><ChevronRight size={16}/>
        </button>
      })}
    </div>
    {!rows.length&&<p className="fgs-note">目前條件沒有工單，請調整機台或關鍵字。</p>}
  </>
}

function TracePaper({state,order,go,search}:{state:Factory,order:Order,go:ForgeProps['go'],search:(id:string)=>void}){
  const job=state.jobs[order.id]
  const sources=sourceLots(state,order.id)
  const log=timeline(state,order.id)
  const spec=recipe(order)
  return <section className="fgs-ticket fgs-paper">
    <h2>{order.id}　{order.name}<small>{job.status}</small></h2>
    <div className="fgs-details">
      <p>{job.sales}<span>{job.customer}</span></p>
      <p>機台／作業員<span>{machineName(state,order)}　{job.worker||'未指派'}</span></p>
      <p>需求／良品／報廢<b>{order.quantity} ／ {job.good} ／ {job.scrap} 件</b></p>
      <p>成品批號<b>{job.batch||'尚未入庫'}</b></p>
      {job.checks.length>0&&<p>{spec.feature}規格<b>{spec.nominal} ± {spec.tolerance} mm</b></p>}
    </div>
    <h3>原料來源</h3>
    {sources.length===0&&<p className="fgs-note">這張工單尚未領料。</p>}
    {sources.map(m=><button className="fgs-source" key={m.lot} onClick={()=>search(m.lot)}>
      <span><b>{m.lot}</b><small>{m.code} · 領 {qty(m.issued)}{m.returned?'，退 '+qty(m.returned):''}</small></span>
      <span>{m.used?'淨領 '+qty(m.used)+' '+unit(m.code):'已全退'}</span><ChevronRight size={15}/>
    </button>)}
    <h3>生產履歷</h3>
    <ol className="fgs-log" data-dated={dayOf(state)>0}>
      {log.map((entry,i)=><li key={i}>
        <time>{stamp(entry.at,dayOf(state)>0)}</time>
        <div><b>{entry.action}</b>　{entry.actor}<p>{entry.detail}</p></div>
      </li>)}
    </ol>
    <button className="fgs-link" onClick={()=>go('orders',order.id)}>查看工單 {order.id}<ArrowRight size={16}/></button>
  </section>
}

function Trace({state,order,go}:ForgeProps){
  const [term,setTerm]=useState('')
  const rows=trace(state,term)
  const current=rows.find(o=>o.id===order.id)??rows[0]
  const directory=useRef<HTMLElement>(null)
  useEffect(()=>{
    const parent=directory.current
    const selected=parent?.querySelector<HTMLElement>('button[aria-pressed=true]')
    if(!selected||!parent)return
    const box=parent.getBoundingClientRect()
    const choice=selected.getBoundingClientRect()
    if(choice.top<box.top+36||choice.bottom>box.bottom)parent.scrollTop+=choice.top-box.top-40
  },[current,term])
  const lot=state.lots.find(l=>l.id===term.toUpperCase().trim())
  const origin=lot&&state.moves.find(m=>m.kind==='收料'&&m.lot===lot.id)
  const links=lot?rows.filter(o=>sourceLots(state,o.id).some(m=>m.lot===lot.id&&m.used)).length:0
  return <>
    <SearchBox {...{state,rows,term,setTerm}}/>
    {lot&&<div className="fgs-origin">
      <b>{lot.id}　{lot.code}</b>
      {origin&&<span>{stamp(origin.at,dayOf(state)>0)} 收料 {qty(origin.qty)} {unit(lot.code)}</span>}
      <span>剩餘 {qty(lot.quantity)} {unit(lot.code)}</span><strong>淨領用 {links} 張工單</strong>
    </div>}
    <div className="fgs-grid fgs-trace">
      <section className="fgs-directory" ref={directory}>
        <h2>關聯工單 <span>{rows.length} 張</span></h2>
        {rows.map(o=><button key={o.id} className="fgs-line" aria-pressed={o===current} onClick={()=>go('reports',o.id)}>
          <span><strong>{o.id}　{o.name}</strong><small>{state.jobs[o.id].customer} · {state.jobs[o.id].batch||state.jobs[o.id].status}</small></span>
          <ChevronRight size={16}/>
        </button>)}
        {!rows.length&&<p className="fgs-note">{lot?'這批原料尚未領用。':'找不到符合的紀錄。'}</p>}
      </section>
      {current&&<TracePaper order={current} state={state} go={go} search={setTerm}/>}
    </div>
  </>
}

export default function Reports(props:ForgeProps){
  const [manualTracing,setTracing]=useState(()=>!!props.state.jobs[props.order.id].batch)
  const tracing=props.traceOrder??manualTracing
  function open(id:string){
    setTracing(true)
    props.go('reports',id)
    document.documentElement.scrollTop=0
  }
  return <section className="fgs f-page">
    <div className="fgs-top">
      <h1>追溯報表</h1>
      <div className="fgs-rail" role="group" aria-label="報表類型">
        <button aria-pressed={!tracing} onClick={()=>{setTracing(false);props.go('reports')}}>{dayOf(props.state)?'累計實績':'班次實績'}</button>
        <button aria-pressed={tracing} onClick={()=>open(props.order.id)}>批號追溯</button>
      </div>
    </div>
    {!!props.state.handovers?.length&&!tracing&&<details className="fgs-shifts">
      <summary>交班紀錄 · {dayOf(props.state)} 班</summary>
      {props.state.handovers.map((h,i)=><div key={i} className="fgs-origin">
        <b>{calendar(i)}</b>
        <span>本日報工 {h.rows.reduce((n,r)=>n+r.reported,0)} 件</span>
        <span>待製 {h.rows.reduce((n,r)=>n+r.remaining,0)} 件</span>
        <span>停機 {Object.keys(h.faults).length} 台</span>
        <button className="fgs-btn" onClick={()=>download('交班-'+calendar(i,'-'),handoverSheet(h,i))}>
          <Download size={15}/>匯出交班表
        </button>
      </div>)}
    </details>}
    {tracing?<Trace {...props}/>:<Summary state={props.state} open={open}/>}
  </section>
}
