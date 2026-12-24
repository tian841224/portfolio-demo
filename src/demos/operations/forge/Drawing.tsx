import { useId } from 'react'
import { type Part, line } from './plan'

export function Mark() {
  return <svg viewBox="0 0 42 40" width="38" height="36" fill="currentColor" aria-hidden="true">
    <path d="M3 2h38l-5 8H3zm0 12h30l-5 8H3zm0 12h20L3 38z"/>
  </svg>
}

export function Machine({index}:{index:number}) {
  return <svg viewBox="0 0 48 44" width="39" height="36" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 36h38v4H4zm13-25V5h9v6M9 40v2m28-2v2m-4-31V4m-1 0V2h2v2z"/>
    {line(index)===0?<><path d="M5 36V11h35v25M11 11v25m17 0V11m-14 5h11v11H14zm4 0v4l2 1v3m-6 1h11M3 16h2m31 11v4"/>
      <path fill="currentColor" d="M3 13h2v11H3zm27 1h13v12H30z"/><path stroke="#202321" d="M32 16h9v4h-9zm0 7h4m2 0h3"/></>:
      line(index)===1?<><path d="M2 36V15l6-4h32l5 8v17m-41-8h41M9 11l-3 7v10m22-17 2 7v10m-18-13h12l2 9H9zm-5 8h14m-11 6v6m19-6v6m4-4h8"/>
        <path fill="currentColor" d="M32 16h10v9H32z"/><path stroke="#202321" d="M34 18h6v3h-6zm0 5h6"/></>:
        <><path d="M5 36V13l5-3h27l4 3v23M8 31h23m-19-4h15l3-3v-9H9v9zM18 15l5 4-3 3-5-4zm-5 9h11m-6-2v3M32 10v26"/>
          <path fill="currentColor" d="M34 14h11v12H34z"/><path stroke="#202321" d="M36 16h7v5h-7zm0 7h3m1 0h3"/></>}
  </svg>
}

const parts = {
  plate: ['P-14', '140', '10'],
  block: ['B-32', '140', '32'],
  shaft: ['T-28', '168', '28'],
  ring: ['T-56', '116', '56'],
  carrier: ['A-40', '116', '40'],
  hub: ['H-38', '116', '38'],
}

const radii = [0,1,2,3,4,5].map(i=>i * Math.PI / 3)

function Plate({block}:{block:boolean}) {
  return <>
    <g transform="translate(158 103)">
      <g transform="matrix(.88 .414 -.88 .414 0 0)">
        <rect x="-70" y="-33" width="140" height="66" rx="2"/>
        {[-56,56].map(x=>[-21,21].map(y=><g key={x+'-'+y}>
          <circle cx={x} cy={y} r="8" fill="#cccfc7"/>
          <circle cx={x} cy={y} r="5" fill="#555b55"/>
        </g>))}
        {!block && <>
          <path fill="#c1c6bc" d="M-32-18h64q8 0 8 8v20q0 8-8 8h-64q-8 0-8-8v-20q0-8 8-8Z"/>
          <rect x="-40" y="-11" width="80" height="22" rx="7"/>
          <circle r="9" fill="#586258"/>
          <path className="fg-axis" d="M-78 0H78M0-42v84"/>
        </>}
      </g>
      <path fill="#d3d5cd" d="M-90.64-15.32l123.2 57.96v12l-123.2-57.96Z"/>
      <path fill="#b6bab3" d="M32.56 42.64l58.08-27.32v12L32.56 54.64Z"/>
    </g>
    {block && <>
      <path fill="#d7dbd3" d="M111 65C111 45 126 31 146 40S181 73 181 95v17l31-15V80c0-22-15-46-35-55s-35 5-35 25z"/>
      <path fill="#ccd0c7" d="M111 66C111 41 126 30 146 39S181 71 181 96l31-15c0-25-15-48-35-57-11-5-19-4-26 0l-29 14Q111 45 111 66Z"/>
      <path fill="#aeb5ad" d="M181 95l31-15v17l8 10-31 15-8-10z"/>
      <g transform="matrix(.88 .414 0 1 146 73)">
        <path d="M-49 36l9-10V0a40 40 0 0 1 80 0v26l9 10z"/>
        <circle r="32" fill="#dadfd6"/>
        <circle r="29" fill="#e9ede5"/>
        <circle r="19" fill="#a3aaa3"/>
        <circle r="16" fill="#474f49"/>
        <path stroke="#eff1eb" strokeWidth="1.1" d="M-7-13a13 13 0 0 1 20 13" fill="none"/>
        <path className="fg-axis" d="M0-49v94M-52 0h104"/>
        {[-1,1].map(s=><circle key={s} cx={s*26} cy={20} r="2"/>)}
      </g>
    </>}
  </>
}

