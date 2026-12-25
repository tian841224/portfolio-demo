import { memo, useEffect, useId, useMemo, useState } from 'react'
import { measurements, type Clearance } from './measurements'
import type { Pose } from './floorplan'
import { bearing } from './bearing'
import type { Layout } from './homes'

import {
  centre,
  chairFoot,
  dining,
  doors,
  fixtures,
  footprint,
  walls,
  windows,
  type Rect,
} from './dimensions'

// Place room selectors away from circulation routes and opening indicators.
const labels = [
  [86, 91],
  [110, 165],
  [310, 75],
  [308, 220],
  [226, 219],
  [315, 140],
]

function Foot({ area, round = 0, fill = '#fffbf3' }: { area: Rect; round?: number; fill?: string }) {
  const [x, z] = area
  const { w, d } = centre(area)
  return <rect x={x} y={z} width={w} height={d} rx={round} fill={fill} />
}

function Bed({ area, single = false }: { area: Rect; single?: boolean }) {
  const { w, d } = centre(area)
  return (
    <g transform={`translate(${area[0]} ${area[1]})`}>
      <rect width={w} height={d} rx={1} fill="#fcfaf5" />
      <rect x={w - 3} width={3} height={d} fill="#cfbfa7" />
      {(single ? [0] : [0, 1]).map((i) => (
        <rect
          key={i}
          x={w - 18}
          y={2 + (i * d) / 2}
          width={13}
          height={d / (single ? 1 : 2) - 4}
          rx={3}
        />
      ))}
      <path d={`M${w - 22} 0v${d}M${w - 25} 0v${d}`} />
      <rect x={3} width={11} height={d} fill="#d9cebb" />
    </g>
  )
}

export const Drawing = memo(function Drawing({ layout }: { layout: Layout }) {
  const east = layout === 'east'
  const f = fixtures[layout]
  const entry = doors.entry
  const leaf = entry.right - entry.left
  return (
    <svg viewBox="0 0 400 262" aria-hidden="true">
      <g transform={east ? '' : 'translate(400 0) scale(-1 1)'}>
        <path d="M92 28V8H164V28ZM92 11H164" fill="#e8e6da" stroke="#918c77" />
        <Foot area={footprint} fill="#f5f0e5" />
        <path fill="#e7e6de" d="M198 159h58v79h-58z M130 202h53v36h-53z" />
        <g fill="#fffbf3" stroke="#9a927f" strokeWidth="1">
          <path d="M77 55h70v78H77z" fill="#e7dfcf" stroke="none" />
          <Foot area={f.sofa} round={2} />
          <path d="M80 49H60v74H80 M60 74H81 M60 98H81" />
          <Foot area={f.coffee} round={5} />
          <Foot area={f.media} />
          <path d="M197 51V105 M193 62H210 M193 78H210 M193 94H210" />
          <circle cx="171" cy="48" r="9" fill="#a5ad86" />
          <circle cx="165" cy="41" r="6" fill="#bcc2a2" />
          <circle cx="85" cy="43" r="5" />
          {dining.chairs.map((c) => (
            <Foot key={c.x + '-' + c.z} area={chairFoot(c.x, c.z, c.back)} round={2} />
          ))}
          <Foot area={dining.top} round={1} />
          <Foot area={f.galley} />
          <Foot area={f.stove} />
          <path d="M46 181H67M45 216H66" />
          <rect x="72" y="221" width="19" height="13" rx="2" />
          <circle cx="105" cy="227" r="5" />
          <circle cx="117" cy="227" r="5" />
          <Foot area={f.entryStorage} />
          <Foot area={f.vanity} />
          <circle cx="210" cy="175" r="6.5" />
          <path d="M202 210h52v27h-52zM202 210l52 27m-52 0 52-27" />
          <Foot area={f.shower} fill="#6f8a8f" />
          <ellipse cx="213" cy="198" rx="9" ry="6.5" />
          <Bed area={f.master} />
          <Foot area={f.side} />
          <Foot area={f.closet} />
          <path d={`M${f.closet[0]} 72 H${f.closet[2]} M${f.closet[2] - 3} 34v76`} />
          {east ? <Foot area={f.shelf} /> : <Bed area={f.secondary} single />}
          <Foot area={chairFoot(f.chair.x, f.chair.z, f.chair.back)} round={4} />
          <Foot area={f.desk} />
        </g>
        <g stroke="#413f38" fill="none">
          <rect
            x={footprint[0]}
            y={footprint[1]}
            width={centre(footprint).w}
            height={centre(footprint).d}
            strokeWidth={4}
          />
          {walls.map((area, i) => (
            <Foot key={i} area={area} fill="#413f38" />
          ))}
          {windows(layout).map(({ wall, start, end }) => {
            const line = wall === 28 ? `M${start} 28H${end}` : `M${wall} ${start}V${end}`
            return (
              <g key={wall + '-' + start}>
                <path d={line} stroke="white" strokeWidth={4.4} />
                <path d={line} />
              </g>
            )
          })}
          <path d={`M${entry.left} ${entry.z}h${leaf}`} strokeWidth={5} stroke="#f5f0e5" />
          <path d={`M${entry.right} ${entry.z}v-${leaf}a${leaf} ${leaf} 0 0 0 -${leaf} ${leaf}`} />
          <path d="M154 255v-17m-4 4 4-4 4 4" strokeWidth="1.4" />
          {Object.values(doors)
            .filter((d) => d.pocket !== 0)
            .map(({ left, right, z, pocket }) => (
              <g key={left}>
                <path d={`M${left} ${z} H${right}`} strokeDasharray="2 2" stroke="#a99b85" />
                <path
                  d={`M${pocket > 0 ? right : left} ${z}h${(pocket * (right - left)) / (pocket > 0 ? 1 : 2)}`}
                  stroke="#dac3a4"
                  strokeWidth={1.5}
                />
              </g>
            ))}
        </g>
      </g>
      <g transform={east ? 'translate(380 47)' : 'translate(19 47)'}>
        <text y="-18" fontSize="10" fill="#5e604e" textAnchor="middle">
          N
        </text>
        <path d="M0-13 5 8 0 4-5 8Z" fill="#545344" transform={east ? 'rotate(135)' : 'rotate(-135)'} />
      </g>
    </svg>
  )
})

