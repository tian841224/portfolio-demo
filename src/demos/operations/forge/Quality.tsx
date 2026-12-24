import { useState } from 'react'
import { ArrowRight, Check, TriangleAlert } from 'lucide-react'
import { inspectionPass, inspectors, recipe } from './factory'
import { dayOf, stamp, type ForgeProps } from './model'
import { Next, Station } from './Station'

function Inspection({state,order,apply}:ForgeProps){
  const job=state.jobs[order.id]
  const {nominal,tolerance,feature}=recipe(order)
  const [by,choose]=useState(inspectors[0])
  const [value,setValue]=useState('')
  const [reason,setReason]=useState('')
  const measure=Number(value)
  const valid=measure>0&&measure<=1000
  const pass=valid&&inspectionPass(order,measure)
  const deviation=measure-nominal
  const position=Math.min(100,Math.max(0,50+deviation/tolerance*25))
  const phase=job.status==='待首件'?'首件':'終檢'
  const previous=job.checks.at(-1)
  const again=previous&&previous.phase===phase&&!previous.pass
  return <form className="fs-inspect" onSubmit={e=>{
    e.preventDefault()
    if(valid&&(pass||reason.trim()))apply({type:'inspect',id:order.id,inspector:by,value:measure,reason})
  }}>
    <div className="fs-quota"><h3>{phase}{again?'複驗':'量測'}</h3>
      <span>{phase==='首件'?'首件確認後量產':'本批 '+job.good+' 件'}</span></div>
    <div className="fs-spec">
      <b>{feature}</b><strong>{nominal.toFixed(2)} ± {tolerance.toFixed(2)}</strong> mm
    </div>
    <div className="fs-scale" aria-hidden="true">
      <div>{valid&&<span style={{left:position+'%'}} data-pass={pass}/>}</div>
      <div><span>{(nominal-tolerance).toFixed(2)}</span>
        <b>{nominal.toFixed(2)}</b><span>{(nominal+tolerance).toFixed(2)}</span></div>
    </div>
    <div className="fw-fields">
      <label className="f-field">檢驗員<select value={by} onChange={e=>choose(e.target.value)}>
        {inspectors.map(name=><option key={name}>{name}</option>)}</select>
      </label>
      <label className="f-field">實測值（mm）
        <input type="number" step="0.001" min="0.001" max="1000" placeholder="0.000" value={value} onChange={e=>setValue(e.target.value)} inputMode="decimal" required/>
      </label>
    </div>
    <div className="fs-sample">模擬抽測
      {[-.01,tolerance+.01].map(n=><button type="button" key={n} onClick={()=>setValue((nominal+n).toFixed(2))}>{(nominal+n).toFixed(2)} mm</button>)}
    </div>
    <div className="fs-result" data-pass={pass} role="status">{!valid?'請輸入量測值':
      <>{pass?<Check size={17}/>:<TriangleAlert size={17}/>}{pass?'合格':'超出公差'}　偏差 {deviation>0?'+':''}{deviation.toFixed(3)} mm</>}
    </div>
    {valid&&!pass&&<label className="f-field">隔離原因
      <input required placeholder="例如刀具磨耗、夾持偏移" value={reason} onChange={e=>setReason(e.target.value)}/>
    </label>}
    <button type="submit" className="f-primary" disabled={!valid||(!pass&&!reason.trim())}>
      {valid&&!pass?'登錄隔離':phase==='首件'?'首件放行':'終檢放行'} <ArrowRight size={18}/>
    </button>
  </form>
}

