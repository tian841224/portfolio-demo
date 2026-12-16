import type { ReactElement } from 'react'
import type { Slug } from './catalog.ts'

// 章首線稿採用當頁的印刷色。只在進入品牌頁後繪製。
function repeat(count: number, draw: (i: number) => ReactElement) {
  return Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>)
}

function Hills() {
  return <>
    <path d="M9 147Q59 95 126 120T288 114M42 153Q93 126 141 140T281 133M96 160Q142 148 173 157T254 151"/>
    <path opacity=".52" d="M30 113 73 85 90 91 124 74 209 110M158 85 193 62 267 102M51 104l20-11-2 6 16-4"/>
  </>
}

const drawings = {
  nagi: () => <>
    <path d="M30 98Q89 27 199 77L226 89 276 56 261 94 274 126 225 102Q99 160 30 98ZM30 98l27 6M77 68q27 19 5 52M91 62Q127 33 169 50l-3 13M135 128l28 11 17-18M97 94q23-12 47 8l-40-1z"/>
    <circle cx="61" cy="88" r="5"/><path d="M98 80Q160 80 225 95M85 57Q33 55 16 74m5 52q42 25 102 18m53-9q24-11 50-12" />
    {repeat(7,i => <path transform={'translate('+(10*i)+' 0)'} d="M113 67q7 5 0 10m29 14q6 5 0 9m1 5q5 4 0 8" opacity=".65"/>)}
  </>,
  rouge: () => <>
    <ellipse cx="151" cy="54" rx="83" ry="13"/><path d="M68 54q19 53 80 56v39q-3 5-32 8q36 7 70 0-28-4-32-8v-39q61-4 80-56M79 72q65 14 143 0M93 81q17 18 47 22"/>
    <path d="M112 54Q126 6 200 22q27 10-13 23l-48 14M111 54Q138 18 199 22M137 35q-9 12 2 24M196 35l40-20M197 42l39-24"/>
    {repeat(5,i=><path d={'M'+(155+6*i)+' 47l9-16'} opacity=".6"/>)}
  </>,
  crux: () => <>
    <path d="M39 159V21H222L268 67 226 126V159ZM222 21 184 99 226 126M39 107l106-86M117 159l67-60M39 136l75-62" />
    <path d="M83 145Q204 92 98 84T185 34" strokeDasharray="3 5"/>
    {[[85,144],[141,126],[143,100],[99,84],[98,59],[182,37]].map(([x,y],i)=>
      <path key={i} transform={'translate('+x+' '+y+') rotate('+i*32+')'} d="M-13 2q4-19 26-4L5 7H-9Z" fill="currentColor"/>)}
    {repeat(5, i=><path transform={'translate(0 '+(i*22)+')'} d="M50 39h3m0 0h-3m118 0h2m34 0h2" />)}
  </>,
  tide: () => <>
    {repeat(10,i => <path transform={'translate('+(-2*i)+' '+i*5+')'} d="M29 100C124 100 119 7 210 34C133 21 141 125 279 106" opacity={1-.048*i}/>)}
    <path d="M124 29Q159 7 218 26M204 40q31 1 42 26m-12-16 16 7m-29 11 13 7"/>
    <circle cx="84" cy="42" r="22"/>
  </>,
  relay: () => <>
    <path d="M21 104H197L264 86 280 89 252 133H55ZM60 107V73H104V105M70 73V59H95V73M82 59V33M70 43H93M60 82H104M217 111h38"/>
    {repeat(3,i=><g transform={'translate('+i*36+' 0)'}><path d="M114 102V51H147V102M114 68h33m-33 17h33"/>{repeat(5,j=><path opacity=".45" d={'M'+(119+j*5)+' 52v48'}/>)}</g>)}
    {repeat(2,i=><path transform={'translate(0 '+(i*10)+')'} d="M25 139q16 9 32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0"/>)}
  </>,
  desk: () => <>
    <path d="M43 126H251L276 146H21ZM51 146v14m197-14v14M80 126V38M75 40h10M39 93l41-55 43 55ZM44 95h74M56 115l10-15m29-1 11 15M120 121l9-64h102l-8 64ZM120 121h104l-9 5h-105Z"/>
    <circle cx="176" cy="89" r="5"/><path d="M62 126v-11h28v11M143 69h74m-75 6h48"/>
  </>,
  hours: () => <>
    <circle cx="150" cy="91" r="74"/><circle cx="150" cy="91" r="69"/><circle cx="150" cy="91" r="4"/>
    {repeat(60,i=><path transform={'rotate('+i*6+' 150 91)'} d={i%5 ? 'M150 27v3' : 'M150 27v12'} strokeWidth={i%5 ? 1 : 2.5}/>)}
    <path d="M147 89l-29-26 32 22m3 4 44-28-41 32M224 83h9v16h-9M110 29l9-25h62l9 25M110 153l9 24h62l9-24"/>
  </>,
  muse: () => <>
    <path d="M20 17V150H280V17M20 17L63 44V122L20 150M280 17L237 44V122L280 150M63 44H237M63 122H91M210 122H237M110 17L118 32H182L190 17Z"/>
    <circle cx="150" cy="96" r="50" fill="currentColor"/>
    <ellipse cx="155" cy="154" rx="75" ry="5" fill="currentColor" opacity=".2"/>
    <path d="M75 155L56 165M226 155L245 165" />
  </>,
  blue: () => <>
    <g transform="rotate(-13 150 94)">
      <ellipse cx="150" cy="58" rx="67" ry="26"/><ellipse cx="150" cy="58" rx="62" ry="22"/>
      <path d="M83 58v57c0 34 134 34 134 0V58M83 107c0 34 134 34 134 0M83 69c0 34 134 34 134 0"/>
      {repeat(7,i=><path transform={'translate('+(i*20)+' '+(14*Math.sin(i*.52))+')'} d="M87 76h6v31h-6zM90 76V72m0 36v4"/>)}
    </g>
    <path d="M16 32L125 53 125 56 14 38ZM273 26L164 61 163 59 270 21ZM91 142l-6 18m126-33 16 20"/>
  </>,
  ridge: () => <>
    <Hills/><path d="M55 91L108 36 126 50 147 20 223 75M85 62L105 55 100 67 118 54 103 90M124 50L143 43 139 52 155 40 164 56 168 44 186 69M144 61L134 74M155 53L172 71"/>
  </>,
  sail: () => <>
    <path d="M151 15V122H43L151 15ZM160 29L242 122H160Q182 85 160 29ZM149 31Q119 88 73 117M36 131H266L226 153H70ZM53 139H246M15 155Q41 149 67 155T119 155T171 155T223 155T275 155M149 18L111 28 151 34"/>
    <circle cx="215" cy="41" r="20"/><path d="M47 95H20M70 69H32M80 61H64"/>
  </>,
  paws: () => <>
    <path d="M95 53Q148 12 205 53C250 14 269 111 240 114Q213 104 206 65C237 116 216 149 150 149S59 115 95 65Q80 114 57 114C31 109 50 11 95 53Z"/>
    <path d="M138 108Q150 103 162 108Q150 126 138 108Z" fill="currentColor"/>
    <path d="M150 115Q140 133 126 117M150 115Q160 133 174 117M140 127Q150 150 160 127"/>
    {[120,180].map(x=><circle key={x} cx={x} cy="88" r="5" fill="currentColor"/>)}
    <circle cx="217" cy="27" r="8"/><circle cx="247" cy="15" r="5"/><circle cx="64" cy="24" r="14"/>
  </>,
  vow: () => <>
    <circle cx="118" cy="89" r="56"/><circle cx="118" cy="89" r="50"/>
    <circle cx="182" cy="89" r="56"/><circle cx="182" cy="89" r="50"/>
    <path d="M51 24Q34 179 195 156M55 101Q18 97 27 64Q49 78 55 101M77 129Q42 131 39 108Q62 105 77 129M93 141Q60 141 67 163Q96 154 93 141M215 164Q273 140 245 31M254 84Q248 60 270 38Q281 66 254 84M242 136Q251 108 276 106Q276 126 242 136"/>
  </>,
  still: () => <>
    <path d="M46 58H103L120 34H171L187 58H252V144H46ZM46 71H106M186 71H252M46 129H109M182 129H252M61 57V47H84V57M133 43H158V52H133Z"/>
    <circle cx="146" cy="100" r="46"/><circle cx="146" cy="100" r="40"/><circle cx="146" cy="100" r="29"/>
    {repeat(6,i=><path transform={'rotate('+i*60+' 146 100)'} d="M138 86H171"/>)}
    <path d="M209 83h24v12h-24zM20 42V14H62M238 14H280V42M20 137v28h42M238 165H280V137"/>
  </>,
  note: () => <>
    <path d="M24 44H276V144H24ZM24 34H276V44M24 121H276"/>
    {repeat(13,i=><path d={'M'+(42+i*18)+' 44v77'}/>)}
    {[1,2,4,5,6,8,9,11,12,13].map(n=><rect key={n} x={20+n*18} y="44" width="8" height="48" fill="currentColor"/>)}
    <path d="M134 164h32m-20-5h8v-8h-8z"/>
  </>,
} satisfies Record<Slug, () => ReactElement>

export function Sketch({ slug }: { slug: Slug }) {
  return (
    <svg className="ed-sketch" viewBox="0 0 300 180" fill="none" stroke="currentColor" strokeWidth="1.45"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {drawings[slug]()}
    </svg>
  )
}