function Marker({ layout, pose }: { layout: Layout; pose: Pose }) {
  const id = useId()
  const cone = bearing(layout, pose)
    .map(([x, z]) => x.toFixed(1) + ',' + z.toFixed(1))
    .join(' ')
  // 相機與圖面同以北方為零度、順時針為正，水平視角 82°。
  return (
    <svg className="hi-bearing" viewBox="0 0 400 262" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="64">
          <stop stopColor="#f86525" stopOpacity=".82" />
          <stop offset="1" stopColor="#f86525" stopOpacity=".06" />
        </radialGradient>
      </defs>
      <g transform={`translate(${pose.x} ${pose.z}) rotate(${(pose.yaw * 180) / Math.PI})`}>
        <polygon points={'0,0 ' + cone} fill={`url(#${id})`} />
        <circle r="10" fill="#be4316" stroke="#fff" strokeWidth="2.5" />
        <path d="M0-6 5 4 0 2-5 4Z" fill="#fff" />
      </g>
    </svg>
  )
}

function DimensionLine({ reading }: { reading: Clearance }) {
  const {
    from: [x1, z1],
    to: [x2, z2],
    offset,
  } = reading
  const y = z1 + offset
  const ticks =
    z1 === z2 ? `M${x1} ${y - 6}v12 M${x2} ${y - 6}v12` : `M${x1 - 6} ${z1}h12 M${x2 - 6} ${z2}h12`
  const path = `M${x1} ${y}L${x2} ${z2 + offset} ${ticks}`
  return (
    <svg className="hi-dimension" viewBox="0 0 400 262" fill="none" aria-hidden="true">
      {!!offset && (
        <path
          stroke="currentColor"
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
          d={`M${x1} ${z1}V${y} M${x2} ${z2}V${y}`}
        />
      )}
      <path d={path} stroke="white" strokeWidth={4.5} vectorEffect="non-scaling-stroke" />
      <path d={path} stroke="currentColor" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export default function Plan({
  layout,
  rooms,
  room,
  pose,
  onSelect,
  measuring = false,
}: {
  layout: Layout
  rooms: string[]
  room: number
  pose?: Pose
  onSelect: (i: number) => void
  measuring?: boolean
}) {
  const [selected, setSelected] = useState(0)
  const lengths = useMemo(() => (measuring ? measurements(layout, room) : []), [layout, room, measuring])
  useEffect(() => setSelected(0), [measuring, room])
  // Keep the active dimension clear of every room label, even on short phones.
  const points = measuring
    ? [
        [75, 86],
        [110, 166],
        [326, 75],
        [layout === 'east' ? 296 : 327, 220],
        [226, 220],
        [335, 140],
      ]
    : labels
  return (
    <>
      <div className="hi-plan" role="group" aria-label="平面圖選擇空間">
        <Drawing layout={layout} />
        {rooms.map((name, i) => (
          <button
            key={name}
            style={{
              left: (layout === 'east' ? points[i][0] : 400 - points[i][0]) / 4 + '%',
              top: points[i][1] / 2.62 + '%',
            }}
            aria-pressed={room === i}
            onClick={() => onSelect(i)}
          >
            {name}
          </button>
        ))}
        {lengths[selected] && <DimensionLine reading={lengths[selected]} />}
        {pose && <Marker layout={layout} pose={pose} />}
      </div>
      {measuring && (
        <div className="hi-clearance" role="group" aria-label={rooms[room] + '淨距'} aria-live="polite">
          {lengths.map(({ label, cm }, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              <span>{label}</span>
              <strong>
                {cm} <small>cm</small>
              </strong>
            </button>
          ))}
          <p>模型估算，非實屋丈量</p>
        </div>
      )}
    </>
  )
}
