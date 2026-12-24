import { memo, useId } from 'react'
import type { Pose } from './floorplan'
import { bearing } from './bearing'
import type { Layout } from './homes'

// 文字錨點落在家具上，走道留給定位與視角。
const labels = [[80,90],[109,178],[301,84],[309,222],[227,217]]

function Bed({ x, y, single = false }: { x: number; y: number; single?: boolean }) {
  const h = single ? 42 : 66
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="83" height={h} fill="#fcfaf5" />
      <rect x="5" y="5" width="16" height={h / 2 - 7} rx="3" />
      <rect x="5" y={h / 2 + 2} width="16" height={h / 2 - 7} rx="3" />
      <path d={`M25 0v${h}M29 0v${h}`} />
    </g>
  )
}

const Drawing = memo(function Drawing({layout}: {layout:Layout}) {
  const east = layout === 'east'
  return (
      <svg viewBox="0 0 400 262" aria-hidden="true">
        <g transform={east ? '' : 'translate(400 0) scale(-1 1)'}>
          <path d="M18 35H45V147H18Z" fill="#e8e6da" stroke="#918c77" />
          <path d="M22 35V147M26 35V147" fill="none" stroke="#a39c89" />
          <path fill="#f5f0e5" d="M45 28H354V240H45z" />
          <path fill="#e7e6de" d="M198 157h58v81h-58z" />
          <g fill="#fffbf3" stroke="#9a927f" strokeWidth="1">
            <path d="M50 43h22v86H50z M72 48H55v27H72 M72 102H55V75 M72 102H55v22H72" />
            <path d="M77 55h70v78H77z" fill="#e7dfcf" stroke="none" />
            <rect x="91" y="66" width="30" height="50" rx="6" />
            <path d="M189 54h11v74h-11z M191 62v59" />
            <circle cx="170" cy="48" r="10" fill="#a5ad86" />
            <circle cx="165" cy="41" r="6" fill="#bcc2a2" />
            <rect x="94" y="157" width="50" height="26" />
            {[97, 123].flatMap(x => [145, 183].map(y => <rect key={x + '-' + y} x={x} y={y} width="17" height="12" rx="3" />))}
            <path d="M45 156h21v61h64v22H45z M46 178h20" />
            <rect x="73" y="221" width="19" height="13" rx="2"/>
            <circle cx="105" cy="227" r="5" /><circle cx="119" cy="227" r="5" />
            <path d="M201 166h16v19h-16zM202 210h52v27h-52zM202 210l52 27m-52 0 52-27" />
            <ellipse cx="242" cy="189" rx="8" ry="11" />
            <Bed x={east ? 267 : 262} y={52} />
            <path d="M216 30v82h22V30zM216 67h22" />
            {east ? (
              <>
                <rect x="272" y="216" width="78" height="20" />
                <rect x="308" y="198" width="18" height="18" rx="7" />
                <path d="M338 164h11v45h-11z" />
              </>
            ) : (
              <>
                <Bed x={266} y={192} single />
                <path d="M304 159h46v15h-46z" />
                <rect x="317" y="171" width="16" height="12" rx="4" />
              </>
            )}
          </g>
          <g stroke="#413f38" fill="none" strokeLinejoin="miter">
            <path strokeWidth="5" d="M137 240H45V28H354V240H173" />
            <path strokeWidth="3.5" d="M212 27v88m0 29v11M198 155h15m27 0h24M198 155v85m58-85v85m38-85h60"/>
            <path strokeWidth=".8" d="M173 240v-36a36 36 0 0 0-36 36M212 115h29a29 29 0 0 1-29 29M240 155v27a27 27 0 0 1-27-27M294 155v30a30 30 0 0 1-30-30" />
            <path stroke="#fff" strokeWidth="4" d="M45 47v85M92 28h72M263 28h68M354 48v62m0 58v58"/>
            <path strokeWidth=".9" d="M45 47v85M92 28h72M263 28h68M354 48v62m0 58v58" />
            <path d="M154 255v-18m-4 4 4-4 4 4" strokeWidth="1.4"/>
          </g>
        </g>
        <g transform={east ? 'translate(380 47)' : 'translate(19 47)'}>
          <text y="-18" fontSize="10" fill="#5e604e" textAnchor="middle">N</text>
          <path d="M0-13 5 8 0 4-5 8Z" fill="#545344" transform={east ? 'rotate(135)' : 'rotate(-135)'} />
        </g>
      </svg>
  )
})

function Marker({layout,pose}: {layout:Layout;pose:Pose}) {
  const id = useId()
  const cone = bearing(layout,pose).map(([x,z])=>x.toFixed(1)+','+z.toFixed(1)).join(' ')
  // 相機與圖面同以北方為零度、順時針為正，水平視角 82°。
  return <svg className="hi-bearing" viewBox="0 0 400 262" aria-hidden="true">
    <defs>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="64">
        <stop stopColor="#f86525" stopOpacity=".82"/>
        <stop offset="1" stopColor="#f86525" stopOpacity=".06"/>
      </radialGradient>
    </defs>
    <g transform={`translate(${pose.x} ${pose.z}) rotate(${pose.yaw*180/Math.PI})`}>
      <polygon points={'0,0 '+cone} fill={`url(#${id})`}/>
      <circle r="10" fill="#be4316" stroke="#fff" strokeWidth="2.5"/>
      <path d="M0-6 5 4 0 2-5 4Z" fill="#fff"/>
    </g>
  </svg>
}

export default function Plan({layout,rooms,room,pose,onSelect}: {
  layout:Layout
  rooms:string[]
  room:number
  pose?:Pose
  onSelect:(i:number)=>void
}) {
  return (
    <div className="hi-plan" role="group" aria-label="平面圖選擇空間">
      <Drawing layout={layout}/>
      {rooms.map((name, i) =>
        <button key={name} style={{ left: (layout==='east' ? labels[i][0] : 400-labels[i][0]) / 4 + '%', top: labels[i][1] / 2.62 + '%' }}
          aria-pressed={room === i} onClick={() => onSelect(i)}>{name}</button>
      )}
      {pose && <Marker layout={layout} pose={pose}/>}
    </div>
  )
}
