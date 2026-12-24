import type { ReactNode } from 'react'
import type { Book } from './catalog'

const repeat = (n:number, draw:(i:number)=>ReactNode) => Array.from({length:n},(_,i)=>draw(i))

function Tide({color,offset}:{color:string,offset:number}) {
  return <g fill="none" stroke={color} strokeWidth="1.3">
    {repeat(36,i=><path key={i} transform={'translate('+(-42+(i*89)%44)+' '+(offset+i*4.3)+')'}
      d="M-20 0q20-4 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"/>)}
  </g>
}

function Leaf({x,y,angle,s=1}:{x:number,y:number,angle:number,s?:number}) {
  return <g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+s+')'}>
    <path d="M0 0Q-38-32 0-90Q38-32 0 0M0 9V-87"/>
    {repeat(10,i=><path key={i} d={'M0 '+(-9-i*6)+'l'+(i<2?12:i<7?15:10)+' -15M0 '+(-9-i*6)+'l-'+(i<2?12:i<7?15:10)+' -15'}/>)}
  </g>
}

function Island(){
  return <>
    <rect width="240" height="340" fill="#6aa2b4"/>
    <circle fill="#fa602c" cx="64" cy="122" r="42"/>
    <path fill="#164663" d="M0 125l13 2 8 5 29 4 22 10 10 1 18 10 27 4 10 9 35 1 68-28v197H0z"/>
    <path fill="#073449" d="M0 147l47 9 30 7 62 11 23-4 9-5 18-6 36-14 15-5v200H0z"/>
    <rect y="180" width="240" height="160" fill="#14577a"/>
    <Tide color="#478faf" offset={181}/>
    {repeat(19,i=><path key={i} d={'M'+(25+i*13%25)+' '+(181+i*3.3)+'h'+(20+(i*39)%47)} stroke="#ecb784" fill="none" strokeWidth="1.6"/>)}
    <path fill="#fff7e8" d="M138 261h26q-6 7-20 5zm12-33v30h-10zm2 12 8 18h-8z"/>
    <path d="M122 73q6-6 10 0t14-6m-34 23q4-4 8 0 5-7 9-6" stroke="#fffce8" strokeWidth="1.7" fill="none"/>
    <g fill="#fffcf2" className="st-serif">
      {repeat(6,i=><text textAnchor="middle" key={i} x="191" y={49+i*30} fontSize="26">{'風住的那座島'[i]}</text>)}
      <text x="181" y="300" fontSize="13" letterSpacing="3">沈澄</text>
      <text x="24" y="305" fontSize="9" letterSpacing="1">WHERE THE</text>
      <text x="24" y="319" fontSize="9" letterSpacing="1">WIND RESTS</text>
    </g>
  </>
}

function Stroll(){
  return <>
    <rect width="240" height="340" fill="#ffe5ad"/>
    <g fill="#c73919" fontWeight="950">
      <text x="16" y="30" fontSize="10" letterSpacing="1">STREET NOTES　 /　 12 WALKS</text>
      <text x="17" y="82" fontSize="40">街角散步誌</text>
      <text x="18" y="105" fontSize="12" letterSpacing="4">林大川</text>
    </g>
    <g fill="none" stroke="#413e35" strokeWidth="1.15">
      <path d="M-5 126Q95 218 253 99M-5 133Q92 222 253 109M201 97v143m-14-129h36m-31 7h24"/>
    </g>
    <path d="M21 340V211h19v-76l104 18 37 27v28h46v132z" fill="#e85227"/>
    <path d="M144 153l37 27v30l-37 10zm0 66 83-11v132h-83z" fill="#b63b1c"/>
    <path d="M37 131l110 20v10L37 142zm-4 67 118 7v12l-118-8zm-14 69 132-7v16l-132 3z" fill="#ec8149"/>
    {repeat(4,i=><g key={i} transform={'translate('+(48+i*23)+' 0)'}>
      <path d={'M0 '+(151+i*4)+'l16 3v'+(37-i*3)+'l-16-2zM0 219h16v31H0z'} fill="#603e31"/>
      <path d={'M2 '+(151+i*4)+'v'+(36-i*3)+'m5-34v34M2 220v29m6-30v30'} stroke="#faab61" strokeWidth="2"/>
    </g>)}
    <g fill="#493d31">
      <path d="M44 340v-55h33v55zm45 0v-56h39v56zm72 0v-61h51v61z"/>
      {repeat(3,i=><rect key={i} x={161+19*i} y={222-i*2} width="12" height="33"/>)}
    </g>
    <path fill="#fcdfa8" d="M144 192h24v66h-24z"/>
    <g fill="#c73919" fontSize="16" fontWeight="900"><text x="148" y="212">南</text><text x="148" y="231">街</text><text x="148" y="250">行</text></g>
    {repeat(14,i=><circle key={i} cx={9+Math.cos(i*4.6)*16} cy={243+Math.sin(i*2.1)*50} r={13+i%13} fill="#364b38"/>)}
  </>
}

