import { memo } from 'react'
import { bus, metro, points, stationPoint, stops, type Stop, type Trip } from './routes'

const river='M-80 -560 Q-60 -90 162 46 C463 247 246 283 291 433 S342 662 305 766 Q266 909 298 969 C369 1161 790 1000 1054 1083 S1310 981 1474 923 L1700 833'
const roads=[
 'M-500 550H1270', 'M-740 397 Q52 372 184 389 T593 389 Q745 389 821 426 L1312 674',
 'M-410 893L173 760L365 730H693Q775 728 821 779L1140 1112',
 'M-400 44 L291 148 L443 227H827 Q880 227 928 162 L1100 -71',
 'M500 -260V752Q500 792 542 807L668 850H1230',
 'M717 -357V527Q715 615 688 723L607 1229',
 'M919 -278 Q1035 199 891 390 L650 639 Q601 691 601 742V991',
 'M1260 120 Q840 377 874 622T920 992',
 'M-460 951Q28 941 135 906T522 925Q1143 981 1410 902',
 'M206 -332V365L208 548L138 909L110 1270',
 'M-352 649H1040L1469 250','M798 -423V296 Q814 420 908 455T1543 446',
 'M-650 269L220 285Q270 283 382 316L548 318H758L1362 -11',
 'M95 -480L-79 420L-381 960','M1170 -321L1080 526L1314 1070',
]
const parks=[
  [-41,134,208,125,-4], [542,425,104,79,0], [747,83,104,76,-4],
  [366,603,88,120,0], [786,630,133,66,-22], [518,777,122,54,18],
  [70,424,107,70,0], [1022,303,146,94,-25], [408,36,150,56,-5],
  [14,866,140,130,-15], [736,924,164,72,14], [-355,538,156,118,8],
  [-168,680,100,165,-8],[1164,741,146,207,20],[571,-200,212,136,-6],
]
const details = [
  [46,343,'博愛街',2], [808,284,'長青路',-33], [693,104,'文　化　路',90], [124,663,'長堤街',-79],
  [659,799,'園　林　路',-74], [826,822,'松林路',0], [557,904,'新港西街',4], [634,345,'中山南路',0],
  [925,570,'晴峰路',-5], [191,98,'水岸路',28], [453,486,'中央路',90], [988,696,'和平路',-28],
] as const
const neighborhoods=[[49,68,'學府區'],[505,50,'中城區'],[817,58,'東丘區'],[563,978,'新港區']] as const
const transit = [
  {stops:metro,color:'#008689'},
  {stops:bus,color:'#ec703d'},
]
function Landmark({kind,x,y,label}:{kind:'school'|'park'|'tower'|'pier';x:number;y:number;label:string}) {
  return <g transform={`translate(${x} ${y})`}>
    <g stroke="#316559" strokeLinejoin="round" strokeWidth={2.7} strokeLinecap="round" fill="#fffef4">
      {kind==='school'?<>
        <path d="M-38 21V-5L0 -25L38 -5V21Z" fill="#cadac4"/>
        <path d="M-28 20V-6H28V20M-36 -6L0 -28L36 -6ZM-22 18V0M-9 18V0M8 18V0M22 18V0M-34 22H34"/>
        <circle cy="-15" r="3" fill="#316559"/>
      </>:kind==='park'?<>
        <path d="M-26 14V25M0 12V27M25 12V23M-36 26H36"/>
        <path d="M-26 -19L-41 14H-11ZM20 -16L5 12H35Z" fill="#78c392"/>
        <path d="M0 -32L-17 -4H-11L-23 15H22L9 -5H16Z" fill="#b6e2a1"/>
      </>:kind==='tower'?<>
        <path d="M-30 23V-4L-10 -14V23M-10 23V-32L10 -24V23M10 23V-10L28 -5V23M-38 23H38"/>
        <path d="M-20 12V1M0 12V-14M20 12V1"/>
      </>:<>
        <path d="M-36 10L-22 22H23L39 3H14L3 10ZM-23 9V-6H-9V7M0 9V-31L18 -5H0"/>
        <path d="M-38 26q12 6 22 0q14 6 25 0q12 6 24 0" fill="none"/>
      </>}
    </g>
    <text y="51" fill="#457362" textAnchor="middle" fontSize="18" fontWeight="600" stroke="#fcfcf2" strokeWidth="5" paintOrder="stroke">{label}</text>
  </g>
}

