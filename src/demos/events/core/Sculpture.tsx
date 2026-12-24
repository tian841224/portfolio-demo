import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

// A changing family of rings on a twisted loop. Drawing the faces in depth
// order lets the blue interiors hide the contours on the far side.
function sketch(context:CanvasRenderingContext2D, phase:number, color:string) {
  const { sin, cos, PI } = Math
  const tau = 2*PI
  const rings = Array.from({length:119}, (_,index) => {
    const a=index/119*tau
    const twist=2*a+phase
    const lift=0.6+0.08*cos(phase)
    const point = (u:number,v:number) => {
      const radius=166+u+27*cos(twist)
      const x=radius*cos(a), y=radius*sin(a), z=v+61*sin(twist)
      const flat=y*cos(lift)-z*sin(lift)
      return [x+0.25*flat,flat-0.29*x,y*sin(lift)+z*cos(lift)]
    }
    const c=point(0,0)
    const t=cos(twist+0.5)
    const path=new Path2D()
    for(let step=0;step<=56;step++) {
      const b=tau*step/56
      const [x,y]=point((69+26*t)*cos(b), (71-20*t)*sin(b)+cos(b)*31*sin(twist))
      if (!step) path.moveTo(x,y)
      else path.lineTo(x,y)
    }
    path.closePath()
    return {path,depth:c[2]}
  })
  context.fillStyle=color
  context.strokeStyle='#f4f8ff'
  context.lineWidth=1.35
  rings.sort((a,b)=>a.depth-b.depth)
  for(const ring of rings) {
    context.fill(ring.path)
    context.stroke(ring.path)
  }
}

export function Sculpture() {
  const canvas=useRef<HTMLCanvasElement>(null)
  const position=useRef(0.27)
  const [paused,setPaused]=useState(()=>!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(()=>{
    const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const change=()=>setPaused(!!media?.matches)
    media?.addEventListener('change',change)
    return ()=>media?.removeEventListener('change',change)
  },[])
  useEffect(()=>{
    const el=canvas.current
    if(!el || !window.Path2D) return
    const context=el.getContext('2d')
    if(!context) return
    const color=getComputedStyle(el).getPropertyValue('--core-blue').trim()
    let id=0, previous=0, visible=false
    function draw(time:number) {
      if(!el || !context) return
      if(visible && !paused) id=requestAnimationFrame(draw)
      if(previous && time-previous<40) return
      if(previous) position.current+=Math.min(time-previous,80)*0.00032
      previous=time
      context.setTransform(1,0,0,1,0,0)
      context.clearRect(0,0,el.width,el.height)
      context.setTransform(2,0,0,2,el.width/2,el.height/2)
      sketch(context,position.current,color)
    }
    draw(0)
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      cancelAnimationFrame(id)
      previous=0
      if(visible && !paused) id=requestAnimationFrame(draw)
    })
    observer.observe(el)
    return ()=>{cancelAnimationFrame(id); observer.disconnect()}
  },[paused])
  return <div className="cr-sculpture">
    <canvas width={1240} height={1080} ref={canvas} aria-hidden="true"/>
    <button type="button" aria-label={paused?'播放動態圖形':'暫停動態圖形'} onClick={()=>setPaused(!paused)}>
      {paused?<Play size={15}/>:<Pause size={15}/>}
    </button>
  </div>
}