function Cat(){
  return <>
    <rect width="240" height="340" fill="#ef9bb2"/>
    <circle fill="#ee5a20" cx="156" cy="214" r="126"/>
    <path d="M51 340q-13-60 21-99Q34 223 37 185L27 87l67 49q38-10 63 1l49-46-3 89q3 37-26 59 63 29 69 101z" fill="#1b212b"/>
    <g fill="#ffdd53">
      <ellipse cx="90" cy="178" rx="18" ry="23" transform="rotate(-22 90 178)"/>
      <ellipse cx="154" cy="178" rx="18" ry="23" transform="rotate(-22 154 178)"/>
    </g>
    <g fill="#131720"><ellipse cx="82" cy="170" rx="6" ry="12"/><ellipse cx="146" cy="170" rx="6" ry="12"/></g>
    <path d="M114 204h16l-8 7z" fill="#f9a2bf"/>
    <g stroke="#f8e9d6" strokeWidth="2" fill="none">
      <path d="M73 221l-59-25m60 33-71 3m178-10 54-15m-54 23 54 8"/>
      <path d="M122 211v6q-5 8-11 1m11-1q4 7 10 1"/>
    </g>
    <path fill="#ffefae" d="M123 84q0 22 18 25-18 4-18 24-5-21-19-24 19-5 19-25"/>
    {repeat(4,i=><text key={i} fontSize="44" fill="#20242a" fontWeight="950" transform={'translate('+(25+i*49)+' '+[57,77,60,65][i]+') rotate('+[-9,7,14,-5][i]+')'}>{'夜裡的貓'[i]}</text>)}
    <text fill="#fff1e4" x="103" y="302" fontSize="14" letterSpacing="5">許丸子</text>
  </>
}

function Leaves(){
  return <>
    <rect width="240" height="340" fill="#104634"/>
    <g fill="none" stroke="#e6d998" strokeWidth="1.3">
      <path d="M44 335Q156 238 143 129M86 293Q181 291 222 216M123 246Q85 213 53 213"/>
      <Leaf x={143} y={164} angle={-5} s={.82}/>
      <Leaf x={143} y={188} angle={40}/>
      <Leaf x={135} y={209} angle={-50} s={1.18}/>
      <Leaf x={122} y={242} angle={67} s={1.12}/>
      <Leaf x={109} y={226} angle={-78} s={.92}/>
      <Leaf x={96} y={281} angle={-63} s={.82}/>
      <Leaf x={188} y={250} angle={40} s={.65}/>
      <Leaf x={152} y={274} angle={92} s={.8}/>
      <Leaf x={106} y={291} angle={109} s={1.14}/>
    </g>
    <g fill="#f5ebbf" className="st-serif">
      <text x="24" y="58" fontSize="37" letterSpacing="10">葉形圖譜</text>
      <text x="27" y="82" fontSize="10" letterSpacing="1.8">THE BOOK OF LEAVES</text>
      <text x="27" y="108" fontSize="13" letterSpacing="4">江青禾</text>
    </g>
  </>
}

function Room(){
  return <>
    <rect width="240" height="340" fill="#edeae1"/>
    <path d="M42 340V175a98 98 0 0 1 196 0v165z" fill="#20489e"/>
    <path d="M42 340V175a98 98 0 0 1 98-98v263z" fill="#0a2868"/>
    <path d="M140 340V200a49 49 0 0 1 98 0v140z" fill="#e8ca9a"/>
    <path d="M140 340V200a49 49 0 0 1 49-49v189z" fill="#fdf5db"/>
    <path d="M42 340V238h35v17h33v17h33v17h33v17h33v17h33v17" fill="#e7673d"/>
    <path d="M42 340V238l100 102" fill="#b24236"/>
    <text fill="#0a2868" x="22" y="48" fontSize="31" letterSpacing="3" fontWeight="800">光的房間</text>
    <text fill="#0a2868" x="186" y="46" fontSize="13" letterSpacing="3">曹南</text>
    <text fill="#0a2868" transform="translate(25 312) rotate(-90)" fontSize="11" letterSpacing="1.6" fontWeight="800">A ROOM OF LIGHT</text>
  </>
}