export const City = memo(function City() {
  return <>
    <defs>
      <pattern id="ro-block" patternUnits="userSpaceOnUse" width="183" height="142">
        <path fill="#fffcf6" d="M0 0H183V142H0Z"/>
        {[[3,3,57,60],[65,3,49,60],[120,3,60,60],[3,68,88,70],[96,68,84,70]].map(([x,y,w,h])=>
          <g key={x+'-'+y} transform={`translate(${x} ${y})`}>
            <rect fill="#eeece3" width={w} height={h} rx={4}/>
            <path fill="#e5e3d9" d={`M5 5H${w-7}v16H18v10H5ZM5 ${h-5}v-18H${w/2}v7H${w-6}v11ZM${w-7} 22v14h-14V22Z`}/>
          </g>
        )}
      </pattern>
      <pattern id="ro-side" patternUnits="userSpaceOnUse" width="183" height="142" patternTransform="rotate(-15)">
        <rect width="183" height="142" fill="url(#ro-block)"/>
      </pattern>
      <pattern id="ro-east" patternUnits="userSpaceOnUse" width="183" height="142" patternTransform="rotate(-32)">
        <rect width="183" height="142" fill="url(#ro-block)"/>
      </pattern>
      <pattern id="ro-water" patternUnits="userSpaceOnUse" width="52" height="72">
        <path d="M0 14Q4 19 8 14T16 14M28 49Q32 54 36 49T44 49" fill="none" stroke="#83cbd4" strokeWidth={2}/>
      </pattern>
      <pattern id="ro-trees" width="40" height="52" patternUnits="userSpaceOnUse">
        <circle fill="#a6d99d" cx="12" cy="13" r="8"/><circle fill="#abdaa2" cx="32" cy="32" r="6"/>
      </pattern>
    </defs>
    <rect x="-1600" y="-1200" width="4320" height="3400" fill="url(#ro-block)"/>
    <path d="M-1600 -1200H408V240L333 869L268 2200H-1600Z" fill="url(#ro-side)"/>
    <path d="M780 2200L868 600L742 322L1221 -1200H2720V2200Z" fill="url(#ro-east)"/>
    {parks.map(([x,y,w,h,r])=><g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect fill="#c6e5b7" width={w} height={h} rx="10"/>
      <rect fill="url(#ro-trees)" width={w} height={h} rx="10"/>
      <path d={`M0 ${h/2}Q${w*.62} ${h/2} ${w*.76} 0M${w*.46} ${h*.4}T${w*.88} ${h}`} fill="none" stroke="#f3f5cf" strokeWidth={4}/>
    </g>)}
    <g fill="none">
      <path d={river} stroke="#c4e7b7" strokeWidth="111"/>
      <path d={river} stroke="#f4f8e4" strokeWidth="90"/>
      <path d={river} stroke="#bae1b4" strokeWidth="81"/>
      <path d={river} stroke="#9cd8e1" strokeWidth="73"/>
      <path d={river} stroke="url(#ro-water)" strokeWidth="73"/>
      {roads.map((d,i)=><path key={i} d={d} stroke="#dcded5" strokeWidth={i<6?19:12}/>)}
      {roads.map((d,i)=><path key={i} d={d} stroke={i<6?'#fffbdd':'#fffef8'} strokeWidth={i<6?16:10}/>)}
      <path d="M-280 1163C225 634 260 546 542 453S856 130 1108 -182" stroke="#d4d3cb" strokeWidth="8"/>
      <path d="M-280 1163C225 634 260 546 542 453S856 130 1108 -182" stroke="#fff" strokeWidth="4" strokeDasharray="9 7"/>
    </g>
    {details.map(([x,y,t,r])=><text key={t} transform={`translate(${x} ${y}) rotate(${r})`} fontSize="15" fill="#99988a">{t}</text>)}
    {neighborhoods.map(([x,y,t])=><text key={t} x={x} y={y} fontSize="26" letterSpacing="7" fill="#86887f" opacity=".84">{t}</text>)}
    <text transform="translate(320 795) rotate(-79)" fontSize="21" letterSpacing="10" fill="#447e95">青嶼川</text>
    <Landmark kind="school" x={128} y={452} label="海洋大學"/>
    <Landmark kind="park" x={599} y={646} label="中央公園"/>
    <Landmark kind="tower" x={773} y={194} label="東丘商圈"/>
    <Landmark kind="pier" x={1039} y={938} label="新港碼頭"/>
    {transit.map(({color,stops})=><g key={color} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={points(stops.map(stationPoint))} stroke="#fff" strokeWidth="12"/>
      <polyline points={points(stops.map(stationPoint))} stroke={color} strokeWidth="8"/>
    </g>)}
  </>
})

export function Route({trip,destination}:{trip?:Trip;destination:Stop}) {
  const rail=trip?.rides.flatMap(ride=>ride.stops.map(stationPoint))??[]
  const [from,,to]=trip?.foot??[]
  return <>
    {trip&&<g key={trip.home.id+':'+destination} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id="ro-walk" maskUnits="userSpaceOnUse"
        x={Math.min(from.x,to.x)-14} y={Math.min(from.y,to.y)-14}
        width={Math.abs(from.x-to.x)+28} height={Math.abs(from.y-to.y)+28}>
        <polyline className="ro-trace-walk" pathLength="1" points={points(trip.foot)} stroke="#fff" strokeWidth="20"/>
      </mask>
      <g mask="url(#ro-walk)">
        <polyline points={points(trip.foot)} stroke="#fff" strokeWidth="10"/>
        <polyline points={points(trip.foot)} stroke="#113937" strokeWidth="7" strokeDasharray="2 13"/>
      </g>
      {rail.length>0&&<>
        <polyline className="ro-trace-ride" pathLength="1" points={points(rail)} stroke="#133934" strokeWidth="18"/>
        <polyline className="ro-trace-ride" pathLength="1" points={points(rail)} stroke="#ffde29" strokeWidth="10"/>
      </>}
    </g>}
    {(Object.keys(stops) as Stop[]).map(stop=>{
      const [x,y,name]=stops[stop]
      const active=trip?.rides.some(r=>r.stops.includes(stop))
      const c=active?'#133934':metro.includes(stop)?'#008689':'#d25927'
      return <g key={stop} transform={`translate(${x} ${y})`}>
        <circle r={stop==='station'?15:10} stroke={c} strokeWidth="5" fill={stop===destination?'#ffdd28':'#fff'}/>
        {stop!==destination&&<text x={bus.includes(stop)?-20:0} y={stop==='station'?-18:bus.includes(stop)?6:34} fill={c}
          fontSize={21} textAnchor={bus.includes(stop)?'end':'middle'} fontWeight="700" stroke="#fffef9" strokeWidth="6" paintOrder="stroke">{name}</text>}
      </g>
    })}
  </>
}
