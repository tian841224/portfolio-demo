import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type CSSProperties } from 'react'
import { Check, ChevronLeft, ChevronRight, LockKeyhole, MoveHorizontal, Pause, TriangleAlert } from 'lucide-react'
import { Machine } from './Drawing'
import { locked, type Factory } from './model'
import { type Order, changed, finish, line, late, machines, end, operations, original, time } from './plan'


const percent = (n:number) => n/end*100+'%'
const span = (start:number,stop:number) => ({left:percent(start),width:percent(stop-start)})
const clamp = (x:number,max:number) => Math.min(max,Math.max(0,x))

type Props = {
  factory:Factory
  invalid:boolean
  unscheduled:boolean
  work:Order[]
  selected:Order
  draft:Order
  compare:boolean
  zoom:boolean
  show:number
  choose:(o:Order)=>void
  place:(o:Order)=>void
  clear:()=>void
  mobileOpen:()=>void
}
type Drag = {x:number, y:number, index:number, cell:number, order:Order, dx:number, moved:boolean, id:number}

export default function Chart({factory,invalid,unscheduled,work,selected,draft,compare,zoom,show,choose,place,clear,mobileOpen}:Props) {
  const viewport=useRef<HTMLDivElement>(null)
  const rail=useRef<HTMLDivElement>(null)
  const drag=useRef<Drag|null>(null)
  const [moving,setMoving]=useState(false)
  const [arrows,setArrows]=useState({left:false,right:false})
  const baseline=factory.handovers?.at(-1)?.baseline??original
  const now=Math.min(end,(factory.clock-480)/15)
  const hours = Array.from({length:end/4}, (_,i)=>i*4).filter(t=>Math.abs(t-now)>2.5)
  const frozen=(o:Order)=>locked(factory,o)
  const maintenance=factory.maintenance.filter(m=>!m.cancelled)
  const preview = unscheduled || changed(selected,draft)
  const scroll = () => {
    const el=viewport.current
    if(!el)return
    setArrows({left:el.scrollLeft>1,right:el.scrollLeft<el.scrollWidth-el.clientWidth-1})
  }
  useLayoutEffect(()=>{
    const el=viewport.current
    if(!el)return
    const track=rail.current
    if(!track)return
    let disposed=false
    const update=()=>{
      // A callback can already be queued when changing workspaces or zoom.
      if(disposed||viewport.current!==el||rail.current!==track)return
      const width=track.clientWidth
      const label=parseInt(getComputedStyle(el).getPropertyValue('--fg-label'))
      const space=el.clientWidth-label
      el.scrollLeft = width*(draft.start+draft.duration/2)/end - space/2
      scroll()
    }
    update()
    if(typeof ResizeObserver==='undefined') return
    const tracker=new ResizeObserver(update)
    tracker.observe(el)
    return ()=>{disposed=true;tracker.disconnect()}
  },[zoom,show])

  function grab(event:PointerEvent<HTMLButtonElement>,o:Order){
    if (event.pointerType==='touch' || !event.isPrimary || event.button!==0 || frozen(o))return
    const box=rail.current?.getBoundingClientRect()
    if(!box?.width||!box.height)return
    drag.current={x:event.clientX,y:event.clientY,index:o.machine,cell:box.height/machines.length,order:o,dx:box.width/end,moved:false,id:event.pointerId}
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  function move(event:PointerEvent<HTMLButtonElement>){
    const item=drag.current
    if(!item || item.id!==event.pointerId)return
    const x=event.clientX-item.x, y=event.clientY-item.y
    if(!item.moved){
      if(Math.hypot(x,y)<5)return
      setMoving(true)
      item.moved=true
    }
    const start=clamp(item.order.start+Math.round(x/item.dx),end-1)
    const machine=clamp(item.index+Math.round(y/item.cell),machines.length-1)
    choose({...item.order,machine,start})
  }
  const skip=useRef(false)
  function release(cancel:boolean){
    if(drag.current?.moved){
      skip.current=true
      if(cancel)clear()
      else if(preview)place(draft)
    }
    setMoving(false)
    drag.current=null
  }
  function keyboard(e:KeyboardEvent<HTMLButtonElement>,o:Order) {
    if(frozen(o))return
    const current=o.id===selected.id?draft:o
    if(e.key==='Escape'){e.preventDefault();release(true);clear();return}
    if(e.key==='Enter'&&o.id===selected.id&&preview){
      e.preventDefault();place(current);return
    }
    if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return
    e.preventDefault()
    const start=clamp(current.start+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0),end-1)
    const machine=clamp(current.machine+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0),machines.length-1)
    choose({...current,start,machine})
    const el=viewport.current
    if(!el)return
    const unit=(rail.current?.clientWidth??0)/end
    const space=el.clientWidth-parseInt(getComputedStyle(el).getPropertyValue('--fg-label'))
    if(start*unit<el.scrollLeft) el.scrollLeft=start*unit
    else if((start+current.duration+current.extra)*unit>el.scrollLeft+space) el.scrollLeft=(start+current.duration+current.extra)*unit-space
  }
  function pan(direction:number) {
    const el=viewport.current
    if(!el)return
    el.scrollLeft+=direction*Math.max(el.clientWidth*.55,160)
  }
  return <div className="fg-chart">
    <div className="fg-skip">
      <button aria-label="往前查看時段" disabled={!arrows.left} onClick={()=>pan(-1)}><ChevronLeft size={17}/></button>
      <button aria-label="往後查看時段" disabled={!arrows.right} onClick={()=>pan(1)}><ChevronRight size={17}/></button>
    </div>
    <div className="fg-scroll" ref={viewport} onScroll={scroll} data-zoom={zoom} data-moving={moving}>
      <div className="fg-axis-row">
        <div className="fg-label">機台</div>
        <div className="fg-scale">
          {hours.map(t=><span key={t} style={{left:percent(t)}}>{time(t)}</span>)}
          <strong style={{left:'clamp(27px,'+percent(now)+', 100% - 30px)'}}>{time(now)}</strong>
        </div>
      </div>
      <div className="fg-body">
        <div className="fg-machines">
          {machines.map((name,m)=><div key={name}>
            <Machine index={m}/>
            <div><b>{name}</b><small>{factory.faults[m]?'故障停機':operations[line(m)]}</small></div>
          </div>)}
        </div>
        <div className="fg-rail" ref={rail}>
          <div className="fg-past" style={{width:percent(now)}}/>
          <div className="fg-now" style={{left:percent(now)}}/>
          {machines.map((name,m)=><div data-out={!!factory.faults[m]} className="fg-lane" key={name} data-target={preview&&draft.machine===m} data-fail={invalid}>
            {maintenance.filter(o=>o.machine===m).map(p=><div key={p.start} className="fg-block" title={'保養 '+time(p.start)+' – '+time(p.stop)} style={span(p.start,p.stop)}><Pause size={12}/><span>保養</span></div>)}
          </div>)}
          {work.map(o=>{
            const job=factory.jobs[o.id]
            const active=selected.id===o.id, status=job.status==='暫停'?'暫停':job.finished!==undefined?'已完工':job.started!==undefined?'加工中':'待加工'
            const progress=Math.min(100,(job.good+job.scrap)/(o.quantity+job.extra)*100)
            const old = baseline.find(b=>b.id===o.id)
            const text=o.id+' '+o.name+'，'+machines[o.machine]+'，'+time(o.start)+' 至 '+time(finish(o))+'，'+job.status+(late(o)?'，逾期 '+late(o)+' 分鐘':'')
            return <button key={o.id} className="fg-job" aria-pressed={active} data-status={status} data-late={!!late(o)}
              data-compact={o.duration+o.extra<4} data-preview={active&&preview} data-diff={compare&&(!old||changed(o,old))} data-machine={o.machine}
              style={{...span(o.start,finish(o)),'--fg-top':o.machine} as CSSProperties}
              aria-label={text} title={text+(frozen(o)?'':'。方向鍵調整，Enter 套用')}
              onPointerDown={event=>{skip.current=false;grab(event,o)}} onPointerMove={move} onPointerUp={()=>release(false)}
              onLostPointerCapture={()=>{if(drag.current)release(true)}} onPointerCancel={()=>release(true)}
              onKeyDown={e=>keyboard(e,o)}
              onClick={event=>{
                if(skip.current&&event.detail){skip.current=false;return}
                choose(o);mobileOpen()
              }}>
              <b>{o.id} {late(o)>0?<TriangleAlert size={15}/>:status==='暫停'?<Pause size={13}/>:status==='已完工'?<Check size={14}/>:status==='加工中'?<LockKeyhole size={12}/>:null}</b>
              <span>{o.name}</span>
              {(status==='加工中'||status==='暫停')&&<i style={{width:progress+'%'}}/>}
            </button>
          })}
          {compare&&baseline.map(o=>work.some(n=>n.id===o.id&&changed(n,o))?<div key={o.id} className="fg-was" style={{...span(o.start,finish(o)),'--fg-top':o.machine} as CSSProperties}>
            <span>原 {o.id}</span></div>:null)}
          {preview&&<div className="fg-ghost" data-fail={invalid} style={{...span(draft.start,Math.min(end,finish(draft))),'--fg-top':draft.machine} as CSSProperties}>
            <b>{draft.id}</b><span>{time(draft.start)} – {time(finish(draft))}</span>
          </div>}
          {!frozen(selected)&&draft.day===draft.dueDay&&<div style={{'--fg-top':draft.machine,left:percent(draft.due)} as CSSProperties} className="fg-deadline"><i/></div>}
        </div>
      </div>
    </div>
    <div className="fg-legend">
      <span><i/>加工中</span><span><i/>待加工</span><span><i/>保養</span>
      <span><i/>交期</span>
      {compare&&<span><i/>原排程</span>}
      <small><MoveHorizontal size={15}/>15 分鐘 / 格</small>
    </div>
  </div>
}
