import { memo } from 'react'

export function Seal() {
  return <svg viewBox="0 0 42 42" fill="currentColor" aria-hidden="true">
    <path d="M21 1A20 20 0 0 1 41 19C30 16 25 5 12 6A20 20 0 0 1 21 1ZM2 15Q9 1 27 15T41 23Q35 28 22 19T2 15ZM1 22Q10 13 22 22T40 27Q32 41 16 28T1 26ZM2 29Q8 27 18 34T32 38A20 20 0 0 1 2 29Z"/>
  </svg>
}

type Ridge = [number, number][]
// Each engraved contour follows the profile of its ridge, with parallax towards the shore.
function contour(points:Ridge, row:number, count:number) {
  const t=row/count
  const pairs:string[]=[]
  let section=1
  for (let x=0;x<=900;x+=5) {
    const u=x+(Math.sin(x*.017+row*.033)*21-41)*t
    while (section<points.length-1 && u>points[section][0]) section++
    const [x1,y1]=points[section-1], [x2,y2]=points[section]
    const h=y1+(y2-y1)*(u-x1)/(x2-x1)
    const texture=3*Math.sin(u*.15)+2*Math.sin(u*.36)+2*Math.sin(u*.75)
    const y=(h+texture)*(1-t)+416*t + Math.sin(u*.044+t*10)*5*t
    pairs.push(x+','+y.toFixed(1))
  }
  return 'M'+pairs.join(' ')
}
const ranges: [Ridge,number,string,string][] = [
  [[[-120,209],[75,270],[155,217],[200,264],[289,207],[322,224],[416,173],[502,244],[638,177],[710,228],[831,163],[920,192]],25,'#143f46','#69958b'],
  [[[-120,276],[94,340],[230,322],[297,269],[375,292],[438,230],[480,238],[554,172],[568,176],[652,91],[693,126],[725,139],[811,231],[842,215],[927,257]],49,'#0c373c','#c9b776'],
  [[[-120,318],[80,306],[234,355],[322,306],[363,333],[468,298],[504,302],[547,262],[652,283],[732,209],[774,219],[838,195],[920,214]],30,'#0c3338','#65a199'],
  [[[-120,296],[87,324],[156,302],[260,349],[339,345],[434,379],[540,336],[590,339],[629,307],[735,324],[836,257],[920,261]],19,'#092e33','#598f86'],
]
const ridges = ranges.map(([points,count,fill,stroke])=>({
  fill, stroke, outline:contour(points,0,count)+'V427H0Z',
  strokes:Array.from({length:count},(_,i)=>contour(points,i,count)).join(' '),
}))
const water = Array.from({length:28},(_,i)=>{
  const y=402+i*5
  return 'M0 '+y+'q110 '+(14*Math.cos(i/4))+' 237 0t210 0 250 0 220 0'
}).join(' ')
const waves = Array.from({length:56},(_,i)=>
  'M-30 '+(70+i*4)+'q120 -82 270 1t270 1 270 1 270 1').join(' ')

const Landscape = memo(function Landscape() {
  return <svg className="yn-scene" aria-hidden="true" viewBox="0 0 900 568">
    <defs>
      <linearGradient id="yn-foil" x1="0" x2="1" y1="0" y2=".7">
        <stop stopColor="#ac8651"/><stop offset=".29" stopColor="#ffebae"/><stop offset=".61" stopColor="#d3b770"/>
        <stop offset=".76" stopColor="#f1dca1"/><stop offset="1" stopColor="#b3915f"/>
      </linearGradient>
      <pattern id="yn-weave" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0L4 4M-2 2L2 6M2-2L6 2" stroke="#ede9bb" strokeWidth=".6" opacity=".25"/>
      </pattern>
    </defs>
    <path fill="#12454a" d="M0 0h900v568H0z"/>
    <path d={waves} stroke="#69a5a2" opacity=".26" strokeWidth=".9" fill="none"/>
    <circle cx="543" cy="171" r="97" fill="url(#yn-foil)"/>
    <g fill="none" stroke="#e6c886">
      <circle cx="543" cy="171" r="104" strokeWidth="1.4"/>
      <circle cx="543" cy="171" r="111" strokeDasharray="1,5"/>
      <path d="M316 114h204m-173 7h49m57 7h77M710 92h135m-71 7h108m-128 7h65M316 172h236m-207 8h80"/>
    </g>
    {ridges.map(({fill,stroke,outline,strokes})=>
      <g key={fill}><path d={outline} fill={fill}/><path d={strokes} stroke={stroke} strokeWidth="1.5" fill="none"/></g>
    )}
    <path d="M0 400h900v168H0z" fill="#092e33"/>
    <path d={water} stroke="#9bc1b1" strokeWidth="1.2" opacity=".26" fill="none"/>
    <path d="M0 0h900v568H0z" fill="url(#yn-weave)"/>
    <path d="M699 53q21 5 23 14q4-12 27-16q-23-1-28 9q-7-9-22-7Zm-50 24q12 1 16 8q3-7 14-11q-10 0-14 6q-5-5-16-3Z" fill="#f7dda1"/>
    <g transform="translate(58 222)">
      <rect x="-3" y="-3" width="108" height="90" rx="18" fill="#0d353a"/>
      <rect width="102" height="84" rx="15" fill="url(#yn-foil)"/>
      <path d="M0 26h32l8-10h22l9 10h31M0 58h32l8 10h22l9-10h31M32 26v32m39-32v32M0 42h32m39 0h31M26 0v18l6 8M76 0v18l-5 8m-39 32-6 8v18m45-26 5 8v18" stroke="#756243" strokeWidth="2" fill="none"/>
    </g>
    <g transform="translate(188 264)" fill="none" stroke="#fff3ca" strokeLinecap="round" strokeWidth="4">
      <path d="M0-12q6 12 0 24M9-17q10 17 0 34M18-22q14 22 0 44M27-27q18 27 0 54"/>
    </g>
  </svg>
})

export function DebitCard({flipped, frozen, flip}:{flipped:boolean, frozen:boolean, flip:()=>void}) {
  return <button className="yn-plastic" onClick={flip} data-flipped={flipped} data-frozen={frozen}
    aria-label={flipped?'Yun Bank DEMO 山海系列 玉山初日 本卡僅供展示，不具支付功能。山海金融卡末四碼 1786，翻回正面':'YUN •••• 1786 DEBIT 山海金融卡末四碼 1786，翻至背面'}>
    <span className="yn-rotor" aria-hidden="true">
      <span className="yn-obverse">
        <Landscape/>
        <span className="yn-card-name"><Seal/> YUN</span>
        <span className="yn-card-tail">••••　1786</span>{' '}
        <span className="yn-card-type">DEBIT</span>
      </span>
      <span className="yn-reverse">
        <span className="yn-stripe"/>
        <span className="yn-signature">Yun Bank <b>DEMO</b></span>
        <span className="yn-disclaimer">山海系列　玉山初日<br/>本卡僅供展示，不具支付功能。</span>
        <Seal/>
      </span>
    </span>
  </button>
}
