import { useState } from 'react'
import { ArrowUpRight, CalendarPlus, CircleStop, Wrench } from 'lucide-react'
import { Machine } from './Drawing'
import { held } from './factory'
import { planned, type Factory, type ForgeProps, type Maintenance } from './model'
import { calendar, end, finish, line, machines, operations, time } from './plan'
import { Prompt } from './Prompt'
import './planning.css'

const percent = (tick:number) => tick/end*100+'%'
const span = (start:number,stop:number) => ({left:percent(start),width:percent(stop-start)})
const durations = [1,2,3,4,6,8]
const tick = (state:Factory) => (state.clock-480)/15

function overview(state:Factory, machine:number) {
  const work = planned(state).filter(o=>o.machine===machine).sort((a,b)=>a.start-b.start)
  const blocks = state.maintenance.filter(m=>m.machine===machine).sort((a,b)=>a.start-b.start)
  const service = blocks.filter(m=>!m.cancelled)
  const active = work.find(o=>held(state,o))
  const fault = state.faults[machine]
  const ongoing = service.find(m=>m.start<=tick(state)&&m.stop>tick(state))
  const status = fault?'故障停機':ongoing?'保養中':active?state.jobs[active.id].status:'待機'
  const slots = [
    ...work.map(o=>({id:o.id,start:o.start,stop:finish(o)})),
    ...service,
  ]
  function conflict(start:number,duration:number) {
    if(fault)return '停機中，請先修復機台'
    if(start+duration>end)return '超出本班時段'
    if(start<Math.ceil(tick(state)))return '開始時間已過'
    const other = slots.find(o=>o.start<start+duration&&o.stop>start)
    return other?'與 '+other.id+' '+time(other.start)+' – '+time(other.stop)+' 重疊':''
  }
  const starts=Array.from({length:end},(_,t)=>t).filter(t=>t>=Math.ceil(tick(state)))
  const first=(duration:number)=>starts.find(t=>!conflict(t,duration))
  const free=starts.filter(t=>!conflict(t,1)).length*15
  return {machine,work,blocks,service,active,fault,ongoing,status,conflict,starts,first,free}
}

export default function Machines(props:ForgeProps) {
  // A change to the global work-order switch also changes the selected machine.
  return <Station key={props.order.id} {...props}/>
}

