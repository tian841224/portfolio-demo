import { useState } from 'react'
import { ArrowUpRight, Flag, Mountain, Timer } from 'lucide-react'
import { course, locate, money, round, stations, track, type Race } from './race'

const path = 'M-12 362Q38 316 60 321L89 300Q113 291 123 258L153 277Q192 287 213 269L229 264L262 232Q269 216 279 214L315 219Q341 217 370 186Q464 212 489 133L520 139L545 132L559 144Q593 141 611 104L630 110L672 106L740 49'
function Coast({race,km}:{race:Race;km:number}){
  const points=course(race.km)
  const [,x,y]=locate(points,km)
  const line=(data:number[][])=>data.map(([,a,b])=>a+','+b).join(' ')
  return <svg viewBox="0 0 700 356" className="db-map" role="img" aria-label={race.name+'海岸示意圖，沿原路折返'}>
    <rect width="700" height="356" fill="#bae5e7"/>
    <path d={path+'V-20H-12Z'} fill="#eaeade"/>
    <g fill="none" stroke="#cbd1bf">
      {Array.from({length:15},(_,i)=><path key={i} d="M-40 200Q54 99 98 138T224 91T320 67T455-30" transform={'translate('+i*9+' '+(-i*9)+')'}/>)}
    </g>
    <g fill="none" stroke="#fff">{[6,13,22].map(y=><path key={y} d={path} transform={'translate(0 '+y+')'}/>)}</g>
    <g fill="none" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={line(track)} stroke="#b8baa8"/>
      <polyline points={line(points)} stroke="#09202b"/>
    </g>
    <g fontSize="20" fontWeight="600" fill="#09202b">
      {stations.map(({name,d})=>{
        const [,cx,cy]=locate(track,d)
        return <g key={name} opacity={d>race.km/2 ? .4 : 1}>
          <circle cx={cx} cy={cy} r="8" stroke="#09202b" strokeWidth="4" fill={d===race.km/2?'#e4ff32':'white'}/>
          <text x={cx} y={d===0 ? 198 : cy-32} textAnchor="middle" stroke="#eaeade" strokeWidth="6" paintOrder="stroke">{name}</text>
        </g>
      })}
      <text x="472" y="250" fontStyle="italic" opacity=".55" fontSize="16" letterSpacing="3">PACIFIC OCEAN</text>
      <text x="28" y="337" fontSize="16">起終點</text>
      <text x="45" y="57" fontSize="16">N ↗</text>
    </g>
    <circle cx={x} cy={y} r="16" stroke="white" strokeWidth="4" fill="#ec4f21"/>
    <circle cx={x} cy={y} r="5" fill="white"/>
  </svg>
}

export default function Course({race, booked, join}: {race:Race; booked:boolean; join:()=>void}){
  const {km}=race
  const [at,setAt]=useState(km/2)
  const points=course(km)
  const stops=stations.filter(s=>s.d<=km/2)
  const elevation=locate(points,at)[3]
  const ascent=points.reduce((n,p,i)=>n+(i?Math.max(0,p[3]-points[i-1][3]):0),0)
  const profile=points.map(([d,,,h])=>[d/km*700,100-h*1.3].join(',')).join(' ')
  const here=stops.find(s=>s.d===round(Math.min(at,km-at)))
  return <section id="db-route" className="db-route">
    <div className="db-section-top"><h2>路線與補給</h2><span>{race.name}　／　{km} KM</span></div>
    <div className="db-columns">
      <div>
        <div className="db-map-frame">
          <Coast race={race} km={at}/>
          {stops.map(s=>{
            const [,x,y]=locate(track,s.d)
            return <button key={s.d} aria-label={'定位到 '+s.d+' 公里'} title={s.name+'・'+s.supply}
              style={{left:x/7+'%',top:y/3.56+'%'}} onClick={()=>setAt(s.d)}/>
          })}
        </div>
        <div className="db-alt">
          <div><output>{at} km　／　海拔 {Math.round(elevation)} m</output><small>拖曳查看沿途高度</small></div>
          <div className="db-graph">
            <svg viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true">
              <polygon points={'0,100 '+profile+' 700,100'} fill="#acc3bb"/>
              <polyline points={profile} fill="none" stroke="#09202b" strokeWidth="2"/>
              <path d={`M${at/km*700},0v100`} stroke="#d93505" strokeWidth="3"/>
            </svg>
            <input type="range" min="0" max={km} value={at} step=".05" aria-label="沿線里程" aria-valuetext={at+' 公里，海拔 '+Math.round(elevation)+' 公尺'} onChange={e=>setAt(+e.target.value)}/>
          </div>
          <div><small>起點</small><small>{km/2} km 折返</small><small>{km} km 終點</small></div>
        </div>
      </div>
      <div className="db-summary">
        <dl>{([[Flag,'起跑',race.start],[Timer,'關門',race.closes],[Mountain,'總爬升',ascent+' m']] as const).map(([Icon,label,value])=><div key={String(label)}><dt><Icon/>{String(label)}</dt><dd>{String(value)}</dd></div>)}</dl>
        <p>{race.note}</p>
        <h3>補給站 <small>往返共用，點選可定位</small></h3>
        {stops.map(s=><button key={s.d} aria-pressed={here===s} className="db-stop" onClick={()=>setAt(s.d)}>
          <strong>{s.d}K</strong> <b>{s.name}</b> <span>{s.supply}</span>
        </button>)}
        <button className="db-action" onClick={join}>{booked ? "我的號碼布" : "報名"+race.name+"　"+money(race.fee)}<ArrowUpRight/></button>
      </div>
    </div>
  </section>
}
