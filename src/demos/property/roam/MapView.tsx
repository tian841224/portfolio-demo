import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Crosshair, Flag, Minus, Plus } from 'lucide-react'
import { City, Route } from './City'
import { cash, stationPoint, stops, type Point, type Stop, type Trip } from './routes'

const initial={x:548,y:506,zoom:1}
function restrict(x:number,y:number,zoom:number) {
  return {x:Math.min(1050,Math.max(80,x)),y:Math.min(960,Math.max(85,y)),zoom:Math.min(3.5,Math.max(1,zoom))}
}
export default function MapView({trips,destination,current,onChoose,reset}:{
  trips:Trip[],destination:Stop,current?:Trip,onChoose:(id:number)=>void,reset:number
}) {
  const box=useRef<HTMLDivElement>(null)
  const [dims,setDims]=useState({w:750,h:690})
  const [view,setView]=useState(initial)
  const pointers=useRef(new Map<number,Point>())
  const {w,h}=dims
  const fit=Math.min(w/1110,(h-45)/940)
  const scale=view.zoom*fit
  const position=({x,y}:Point)=>({left:w/2+(x-view.x)*scale,top:h/2+(y-view.y)*scale})
  useEffect(()=>{
    if(!box.current||!globalThis.ResizeObserver) return
    const observer=new ResizeObserver(([{contentRect:{width,height}}])=>{
      if(width>0&&height>100) setDims({w:width,h:height})
    })
    observer.observe(box.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{setView(initial)},[reset])
  useEffect(()=>{
    const node=box.current
    if(!node) return
    const wheel=(event:WheelEvent)=>{
      if(event.ctrlKey || event.metaKey) return
      event.preventDefault()
      const rect=node.getBoundingClientRect()
      setView(v=>{
        const next=restrict(v.x,v.y,v.zoom*Math.exp(-event.deltaY/560))
        const change=(1/v.zoom-1/next.zoom)/fit
        return restrict(v.x+(event.clientX-rect.left-w/2)*change,v.y+(event.clientY-rect.top-h/2)*change,next.zoom)
      })
    }
    node.addEventListener('wheel',wheel,{passive:false})
    return ()=>node.removeEventListener('wheel',wheel)
  },[fit,w,h])
  function start(e:PointerEvent<HTMLDivElement>){
    if(e.button!==0||(e.target as Element).closest('button'))return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const held=pointers.current
    const prev=held.get(e.pointerId)
    if(!prev)return
    const next={x:e.clientX,y:e.clientY}
    const second=[...held.values()].find(p=>p!==prev)
    held.set(e.pointerId,next)
    const rect=e.currentTarget.getBoundingClientRect()
    setView(v=>{
      const left=rect.left+w/2,top=rect.top+h/2
      const gap=(p:Point)=>second?Math.max(8,Math.hypot(p.x-second.x,p.y-second.y)):1
      const mid=(p:Point,axis:'x'|'y')=>second?(p[axis]+second[axis])/2:p[axis]
      const zoom=restrict(v.x,v.y,v.zoom*gap(next)/gap(prev)).zoom
      const dx=(mid(prev,'x')-left)/v.zoom-(mid(next,'x')-left)/zoom
      const dy=(mid(prev,'y')-top)/v.zoom-(mid(next,'y')-top)/zoom
      return restrict(v.x+dx/fit,v.y+dy/fit,zoom)
    })
  }
  const end=(e:PointerEvent)=>pointers.current.delete(e.pointerId)
  const zoom=(factor:number)=>setView(v=>restrict(v.x,v.y,v.zoom*factor))
  return <div ref={box} role="region" tabIndex={0} aria-label="租屋地圖，方向鍵平移，加減鍵縮放，Home 回到全覽" className="ro-map"
    onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
    onKeyDown={e=>{
      if(e.key==='Home')setView(initial)
      else if(e.key==='+'||e.key==='=')zoom(1.35)
      else if(e.key==='-')zoom(1/1.35)
      else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
        const dx=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
        const dy=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0
        setView(v=>restrict(v.x+dx*60/scale,v.y+dy*60/scale,v.zoom))
      } else return
      e.preventDefault()
    }}>
    <svg className="ro-city" aria-hidden="true" viewBox={`${view.x-w/(scale*2)} ${view.y-h/(scale*2)} ${w/scale} ${h/scale}`}>
      <City/><Route trip={current} destination={destination}/>
    </svg>
    <div className="ro-flag" data-stop={destination} style={position(stationPoint(destination))}>
      <Flag size={15} fill="currentColor"/>{stops[destination][2]}
    </div>
    {trips.map(({home,duration})=><button key={home.id} style={position(home)} className="ro-pin"
      aria-pressed={home.id===current?.home.id} aria-label={`$${cash(home.rent)}，${home.name}，通勤 ${duration} 分`}
      onClick={()=>onChoose(home.id)} onFocus={event=>{
        const rect=event.currentTarget.getBoundingClientRect(),area=box.current!.getBoundingClientRect()
        if(rect.left<area.left||rect.right>area.right||rect.top<area.top||rect.bottom>area.bottom)setView(initial)
      }}>${cash(home.rent)}</button>)}
    <div className="ro-scale">
      <button aria-label="地圖全覽" onClick={()=>setView(initial)}><Crosshair size={19}/></button>
      <button aria-label="放大地圖" disabled={view.zoom>=3.5} onClick={()=>zoom(1.35)}><Plus size={19}/></button>
      <button aria-label="縮小地圖" disabled={view.zoom<=1} onClick={()=>zoom(1/1.35)}><Minus size={19}/></button>
    </div>
    <div className="ro-legend">
      <span>捷運</span><span>公車</span><span>通勤</span><small>青嶼市 · 示意地圖</small>
    </div>
  </div>
}