function Bear(){
  return <>
    <rect width="240" height="340" fill="#a6d7e2"/>
    <circle cx="45" cy="123" r="36" fill="#fde296"/>
    <path fill="#608a56" d="M-15 120q42 80 102 23t102-20 59-20v270H0z"/>
    <path fill="#235d49" d="M0 173q13-37 97 24t160-7v150H0z"/>
    {repeat(19,i=><path key={i} fill="#85b05d" transform={'translate('+(i*89%233)+' '+(213+(i*31%100))+')'} d="M0 0l10-27L20 0z"/>)}
    <g fill="#743b27" transform="translate(122 185)">
      <circle cx="-35" cy="-25" r="15"/><circle cx="35" cy="-25" r="15"/>
      <ellipse rx="47" ry="43"/><ellipse cy="96" rx="53" ry="78"/>
      <ellipse fill="#efc18d" cy="13" rx="22" ry="16"/>
      <g fill="#301f1b"><ellipse cy="7" rx="7" ry="4"/><circle cx="-16" cy="-4" r="3"/><circle cx="16" cy="-4" r="3"/></g>
      <g transform="rotate(-12 0 57)">
        <path fill="#fff5dd" d="M-39 49h78v50h-78z"/>
        <path stroke="#bd3b22" strokeWidth="2" fill="none" d="M-39 49 0 82l39-33"/>
        <circle fill="#bf3320" cy="82" r="7"/>
      </g>
      <circle cx="-42" cy="84" r="18"/><circle cx="42" cy="73" r="18"/>
    </g>
    <text fontWeight="900" x="23" y="63" fontSize="35" letterSpacing="4" fill="#3f3920">山裡的郵差</text>
    <text x="96" y="91" fontSize="12" letterSpacing="4" fill="#3f3920">何小青</text>
  </>
}

function Type(){
  return <>
    <rect width="240" height="340" fill="#ef5430"/>
    {repeat(4,i=><g key={i} transform={'translate('+(20+i%2*99)+' '+(72+Math.floor(i/2)*99)+')'}>
      <rect width="97" height="97" fill="#281e16"/>
      <text x="4" y="80" fill="#ef5430" className="st-serif" fontSize="89" fontWeight="900">{'鉛字未眠'[i]}</text>
    </g>)}
    <g fill="#281e16" fontWeight="850"><text x="21" y="47" fontSize="15">TYPE IN THE DARK</text>
      <text x="22" y="304" fontSize="13" letterSpacing="4">陳茂一</text></g>
  </>
}

function Fish(){
  return <>
    <rect width="240" height="340" fill="#e9e4cf"/>
    {repeat(8,i=><g key={i} fill={i===4?'#df4832':'#126b77'} transform={'translate('+(i%2?25:78)+' '+(120+i*28)+') rotate(-7)'}>
      <path d="M0 0Q38-24 78-2L100-10V10L78 2Q38 24 0 0"/>
      <circle cx="12" r="2" fill="#efeacb"/>
      <path d="M24-8q7 8 0 16m10-14q7 6 0 12M45-6q7 6 0 12M56-5q7 5 0 10" fill="none" stroke="#edeacb" strokeWidth="1.3"/>
    </g>)}
    <g fill="#1c4b51" className="st-serif"><text x="22" y="68" fontSize="42" letterSpacing="6">潮間帶</text><text x="178" y="68" fontSize="12">施海生</text></g>
  </>
}

function Coffee(){
  return <>
    <rect width="240" height="340" fill="#f7c551"/>
    <g fill="#472b1d"><text x="30" y="63" fontSize="39" fontWeight="800" letterSpacing="6">一杯剛好</text><text x="97" y="87" fontSize="12" letterSpacing="4">黃子陶</text></g>
    <ellipse cx="108" cy="252" rx="112" ry="41" fill="#d27539"/>
    <path d="M160 168Q235 144 213 207Q204 231 149 230" stroke="#fff2d6" strokeWidth="16" fill="none"/>
    <path d="M32 164h148q-5 107-74 107T32 164" fill="#fff2d6"/>
    <ellipse cx="106" cy="164" rx="74" ry="36" fill="#fffdf2"/>
    <ellipse cx="106" cy="164" rx="64" ry="29" fill="#472b1d"/>
    <g stroke="#d99443" fill="none" strokeWidth="2.5"><path d="M62 164q59-36 95 0-59 44-89 0Q92 140 146 165q-34 21-63 0 32-13 44 0"/></g>
  </>
}

