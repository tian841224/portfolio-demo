import { memo, type CSSProperties } from 'react'
import { details, drink, teas, type Recipe } from './tea'

function Leaves({transform}:{transform:string}){
  return <g transform={transform} stroke="#143e31" strokeWidth="1.3">
    <path d="M-25 9 Q88 29 190 139" fill="none" strokeWidth="5"/>
    {[[48,26,-35],[76,44,79],[110,64,-7],[134,86,68],[163,111,15]].map(([x,y,r],i)=>
      <g key={i} transform={'translate('+x+' '+y+') rotate('+r+') scale('+(1-i*.075)+')'}>
        <path d="M0 0Q35-48 133-3Q43 36 0 0" fill={i%2?'#35694d':'#235941'}/>
        <path d="M3 0Q64-12 130-3" stroke="#bad1a6" fill="none"/>
        {Array.from({length:13},(_,n)=><path key={n} d={'M'+(n*8+7)+' -4 l20 -14 M'+(n*8+7)+' -4 l18 14'}
          stroke="#c4da9e" opacity=".7" fill="none" strokeWidth=".9" clipPath="url(#sip-leaf)"/>)}
      </g>)}
  </g>
}

export const Landscape=memo(function Landscape(){
  return <svg className="sip-land" aria-hidden="true" viewBox="0 0 660 760" preserveAspectRatio="xMidYMid slice">
    <defs>
      <clipPath id="sip-leaf"><path d="M0 0Q35-48 133-3Q43 36 0 0"/></clipPath>
      <pattern id="sip-etch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <path d="M1 0V5" stroke="#174a39" strokeOpacity=".24" strokeWidth="1.3"/>
      </pattern>
      <pattern id="sip-field" width="12" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0l6 4 6-4M0 4l6 4 6-4" stroke="#bcd29d" strokeOpacity=".54" strokeWidth="1" fill="none"/>
      </pattern>
    </defs>
    <rect width="660" height="760" fill="#d4e6d0"/>
    <circle cx="336" cy="310" r="231" fill="#ffbf61"/>
    <path d="M0 230h174q-22-31-50-14q-26-52-56-9q-18-8-27 3H0M660 303H429q19-17 42-14q17-31 49-26q51-53 89 9q18-11 33 2h18M550 365H366h145q26-13 39 0" fill="#fffae8"/>
    <path d="M0 420Q95 387 152 329Q167 323 184 347Q271 400 307 392Q432 353 471 371Q512 297 664 328V760H0" fill="#9dbea0"/>
    <path d="M0 420Q95 387 152 329Q167 323 184 347Q271 400 307 392Q432 353 471 371Q512 297 664 328V760H0" fill="url(#sip-etch)"/>
    <path d="M0 484Q72 394 206 401Q282 401 410 428Q543 411 672 355V760H0" fill="#78a384"/>
    <path d="M0 441C227 403 269 568 660 428V760H0" fill="#417858"/>
    <path d="M0 441C227 403 269 568 660 428V760H0" fill="url(#sip-field)"/>
    <path d="M0 580Q176 537 349 545C464 547 530 408 660 409V760H0" fill="#27563d"/>
    {Array.from({length:13},(_,i)=><path key={i} d={'M0 '+(610+16*i)+' Q130 '+(539+i*6)+' 335 '+(557+8*i)+' C473 '+(553+9*i)+' 570 '+(410+12*i)+' 660 '+(428+i*16)}
      fill="none" stroke="#b5d190" opacity=".84" strokeWidth={1+i*.3}/>)}
    <ellipse cx="355" cy="770" rx="450" ry="178" fill="#e6ddba"/>
    <ellipse cx="360" cy="787" rx="450" ry="178" fill="#f7eaca"/>
    {Array.from({length:11},(_,i)=><path key={i} d={'M-30 '+(691+i*13)+' Q185 '+(630+i*13)+' 675 '+(650+i*13)} stroke="#d9c996" fill="none" opacity=".58"/>)}
    <Leaves transform="translate(684 -4) scale(-.94 .94) rotate(6)"/>
    <Leaves transform="translate(-24 765) scale(.92 -.92) rotate(-4)"/>
    <Leaves transform="translate(707 715) scale(-.6 .6) rotate(-17)"/>
  </svg>
})

