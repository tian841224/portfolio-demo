import { useState } from 'react'
import { ArrowRight, Check, Minus, Pause, Play, Plus, Wrench } from 'lucide-react'
import { Handover } from './Handover'
import { blockedBy, earliestReport, held, machineMinutes, needsHandover, nextStart, operators, remaining, runFrom } from './factory'
import { bom, dayOf, ready, stamp, type ForgeProps } from './model'
import { machines } from './plan'
import { Prompt } from './Prompt'
import { Next, Station } from './Station'

function Start(props:ForgeProps){
  const {order,state,go,apply}=props
  const job=state.jobs[order.id]
  const first=operators.find(name=>!state.work.some(o=>held(state,o)&&state.jobs[o.id].worker===name))
  const [worker,setWorker]=useState(job.carried?job.worker:first??operators[0])
  const resume=job.status==='暫停'
  const fixed=resume&&!job.carried
  const reason=blockedBy(state,order,fixed?job.worker:worker)
  const start=nextStart(state,order)
  const end=earliestReport(state,order,remaining(order,job),start)
  return <div className="fs-start">
    <h3>{resume?'恢復加工':job.extra?'開工補製':'準備開工'}</h3>
    {resume&&<p>暫停原因　{job.paused}</p>}
    {!fixed&&
      <label className="f-field">{resume?'接班作業員':'作業員'}
        <select value={worker} onChange={e=>setWorker(e.target.value)}>{operators.map(name=>{
          const task=state.work.find(o=>o.id!==order.id&&held(state,o)&&state.jobs[o.id].worker===name)
          return <option key={name} value={name} disabled={!!task}>{name}{task?' ・ '+task.id+' 作業中':''}</option>
        })}</select>
      </label>}
    <div className="fs-summary">
      {bom(state,order).map(m=><div key={m.code}><span>{m.code}</span><b><Check size={16}/> 已領 {m.issued} {m.unit}</b></div>)}
      <div><span>本次加工 {remaining(order,job)} 件</span><b>{end>1200?'超出本班時段':stamp(start)+' – '+stamp(end)}</b></div>
    </div>
    {reason?<div className="fs-blocked"><p className="f-warn">{reason}</p>
      {!reason.startsWith('本班工時不足')&&<button className="f-btn" onClick={()=>go('machines')}><Wrench size={16}/>查看機台</button>}</div>:<>
      {start>state.clock&&<p>確認後將模擬時鐘推進至 {stamp(start)}，已避開保養時段。</p>}
      <button className="f-primary" onClick={()=>apply(resume?{type:'resume',id:order.id,worker}:{type:'start',id:order.id,worker})}>
        <Play size={20}/>{resume?'復工':'確認開工'}
      </button>
    </>}
  </div>
}

function Counter({title,amount,onChange,max}:{title:string,amount:string,onChange:(v:string)=>void,max:number}){
  return <div className="fs-counter">
    <label>{title}
      <input value={amount} type="number" min={0} max={max} inputMode="numeric" required onChange={e=>onChange(e.target.value)}/>
    </label>
    <button type="button" disabled={+amount<=0} aria-label={'減少'+title} onClick={()=>onChange(String(Math.max(0,+amount-1)))}><Minus size={18}/></button>
    <button type="button" disabled={+amount>=max} aria-label={'增加'+title} onClick={()=>onChange(String(+amount+1))}><Plus size={18}/></button>
  </div>
}

