import { ArrowRight, ChevronRight } from 'lucide-react'
import { type ReactNode } from 'react'
import { Drawing } from './Drawing'
import { held, nextStep } from './factory'
import { ready, type ForgeProps, type View } from './model'
import { dueText, line, machines, operations } from './plan'
import './station.css'

export function Next({state,order,go,description,view}:ForgeProps&{description:string,view?:View}){
  const action=nextStep(state,order)
  return <div className="fs-next">
    <h3>{state.jobs[order.id].status}</h3>
    <p>{description}</p>
    <button className="f-primary" onClick={()=>go(view??action.view,order.id)}>
      {view==='machines'?'查看停機':action.label}<ArrowRight size={20}/>
    </button>
  </div>
}

type StationProps=ForgeProps&{quality?:boolean,children:ReactNode}
export function Station({state,order,go,quality,children}:StationProps){
  const job=state.jobs[order.id]
  const queue=state.work.filter(o=>{
    const j=state.jobs[o.id]
    return quality?['待首件','待終檢','隔離中'].includes(j.status):
      ['加工中','暫停','待補製'].includes(j.status)||(j.status==='已排程'&&ready(state,o))
  }).sort((a,b)=>(a.dueDay??0)-(b.dueDay??0)||a.due-b.due)
  return <div className="f-page fs-station">
    <div className="fs-bench">
      <header>
        <h1 className="f-title">{quality?'品質管理':'現場報工'}</h1>
        <button onClick={()=>go('orders')}>工單明細 <ChevronRight size={15}/></button>
      </header>
      <div className="fs-overview">
        <div className="fs-identity">
          <b>{order.id}</b><h2>{order.name} <span>{order.quantity} 件</span></h2>
          <p>{order.material}　{operations[line(order.machine)]}</p>
          <p>交期 {dueText(order)}　{job.worker||job.customer}</p>
        </div>
        <div className="fs-illustration">
          <Drawing shape={order.part}/>
        </div>
      </div>
      <div className="fs-queue">
        <h3>{quality?'待驗與隔離':'可開工與加工中'} <b>{queue.length}</b></h3>
        {!queue.length&&<p>目前沒有{quality?'待檢的樣品':'待辦工單'}。</p>}
        {queue.map(o=><button key={o.id} aria-pressed={order.id===o.id} onClick={()=>go(quality?'quality':'shop',o.id)}>
          <b>{o.id}</b><span>{o.name}</span><span>{state.jobs[o.id].status==='已排程'?(state.faults[o.machine]?'停機中':state.work.some(t=>held(state,t)&&t.machine===o.machine)?'待機台':'可開工'):state.jobs[o.id].status}</span>
          <ChevronRight size={15}/>
        </button>)}
      </div>
    </div>
    <section className="fs-live">
      <div className="fs-machine">
        <b>{['待排程','已撤銷'].includes(job.status)?'未指派':machines[order.machine]}</b>
        <span>{job.status}</span>
        <button onClick={()=>go('reports',order.id)}>查閱履歷 <ChevronRight size={15}/></button>
      </div>
      {children}
    </section>
  </div>
}