function IceCube({x,y,r,s}:{x:number,y:number,r:number,s:number}) {
  return <g transform={'translate('+x+' '+y+') rotate('+r+') scale('+s+')'}>
    <path d="M-28-24Q-24-29 13-23L29-9L28 24L-11 29L-27 13Z" fill="#fffbe0" fillOpacity=".4" stroke="#fffde6" strokeWidth="1.4"/>
    <path d="M-28-24L-12-11L29-9L13-23Z" fill="#fff" opacity=".56"/>
    <path d="M-27-22L-12-11L-11 29L-27 13Z" fill="#673916" opacity=".24"/>
    <path d="M-10 21L-12-11L21-9M25 2L24 16Q24 22 16 21" fill="none" stroke="#fff" strokeWidth="2" opacity=".8"/>
  </g>
}

const pattern=(n:number)=>Math.abs(Math.sin(n*82.6+37.2)*342.67)%1
const cubes=[[107,156,20,1],[232,134,-27,1.25],[168,143,23,.87],[141,89,14,1],[77,100,-30,.82],[223,97,-27,.98],[269,107,34,.76],[160,116,-10,.92]]
function Pearls({extras}:{extras:number[]}){
  if(!extras.length) return null
  const count=extras.length===2?32:22
  return <g className="sip-fall">{Array.from({length:count},(_,i)=>{
    const odd=Math.floor(i/8)%2
    const x=92+(i%8)*24+odd*8+pattern(i)*6
    const y=453-Math.floor(i/8)*21 +pattern(61+i)*8 - (x-180)**2/620
    const e=extras[(i+Math.floor(i/8))%extras.length]
    return <g key={i} transform={'translate('+x+' '+y+') rotate('+(pattern(4+i)*70-35)+')'}>
      {e===0?<circle r={11+pattern(i)*3} fill="url(#sip-pearl)" stroke="#301908"/>:
      <g>
        <rect x="-14" y="-10" width="27" height="21" rx="3" fill={e===1?'#fff8e6':'#692901'} stroke={e===1?'#e4bf72':'#58321e'}/>
        <path d="M-13-9L-5-15L17-14L12-9Z" fill={e===1?'white':'#c06c26'}/>
        <path d="M11-9L18-14V5L11 10Z" fill={e===1?'#e2c085':'#532207'}/>
      </g>}
    </g>
  })}</g>
}

function Lemon({transform}:{transform:string}){
  return <g transform={transform}>
    <ellipse rx="61" ry="61" fill="#fcf7ca" stroke="#8ba72b" strokeWidth="7"/>
    {Array.from({length:10},(_,i)=><path key={i} transform={'rotate('+i*36+')'} d="M4 -1L53-15Q58 1 53 15Z" fill="#efdc51" stroke="#fff8d2" strokeWidth="2"/>)}
  </g>
}