function Report({state,order,apply}:ForgeProps){
  const j=state.jobs[order.id]
  const left=remaining(order,j)
  const [good,setGood]=useState(String(left))
  const [scrap,setScrap]=useState('0')
  const [reason,setReason]=useState('')
  const [pause,setPause]=useState(false)
  const [pauseReason,setPauseReason]=useState('')
  const [manual,setManual]=useState('')
  const qty=Number(good)+Number(scrap)
  const predicted=earliestReport(state,order,qty)
  const at=manual?Number(manual.slice(0,2))*60+Number(manual.slice(3)):predicted
  const minutes=machineMinutes(order,qty,j.good+j.scrap)
  const rest=predicted-runFrom(state,order)-minutes
  let limit=left
  while(limit>0&&earliestReport(state,order,limit)>1200)limit--
  const error=(!good||!scrap||![+good,+scrap].every(n=>Number.isInteger(n)&&n>=0)||qty<1||qty>left)?'合計需為 1 至 '+left+' 件的整數':
    Number(scrap)&&!reason.trim()?'請填寫報廢原因':
    predicted>1200?(limit?'本班最多再報 '+limit+' 件，其餘請交班續作':'本班無法再報工，請交班續作'):
    at<predicted||at>1200?'報工需在 '+stamp(predicted)+' 至 20:00 之間':
    state.maintenance.some(m=>!m.cancelled&&m.machine===order.machine&&480+m.start*15<at&&480+m.stop*15>at)?'該時段保養中，請改至結束後':''
  return <>
    <form className="fs-report" onSubmit={e=>{
      e.preventDefault()
      if(!error)apply({type:'report',id:order.id,good:+good,scrap:+scrap,reason,at})
    }}>
      <div className="fs-quota"><h3>待報 <b>{left}</b> 件</h3>
        <span>已完成 {j.good}　報廢 {j.scrap}</span></div>
      <div className="fs-meter"><div style={{width:100*j.good/(order.quantity+j.extra)+'%'}}/></div>
      <div className="fs-counts">
        <Counter title="良品" amount={good} onChange={setGood} max={left}/>
        <Counter title="報廢" amount={scrap} onChange={v=>{
          if(+good+Number(scrap)===left&&+v<=left&&+v>=0)setGood(String(left-Number(v)))
          setScrap(v)
        }} max={left}/>
      </div>
      {Number(scrap)>0&&<label className="f-field">報廢原因
        <input required value={reason} placeholder="例如夾持偏移、尺寸不符" onChange={e=>setReason(e.target.value)}/>
      </label>}
      {predicted>1200?limit>0&&<button type="button" className="f-btn" onClick={()=>{
        setGood(String(limit));setScrap('0');setManual('')
      }}>改報 {limit} 件良品</button>:<div className="fs-when">
        <label>報工時間
          <input type="time" required min={stamp(predicted)} max="20:00" value={manual||stamp(predicted)} onChange={e=>setManual(e.target.value)}/>
        </label>
        <button type="button" onClick={()=>setManual('')}>預估 {stamp(predicted)}</button>
      </div>}
      {error?<p className="f-warn">{error}</p>:<p>{machines[order.machine]} 自 {stamp(runFrom(state,order))} 加工 {minutes} 分鐘{rest>0?'，另含保養 '+rest+' 分鐘':''}</p>}
      <div className="fs-buttons">
        <button type="button" className="f-btn" onClick={()=>setPause(true)}><Pause size={18}/>暫停</button>
        <button type="submit" className="f-primary" disabled={!!error}>確認報工 <Check size={19}/></button>
      </div>
    </form>
    {pause&&<Prompt title={'暫停 '+order.id} close={()=>setPause(false)}>
      <form onSubmit={e=>{e.preventDefault();if(pauseReason.trim())apply({type:'pause',id:order.id,reason:pauseReason})}}>
        <label className="f-field">暫停原因<input required placeholder="例如刀具更換" value={pauseReason} onChange={e=>setPauseReason(e.target.value)}/></label>
        <footer><button type="button" className="f-btn" onClick={()=>setPause(false)}>取消</button>
          <button className="f-primary" disabled={!pauseReason.trim()}>確認暫停</button></footer>
      </form>
    </Prompt>}
  </>
}
function Controls(props:ForgeProps){
  const {state,order,apply}=props
  const j=state.jobs[order.id]
  switch(j.status){
    case '已排程':
      if(!ready(state,order))return <Next {...props} description={bom(state,order).filter(m=>m.required>m.issued)
        .map(m=>m.code+' 尚需領 '+(m.required-m.issued)+' '+m.unit).join('，')+'。領齊後才能開工。'}/>
      return <Start {...props}/>
    case '暫停':return <Start {...props}/>
    case '待首件':return <Next {...props} description={j.worker+' 已於 '+stamp(j.lastRun!)+' 開工，請確認首件符合規格再量產。'}/>
    case '加工中':return <Report {...props}/>
    case '待補製':return <div className="fs-next">
      <h3>缺 {order.quantity-j.good} 件</h3>
      <p>累計良品 {j.good} 件，報廢 {j.scrap} 件。追加補製後，須補領相應的毛胚與切削液，重新進行首件檢驗。</p>
      {!needsHandover(state,order)&&<button className="f-primary" onClick={()=>apply({type:'startMakeup',id:order.id})}>追加補製 <ArrowRight size={18}/></button>}
    </div>
    case '待終檢':return <Next {...props} description={'良品 '+j.good+' 件，準備送驗。'}/>
    case '隔離中':return <Next {...props} description={'檢驗未通過，'+j.checks.at(-1)?.reason+'。請先完成異常處置。'}/>
    case '待排程':return <Next {...props} description="請先指派機台和加工時段。"/>
    case '已撤銷':return <Next {...props} description="工單已撤銷，不能開工。"/>
    default:return <Next {...props} description={order.quantity+' 件完成終檢。'}/>
  }
}

export default function Shop(props:ForgeProps){
  const {state,order}=props
  const j=state.jobs[order.id]
  const carry=needsHandover(state,order)
  return <Station {...props}>
    <Controls {...props} key={order.id+j.status+j.reports.length}/>
    {carry&&<div className="fs-handoff">
      <p>本班到 20:00，剩餘 {order.quantity-j.good} 件無法全數完成。{j.status==='待補製'?'請在接班後追加補製。':''}</p>
      <Handover {...props}/>
    </div>}
    {!!j.reports.length&&<div className="fs-log">
      <h3>報工紀錄</h3>
      {j.reports.slice().reverse().map((r,i)=><div key={i}>
        <span>{stamp(r.at,dayOf(state)>0)}　{r.worker}</span><b>良品 {r.good}　報廢 {r.scrap}</b>
        {r.reason&&<p>{r.reason}</p>}
      </div>)}
    </div>}
  </Station>
}
