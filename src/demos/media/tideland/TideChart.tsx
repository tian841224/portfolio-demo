import { useId } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { clock, tide } from './guide'

// 同一條潮位曲線驅動繪圖、滑桿和分帶判讀。
const y = (hour: number) => 80 - tide(hour).level * .38
const curve = Array.from({ length: 121 }, (_, i) => (i ? 'L' : 'M') + (i * 4) + ' ' + y(6 + i / 10)).join(' ')

export default function TideChart({ hour, change }: { hour: number; change: (value: number) => void }) {
  const { phase, level } = tide(hour)
  const clip = useId()
  return <div className="tl-chart">
    <div className="tl-line">
      <div className="tl-caption">潮汐模擬 <span>TIDE TABLE</span></div>
      <small><MoveHorizontal size={17}/> 拖曳時間</small>
    </div>
    <div className="tl-reading">
      <time>{clock(hour)}</time>
      <div>{phase} <span>{(level/100).toFixed(2)} m</span></div>
    </div>
    <div className="tl-plot">
      <svg viewBox="0 0 480 95" preserveAspectRatio="none" aria-hidden="true">
        <defs><clipPath id={clip}><path d={curve+'V95H0Z'}/></clipPath></defs>
        <g clipPath={'url(#'+clip+')'}>
          <rect width="480" height="95" fill="#dbebe6"/>
          {Array.from({length: 21}, (_, i) =>
            <path key={i} d={curve} fill="none" stroke="#539ba0" strokeWidth=".7" transform={'translate(0 '+i*4.5+')'}/>
          )}
        </g>
        <path d={curve} fill="none" stroke="currentColor" strokeWidth="1.8"/>
        {[0,120,240,360,480].map(x=><path key={x} d={'M'+x+' 2v93'} stroke="currentColor" strokeOpacity=".28" strokeDasharray="2 4"/>)}
      </svg>
      <span style={{ left: (hour-6)/12*100+'%' }}>
        <i style={{ top: y(hour)/95*100+'%' }}/>
      </span>
      <input type="range" aria-label="模擬潮汐時間" min={6} max={18} value={hour} step={.25}
        aria-valuetext={clock(hour)+' '+phase+'，潮高 '+level+' 公分'} onChange={e=>change(Number(e.target.value))}/>
    </div>
    <div className="tl-hours">
      {[6,9,12,15,18].map(h=><button key={h} onClick={()=>change(h)}>{clock(h)}</button>)}
    </div>
  </div>
}
