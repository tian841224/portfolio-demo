import { useRef, type RefObject } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import type { WalkHandle } from './floorplan'

const keys = [
  ['left', '向左轉', ArrowLeft],
  ['forward', '前進', ArrowUp],
  ['back', '後退', ArrowDown],
  ['right', '向右轉', ArrowRight],
] as const

export default function Controls({walk,disabled}:{walk:RefObject<WalkHandle|null>;disabled:boolean}) {
  const held=useRef(new Set<number>())
  return <div className="hi-controls">
    <div>
      <span>↑ ↓ 前後移動　← → 轉向</span>
      <span>拖曳畫面環視四周</span>
    </div>
    <div role="group" aria-label="室內移動">
      {keys.map(([key,label,Icon])=>{
        const end=(event:{pointerId:number})=>{
          if(held.current.delete(event.pointerId)) walk.current?.move(key,false)
        }
        return <button key={key} aria-label={label} title={label} disabled={disabled}
          onPointerDown={e=>{
            if (e.button!==0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            held.current.add(e.pointerId)
            walk.current?.move(key,true)
          }}
          onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onContextMenu={e=>e.preventDefault()}
          onClick={e=>{
            if(e.detail===0){
              walk.current?.move(key,true)
              walk.current?.move(key,false)
            }
          }}><Icon size={21}/></button>
      })}
    </div>
  </div>
}