function Vases(){
  return <>
    <rect width="240" height="340" fill="#cec2ae"/>
    <rect x="119" width="121" height="340" fill="#e7ded2"/>
    <g className="st-serif" fill="#392d26" textAnchor="middle"><text x="121" y="72" fontSize="29" letterSpacing="11">器之間</text><text x="117" y="100" fontSize="11" letterSpacing="3">賴弦</text></g>
    <path fill="#463c36" d="M151 127h24q-11 29 9 56 47 68 4 86h-48q-43-19-1-84 21-25 12-58"/>
    <path fill="#f8f6e7" d="M51 171h41q-5 13 7 34 36 46-12 65H53q-46-34-8-65 14-13 6-34z"/>
    <path fill="#ac4825" d="M82 224h71q-18 32-2 51H88q10-18-6-51"/>
    <ellipse cx="118" cy="224" rx="36" ry="7" fill="#753722"/>
  </>
}

function Train(){
  return <>
    <rect width="240" height="340" fill="#121e36"/>
    <circle cx="187" cy="63" r="23" fill="#fed591"/>
    {repeat(36,i=><circle key={i} cx={i*77%238} cy={i*51%155} r={i%3*.4+.4} fill="#ecebd1"/>)}
    <path d="M-4 184h21v-47h12V93h16v39h47v32h25v-66h15v40h26v21h22v-44h13v24h49v209H-4" fill="#213456"/>
    <g transform="translate(-19 227) rotate(-8)">
      <rect width="310" height="72" fill="#b5322e"/>
      {repeat(7,i=><rect key={i} width="28" height="21" rx="4" x={4+i*42} y="12" fill={i===2?'#ee9643':'#fee7a3'}/>)}
      <path stroke="#182133" d="M0 78h310m-310 9h310" strokeWidth="6"/>
      <path stroke="#f2be78" d="M0 45h310" strokeWidth="3"/>
    </g>
    <g className="st-serif" fill="#eef0f0">
      <text fontSize="32" x="24" y="64" letterSpacing="6">末班車</text>
      <text fontSize="32" x="24" y="104" letterSpacing="6">以後</text>
      <text fontSize="13" x="25" y="152" letterSpacing="5">齊月</text>
    </g>
  </>
}

function Orbit(){
  return <>
    <rect width="240" height="340" fill="#242a83"/>
    <g fill="none" stroke="#dfefff" strokeWidth="1">
      {repeat(10,i=><ellipse key={i} cx="120" cy="215" rx={42+i*15} ry={19+i*6} transform="rotate(-32 120 215)"/>)}
    </g>
    <circle fill="#ec692f" cx="120" cy="214" r="42"/>
    <circle fill="#ffdf4e" cx="167" cy="151" r="10"/>
    <circle fill="#dbeffa" cx="42" cy="266" r="20"/>
    <g fill="#eef3f5" fontWeight="800"><text x="21" y="54" fontSize="29">一平方公尺</text><text x="21" y="91" fontSize="29">的宇宙</text><text x="179" y="89" fontSize="13">方北</text></g>
  </>
}

function Tools(){
  return <>
    <rect width="240" height="340" fill="#e6eddf"/>
    <g fill="#224c3d" fontWeight="900"><text x="19" y="50" fontSize="29" letterSpacing="5">日常物件</text><text x="19" y="90" fontSize="29" letterSpacing="5">採集</text><text x="175" y="87" fontSize="13">郭樂山</text></g>
    <g transform="translate(83 193) rotate(35)" stroke="#085b50">
      <path strokeWidth="12" d="M-20-91L12 38M16-91-12 38"/>
      <circle fill="#f7c047" r="7"/>
      <g fill="none" strokeWidth="9"><ellipse cx="22" cy="47" rx="19" ry="24"/><ellipse cx="-22" cy="47" rx="19" ry="24"/></g>
    </g>
    <g transform="translate(182 188) rotate(25)">
      <path fill="#dd682e" d="M-9-74h18v150H-9z"/><path fill="#e8b776" d="M-9 76h18L0 104z"/><path fill="#125749" d="M-3 95h6l-3 9z"/>
    </g>
    <path d="M138 269h48a21 21 0 0 1 0 42h-48z" fill="#ebbc45"/>
  </>
}