function Correct({state,order,apply}:ForgeProps){
  const job=state.jobs[order.id]
  const record=job.checks.at(-1)!
  const [action,setAction]=useState('')
  const [reject,decide]=useState(false)
  const [qty,setQty]=useState('1')
  const [reason,setReason]=useState('')
  const [approver,approve]=useState('')
  const count=Number(qty)
  const valid=Number.isInteger(count)&&count>0&&count<=job.good
  const allowed=reject?valid&&!!reason.trim()&&!!approver:!!action.trim()
  return <form className="fs-next" onSubmit={e=>{
    e.preventDefault()
    if(allowed)apply(reject?
      {type:'reject',id:order.id,qty:count,reason,approver}:
      {type:'resolve',id:order.id,reason:action})
  }}>
    <h3>{record.phase}異常處置</h3>
    <p>{stamp(record.at,dayOf(state)>0)}　{record.inspector}　{record.value} mm</p>
    <b className="f-warn">{record.reason}</b>
    {record.phase==='終檢'&&<div className="fs-disposition" role="group" aria-label="終檢處置方式">
      <button type="button" aria-pressed={!reject} onClick={()=>decide(false)}>處置後複驗</button>
      <button type="button" aria-pressed={reject} onClick={()=>decide(true)}>判廢補製</button>
    </div>}
    {reject?<>
      <div className="fw-fields">
        <label className="f-field">判廢件數<input type="number" min={1} max={job.good} required
          value={qty} inputMode="numeric" onChange={e=>setQty(e.target.value)}/></label>
        <label className="f-field">核准人<select value={approver} required onChange={e=>approve(e.target.value)}>
          <option value="">請選擇</option>
          {inspectors.map(by=><option key={by}>{by}</option>)}
        </select></label>
      </div>
      <label className="f-field">判廢原因
        <textarea rows={2} maxLength={160} required value={reason} placeholder="例如內徑過大，無法修復" onChange={e=>setReason(e.target.value)}/>
      </label>
      {valid?<p>原報工保留。可用良品減為 {job.good-count} 件，需補製 {count} 件並重新終檢，核准後不能撤銷。</p>:
        <p className="f-warn" role="alert">請輸入 1 至 {job.good} 件的整數。</p>}
    </>:<>
      <label className="f-field">處置紀錄
        <textarea rows={2} required value={action} onChange={e=>setAction(e.target.value)} placeholder="如已校正量具，重新取樣"/>
      </label>
      <p>處置後須重新量測，符合公差才可放行。</p>
    </>}
    <button type="submit" className="f-primary" disabled={!allowed}>
      {reject?'確認判廢並轉補製':'送交複驗'} <ArrowRight size={18}/>
    </button>
  </form>
}

function Stage(props:ForgeProps){
  const {state,order}=props
  const job=state.jobs[order.id]
  const fault=state.faults[order.machine]
  switch(job.status){
    case '待首件':case '待終檢':
      if(job.status==='待首件'&&fault)return <Next {...props} view="machines" description={'機台停機中，'+fault+'。須排除故障再放行首件。'}/>
      return <Inspection {...props}/>
    case '隔離中':return <Correct {...props}/>
    case '加工中':return <Next {...props} description="首件量測合格，可進行量產與分批報工。"/>
    case '待入庫':return <Next {...props} description={'終檢合格，'+job.good+' 件可入成品倉。'}/>
    case '已入庫':case '已結案':return <Next {...props} description={'本批已放行，成品批號 '+job.batch+'。'}/>
    case '已撤銷':return <Next {...props} description="工單已撤銷，無須檢驗。"/>
    case '暫停':return <Next {...props} description={'暫停原因　'+job.paused}/>
    case '待補製':return <Next {...props} description="工單仍有缺件，請先補製。"/>
    default:return <Next {...props} description="完成排程和領料後，作業員開工即可送驗首件。"/>
  }
}

export default function Quality(props:ForgeProps){
  const {state,order}=props
  const j=state.jobs[order.id]
  return <Station {...props} quality>
    <Stage key={order.id+j.status+j.checks.length} {...props}/>
    {!!j.checks.length&&<div className="fs-log">
      <h3>檢驗紀錄</h3>
      {j.checks.slice().reverse().map((c,i)=><div key={i}>
        <span>{stamp(c.at,dayOf(state)>0)}　{c.inspector}</span>
        <b className={c.pass?'':'f-warn'}>{c.value} mm　{c.phase}{c.pass?'合格':'隔離'}</b>
        {c.reason&&<p>原因　{c.reason}</p>}
        {c.resolution&&<p>處置　{c.resolution}</p>}
        {c.rejection&&<p>判廢 {c.rejection.qty} 件，補製 {c.rejection.qty} 件 · {c.rejection.reason}
          <br/>{stamp(c.rejection.at,dayOf(state)>0)}　{c.rejection.approver} 核准</p>}
      </div>)}
    </div>}
  </Station>
}