function Wheel({shape}:{shape:Part}) {
  const y = shape==='hub'?94:83
  return <g transform={'translate(155 '+y+')'}>
    <path d="M-74 0a74 37 0 0 0 148 0v20a74 37 0 0 1-148 0z" fill="#c0c6be"/>
    {[4,16].map(h=><path key={h} d={'M-74 '+h+'a74 37 0 0 0 148 0'} fill="none"/>)}
    <g transform="scale(1 .5)">
      <circle r="74"/>
      <circle r="68"/>
      <circle r="54" className="fg-axis"/>
      {radii.map(a=><g key={a} transform={'translate('+54*Math.cos(a)+' '+54*Math.sin(a)+')'}>
        <circle r={shape==='carrier'?11:8} fill="#c4c8c1"/>
        <circle r={shape==='carrier'?9:5} fill="#465049"/>
      </g>)}
    </g>
    {shape!=='ring' && <path d="M-37 0a37 18.5 0 0 0 74 0v-28h-74z" fill="#bdc4bb"/>}
    <g transform={'translate(0 '+(shape==='ring'?0:-28)+') scale(1 .5)'}>
      <circle r="37"/>
      <circle r="33"/>
      <circle r={shape==='ring'?28:21} fill="#68736a"/>
      <path className="fg-axis" d="M-47 0h94M0-47v94"/>
    </g>
  </g>
}

function Shaft() {
  return <g transform="translate(155 84) rotate(-20)">
    {[[65,23,35],[-15,14,80],[-30,32,15],[-74,21,44],[-95,15,21]].map(([x,r,w])=>
      <g key={x}>
        <ellipse cx={x+w} cy={0} rx={r*.45} ry={r}/>
        <path fill="#c3c9c1" d={'M'+x+' '+-r+'h'+w+'a'+(r*.45)+' '+r+' 0 0 1 0 '+(r*2)+'h-'+w+'Z'}/>
        <ellipse cx={x} cy={0} rx={r*.45} ry={r}/>
        <path fill="none" d={'M'+(x+r*.3)+' '+(r*.68)+'h'+w}/>
      </g>)}
    <ellipse cx="-95" rx="3.5" ry="8" fill="#505950"/>
    <path className="fg-axis" d="M-116 0H120"/>
  </g>
}

// Original linework. The construction lines and dimensions are decorative.
export function Drawing({shape}:{shape:Part}) {
  const id = useId()
  const [code, length, bore] = parts[shape]
  const top = shape==='plate'?95:shape==='block'?68:shape==='shaft'?85:65
  return <svg viewBox="0 0 320 183" className="fg-drawing" aria-hidden="true">
    <defs><pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse"><circle r=".7" cx="4" cy="4" fill="#d7dbd1"/></pattern></defs>
    <rect width="320" height="183" fill={'url(#'+id+')'}/>
    <g fill="none" stroke="#98a29a" strokeWidth=".8">
      <path d="M5 10V5h6m298 0h6v5M5 173v5h6m298 0h6v-5"/>
      <path d="M54 74v86m204-73v73M54 153h53m98 0h53M57 150l-6 6m210-6-6 6"/>
    </g>
    <g fill="#f4f6ef" stroke="#29342f" strokeWidth="1.25" strokeLinejoin="round">
      {shape==='plate'||shape==='block'?<Plate block={shape==='block'}/>:shape==='shaft'?<Shaft/>:<Wheel shape={shape}/>}
    </g>
    <g stroke="#56685e" strokeWidth=".9" fill="none"><path d={'M156 '+top+'L252 20h31'}/><circle cx="156" cy={top} r="2.3" fill="#526857"/></g>
    <g fill="#3c5042" fontFamily="monospace" fontSize="11">
      <text x="15" y="21">{code}</text><text x="260" y="16">Ø{bore}</text>
      <text x="151" y="174" textAnchor="middle">{length} mm</text>
    </g>
  </svg>
}