function Beacon(){
  return <>
    <rect width="240" height="340" fill="#82cbd2"/>
    <path d="M0 118l142 36L0 190" fill="#ffe898"/>
    <path d="M103 157v-28h40v28l25 137H80z" fill="#fff7e5"/>
    <path d="M92 131l30-25 33 25zm-1 27h65v9H91zm9 23h47l5 30H94zm-11 57h69l5 30H84z" fill="#e03a2e"/>
    <path fill="#152e47" d="M0 287q60-20 104 0t136 0v53H0z"/>
    <Tide color="#347494" offset={300}/>
    <text x="29" y="58" fontSize="40" fontWeight="900" fill="#1b394d" letterSpacing="5">小小燈塔</text>
    <text x="97" y="87" fontSize="12" fill="#1b394d" letterSpacing="5">周一一</text>
  </>
}

function Rain(){
  return <>
    <rect width="240" height="340" fill="#9ba4b1"/>
    <path d="M-4 0h248v291H-4" fill="#354556"/>
    <path d="M0 251Q22 48 225 167v125H0" fill="#8397a1"/>
    <circle cx="126" cy="206" r="57" fill="#d3a999"/>
    <Tide color="#afb8be" offset={257}/>
    <g stroke="#f8eada" strokeWidth=".8" opacity=".5">
      {repeat(110,i=><path key={i} d={'M'+(81*i%242)+' '+(i*89%331)+'l-5 22'}/>)}
    </g>
    <text x="25" y="61" fill="#ebeae4" className="st-serif" fontSize="33" letterSpacing="5">在橋下聽雨</text>
    <text x="160" y="97" fill="#ebeae4" className="st-serif" fontSize="13" letterSpacing="3">嚴星河</text>
  </>
}

function Kitchen(){
  return <>
    <rect width="240" height="340" fill="#ffefbb"/>
    {repeat(6,i=><g key={i} transform={'translate('+(84*(i%3)+35)+' '+(130+Math.floor(i/3)*96)+') rotate('+(i*30-75)+')'}>
      <path d="M0-22C63-51 46 42 0 45-41 43-53-45 0-22" fill={['#ec621c','#d43a26','#517247'][i%3]}/>
      <path d="M0-19q9-22 30-25-3 19-30 25" fill="#163c2e"/>
      <path d="M-25-7q-3 6 1 18" stroke="#ffdeb2" fill="none" strokeWidth="3"/>
    </g>)}
    <g fill="#552e22" fontWeight="800"><text x="22" y="64" fontSize="29" letterSpacing="3">小廚房的四季</text><text x="94" y="305" fontSize="13" letterSpacing="4">曾米米</text></g>
  </>
}

function Theatre(){
  return <>
    <rect width="240" height="340" fill="#c62f1d"/>
    {repeat(12,i=><path key={i} d={'M'+(i*20)+' 0V340'} stroke="#a41c15" strokeWidth="6"/>)}
    <path fill="#feda78" d="M-2 139h244v104H-2z"/>
    {repeat(17,i=><g key={i}><circle cx={i*15} cy="146" r="3"/><circle cx={i*15} cy="236" r="3"/></g>)}
    <text fill="#180d0c" x="20" y="205" fontSize="32" letterSpacing="1" fontWeight="950">河畔戲院史</text>
    <text x="95" y="279" fill="#f6daa6" fontSize="14" letterSpacing="3">許有光</text>
    <text fill="#feda78" x="20" y="109" className="st-serif" fontSize="45" letterSpacing="1">CINEMA</text>
  </>
}

function Blossoms(){
  return <>
    <rect width="240" height="340" fill="#f6c5b6"/>
    {repeat(3,i=><g key={i} transform={'translate('+[35,125,206][i]+' '+[220,156,251][i]+')'}>
      <path stroke="#216043" fill="none" strokeWidth="5" d="M0 0q4 75-22 195"/>
      {repeat(10,j=><ellipse key={j} transform={'rotate('+(36*j)+')'} cy="-24" rx="14" ry="35" fill={['#f6ede3','#f54b2a','#ce3663'][i]}/>)}
      <circle r="17" fill="#f8c94b"/>
    </g>)}
    <g fill="#773232" className="st-serif"><text x="24" y="62" fontSize="33" letterSpacing="5">給陽台的花</text><text x="180" y="94" fontSize="12" letterSpacing="4">林霏</text></g>
  </>
}

const prints=[Island,Stroll,Cat,Leaves,Room,Bear,Type,Fish,Coffee,Vases,Train,Orbit,Tools,Beacon,Rain,Kitchen,Theatre,Blossoms]

export function Cover({book}:{book:Book}) {
  const Art=prints[book.id]
  return <span className="st-cover" aria-hidden="true">
    <svg viewBox="0 0 240 340" fill="currentColor" focusable="false"><Art/></svg>
  </span>
}