function Station({state,order,go,apply}:ForgeProps){
  const [selected,setSelected]=useState(order.machine)
  const data=machines.map((_,i)=>overview(state,i))
  const current=data[selected]
  const {work,active,service,blocks,status,fault,ongoing}=current
  const [cancel,setCancel]=useState<Maintenance>()
  const [report,setReport]=useState(false)
  const [note,setNote]=useState('')
  const action=fault?'排除故障':'通報停機'
  const machine=machines[selected]
  const count=Object.keys(state.faults).length
  return <section className="f-page fm-page">
    <div className="fm-head">
      <h1 className="f-title">機台維修</h1>
      <span data-fault={count>0}>{count} 台停機</span>
      <span>{data.filter(d=>d.ongoing).length} 台保養中</span>
    </div>
    <div className="fm-grid">
      <div>
        <div className="fm-axis"><span>設備</span><span>狀態</span>
          <span>{[0,12,24,36,48].map(t=><b key={t}>{time(t)}</b>)}</span><span>剩餘空檔</span></div>
        <div className="fm-fleet" aria-label="選擇機台" role="group">
          {data.map(d=><button key={d.machine} aria-pressed={selected===d.machine} onClick={()=>setSelected(d.machine)}>
            <span className="fm-label"><Machine index={d.machine}/><span><b>{machines[d.machine]}</b><small>{operations[line(d.machine)]}</small></span></span>
            <span className="fm-state" data-status={d.status}>{d.status}</span>
            <span className="fm-rail" aria-hidden="true">
              {d.work.map(o=><i key={o.id} style={span(o.start,finish(o))}/>)}
              {d.service.map(m=><i key={m.id} style={span(m.start,m.stop)} className="fm-part"/>)}
              <i className="fm-now" style={{left:percent(Math.min(end,tick(state)))}}/>
            </span>
            <span className="fm-free"><b>{d.free}</b> 分</span>
          </button>)}
        </div>
        <div className="fm-key"><span>排程</span><span>保養</span><span>現在</span>
          <small>空檔依本班排程計算</small></div>
        <section className="fm-list">
          <h2>{machine}　保養紀錄</h2>
          {!blocks.length&&<p>本班尚無保養紀錄</p>}
          {blocks.map(m=><div key={m.id} data-cancelled={m.cancelled}>
            <span><b>{m.id}</b>　{time(m.start)} – {time(m.stop)}</span>
            <span>{m.note}</span>
            <span>{m.cancelled?'已取消':m.stop<=tick(state)?'已結束':m.start<=tick(state)?'保養中':
              <button onClick={()=>setCancel(m)} aria-label={'取消保養 '+m.id}>取消保養</button>}</span>
          </div>)}
          {!!state.handovers?.length&&<details className="fm-previous">
            <summary>歷班保養與停機</summary>
            {state.handovers.map((h,i)=><section key={i}>
              <h3>{calendar(i).slice(5)}　{h.faults[selected]?'停機交班 · '+h.faults[selected]:'無待修故障'}</h3>
              {h.maintenance.filter(m=>m.machine===selected).map(m=><p key={m.id}>
                {m.id}　{time(m.start)} – {time(m.stop)}　{m.note}　{m.cancelled?'已取消':'已結束'}
              </p>)}
            </section>)}
          </details>}
        </section>
      </div>
      <aside className="fm-ticket f-sheet">
        <div className="fm-title"><Machine index={selected}/><div><h2>{machine}</h2>{operations[line(selected)]}・{status}</div>
          <button onClick={()=>{setReport(true);setNote('')}}>{fault?<Wrench size={16}/>:<CircleStop size={16}/>}{action}</button>
        </div>
        {fault&&<p className="fm-fault">停機原因　{fault}</p>}
        {ongoing&&<p className="fm-progress">{ongoing.note} 至 {time(ongoing.stop)}</p>}
        {active&&<div className="fm-active">
          <span>{active.id}　{state.jobs[active.id].worker}・{state.jobs[active.id].status}</span>
          <button onClick={()=>go(['待首件','隔離中'].includes(state.jobs[active.id].status)?'quality':'shop',active.id)}>
            {['待首件','隔離中'].includes(state.jobs[active.id].status)?'查看品質':'現場報工'}<ArrowUpRight size={15}/>
          </button>
        </div>}
        <Service key={selected+'-'+service.length} current={current} apply={apply}/>
        <h3>本班工單</h3>
        {work.length===0&&<p>未排工單</p>}
        {work.map(o=><button className="fm-work" key={o.id} onClick={()=>go('plan',o.id)}>
          <b>{o.id}</b><span>{time(o.start)} – {time(finish(o))}</span><span>{state.jobs[o.id].status}</span><ArrowUpRight size={16}/>
        </button>)}
      </aside>
    </div>
    {cancel&&<Prompt title="取消保養" close={()=>setCancel(undefined)}>
      <p>{machine}　{cancel.id}　{cancel.note}</p>
      <p>取消後，{time(cancel.start)} – {time(cancel.stop)} 可重新安排工單。</p>
      <footer><button className="f-btn" onClick={()=>setCancel(undefined)}>保留</button>
      <button className="f-primary" onClick={()=>{
        if(apply({type:'cancelMaintenance',id:cancel.id}))setCancel(undefined)
      }}>確認取消保養</button></footer>
    </Prompt>}
    {report&&<Prompt title={machine+' '+action} close={()=>setReport(false)}>
      <p>{fault?'停機原因　'+fault:active&&state.jobs[active.id].status==='加工中'?active.id+' 將暫停加工。':'停機後無法派工或開工。'}</p>
      {fault&&active&&state.jobs[active.id].status==='暫停'&&<p>修復後請到現場報工恢復 {active.id}。</p>}
      <label className="fm-report f-field">{fault?'修復紀錄':'故障原因'}
        <input value={note} onChange={e=>setNote(e.target.value)} maxLength={60} placeholder={fault?'例如：更換主軸軸承並試車':'例如：主軸異常振動'}/>
      </label>
      <footer><button className="f-btn" onClick={()=>setReport(false)}>取消</button>
        <button className="f-primary" disabled={!note.trim()} onClick={()=>{
          if(apply({type:fault?'repair':'breakdown',machine:selected,note:note.trim()}))setReport(false)
        }}>確認{action}</button></footer>
    </Prompt>}
  </section>
}

function Service({current,apply}:{current:ReturnType<typeof overview>,apply:ForgeProps['apply']}) {
  const {machine,first,starts,conflict,fault}=current
  const [duration,setDuration]=useState(()=>first(2)===undefined?1:2)
  const [start,setStart]=useState(()=>first(duration)??starts[0]??end)
  const [note,setNote]=useState('')
  const problem=conflict(start,duration)
  const best=first(duration)
  return <form className="fm-service" onSubmit={e=>{
    e.preventDefault()
    if(!problem&&note.trim())apply({type:'maintain',machine,start,stop:start+duration,note:note.trim()})
  }}>
    <h3><CalendarPlus size={17}/>安排保養</h3>
    {fault?<p>停機中，請先排除故障。</p>:first(1)===undefined?<p>本班已無可用時段，請先調整工單。</p>:<>
      <div className="fm-params">
        <label>開始時間<select value={start} onChange={e=>setStart(Number(e.target.value))}>
          {starts.map(t=><option key={t} value={t}>{time(t)}</option>)}
        </select></label>
        <label>保養工時<select value={duration} onChange={e=>setDuration(Number(e.target.value))}>
          {durations.map(n=><option key={n} value={n}>{n*15} 分鐘</option>)}
        </select></label>
      </div>
      <div className="fm-warning" role="status" data-warning={!!problem}>
        <span>{problem||'預計 '+time(start+duration)+' 結束'}</span>
        {best!==undefined&&best!==start&&<button type="button" onClick={()=>setStart(best)}>最早空檔 {time(best)}</button>}
      </div>
      <label>保養項目<input value={note} onChange={e=>setNote(e.target.value)} maxLength={60} placeholder="例如：更換切削液、校正刀具"/></label>
      <button type="submit" disabled={!!problem||!note.trim()}>排入保養</button>
    </>}
  </form>
}