export function Glass({recipe:r}:{recipe:Recipe}) {
  const [dark,mid,light,milk,cream]=teas[r.tea].colors
  const latte=r.style===1
  const body='M52 89L76 450C78 491 282 491 284 450L308 89Z'
  const iceCount=[8,5,2,0][r.ice]
  return <svg viewBox="0 0 360 530" className="sip-glass" role="img" aria-label={drink(r)+'，'+details(r)}>
    <defs>
      <linearGradient id="sip-liquid" x2="0" y2="1">
        <stop stopColor={dark}/>
        <stop offset=".2" stopColor={latte?milk:mid}/>
        <stop offset=".72" stopColor={latte?cream:light}/>
        <stop offset=".94" stopColor={latte?milk:mid}/>
        <stop offset="1" stopColor={dark}/>
      </linearGradient>
      <linearGradient id="sip-sheen">
        <stop stopColor="#fff" stopOpacity=".92"/><stop offset=".04" stopColor="#392515" stopOpacity=".35"/>
        <stop offset=".14" stopColor="#fff" stopOpacity=".32"/><stop offset=".3" stopColor="#fff" stopOpacity=".02"/>
        <stop offset=".75" stopColor="#6a2a14" stopOpacity=".04"/><stop offset=".9" stopColor="#502014" stopOpacity=".37"/>
        <stop offset=".96" stopColor="#fff" stopOpacity=".58"/><stop offset="1" stopColor="#fff" stopOpacity=".1"/>
      </linearGradient>
      <linearGradient id="sip-straw"><stop stopColor="#692713"/><stop offset=".3" stopColor="#ec895b"/><stop offset=".75" stopColor="#bd4721"/><stop offset="1" stopColor="#70230f"/></linearGradient>
      <radialGradient id="sip-pearl" cx=".34" cy=".22"><stop stopColor="#9f7150"/><stop offset=".3" stopColor="#512b1e"/><stop offset="1" stopColor="#20100d"/></radialGradient>
      <radialGradient id="sip-drop" cx=".35" cy=".32"><stop stopColor="white"/><stop offset=".55" stopColor="#f4f1dd" stopOpacity=".35"/><stop offset="1" stopColor="#734827" stopOpacity=".6"/></radialGradient>
      <clipPath id="sip-body"><path d={body}/></clipPath>
    </defs>
    <ellipse cx="192" cy="483" rx="158" ry="24" fill="#53371b" opacity=".16"/>
    <ellipse cx="180" cy="479" rx="105" ry="18" fill="#5b371c" opacity=".25"/>
    <path d="M47 80L70 462C72 505 287 505 290 462L313 80Z" fill="#fff6d9" fillOpacity=".87" stroke="#92896c" strokeWidth="2"/>
    <ellipse cx="180" cy="81" rx="133" ry="31" fill="#fbf8e2" fillOpacity=".65" stroke="#fffbf4" strokeWidth="4"/>
    <g clipPath="url(#sip-body)">
      <path d={body} fill="url(#sip-liquid)"/>
      <g className="sip-swish" key={r.style+'-'+r.tea}>
        {latte&&<>
          <path d="M13 205Q110 78 137 220T252 192Q311 130 342 202V425C187 312 165 458 18 350" fill={cream} opacity=".54"/>
          <path d="M32 82Q72 280 127 242T208 277T355 228V75Z" fill={mid} opacity=".33"/>
          <path d="M6 217Q81 300 145 244T243 253Q271 278 333 192" fill="none" stroke="#fff3d9" strokeWidth="28" opacity=".34"/>
        </>}
        <path d="M0 376Q64 339 123 380T235 370T350 336V500H0" fill={dark} opacity={.045*r.sugar}/>
        {r.style===2&&<>
          <Lemon transform="translate(78 262) rotate(15) scale(.9 1.08)"/>
          <Lemon transform="translate(266 338) rotate(-22) scale(.85 1)"/>
        </>}
      </g>
      <path d="M220 73L242 80L144 467H120Z" fill="#68391a" opacity={latte?.12:.26}/>
      <Pearls extras={r.extras} key={r.extras.join()}/>
    </g>
    <ellipse cx="180" cy="89" rx="128" ry="30" fill={mid} stroke={milk} strokeWidth="4"/>
    <g transform="rotate(14 227 86)">
      <rect x="215" y="8" width="26" height="98" rx="7" fill="url(#sip-straw)"/>
      <ellipse cx="228" cy="9" rx="13" ry="4" fill="#402015" stroke="#d3744d" strokeWidth="2"/>
    </g>
    <g className="sip-ice" key={r.ice}>{cubes.slice(8-iceCount).map(([x,y,angle,s])=><IceCube key={x} x={x} y={y} r={angle} s={s}/>)}</g>
    {Array.from({length:34},(_,n)=>{
      const x=n*7.2+60
      return <circle key={n} cx={x} cy={116-(x-180)**2/671+pattern(n)*7} r={pattern(n)*3.1} stroke="#fff2ce" fill={cream} opacity=".85"/>
    })}
    <path d="M48 81Q180 140 312 81L290 458C287 500 73 500 70 458Z" fill="url(#sip-sheen)"/>
    <path d="M48 79C48 121 311 121 312 79M78 458C85 495 277 495 282 458" fill="none" stroke="white" strokeOpacity=".89" strokeWidth="4"/>
    <path d="M64 128L77 359M80 376L83 406M294 133L288 240" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".64"/>
    {Array.from({length:68},(_,n)=><circle key={n} cx={89+pattern(n)*180} cy={138+pattern(n+87)*295} r={.7+pattern(n+182)*4} fill="url(#sip-drop)" opacity=".67"/>)}
    <g transform="translate(180 274)">
      <rect x="-33" y="-95" width="66" height="190" rx="31" fill="#a8361f"/>
      <rect x="-28" y="-90" width="56" height="180" rx="28" fill="none" stroke="#fbe2b2" strokeWidth="1.4"/>
      <g fill="#fff5dd" fontSize="31" textAnchor="middle" style={{fontFamily:'var(--sip-serif)',fontWeight:700} as CSSProperties}>
        {[...'三時茶務'].map((c,i)=><text key={c} y={-52+i*41}>{c}</text>)}
      </g>
    </g>
  </svg>
}
