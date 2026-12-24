import { useId } from 'react'
import { station, type Row } from './itinerary'

function Grove({ x, y, n = 4 }: { x: number; y: number; n?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i * 19) % 57,
          b = ((i * 23) % 41) - 11
        return (
          <g
            key={i}
            transform={'translate(' + a + ' ' + b + ') scale(' + (0.65 + (i % 3) * 0.15) + ')'}
          >
            <path
              d="M-9 4Q-16 0-9-7Q-8-19 2-17Q9-17 10-7Q16-5 11 3Q4 11-9 4Z"
              fill={i % 2 ? '#adc295' : '#cad2a5'}
              stroke="#788d68"
            />
            <path d="M1 13 0 -9M0 1l-5-4M0-3l5-5" fill="none" stroke="#768463" strokeWidth="1.4" />
          </g>
        )
      })}
    </g>
  )
}
function Timber({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      stroke="#744c31"
      strokeLinecap="round"
      transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}
    >
      <path d="M0 0h69v23H0z" fill="#ccab78" />
      <path d="M0 0h72l-12-19H7L-5 0z" fill="#808578" />
      <path d="M2-3h65M3-6h62M6-10h56M7-13h53M10-16h48" stroke="#c2bf9f" />
      <path d="M1 0v24M5 0v24M66 0v24M54 0v24M-5 24h78M31 0v24M41 0v24M17 0v24" fill="none" />
      <path d="M8 4h17v10H8zM45 4h14v10H45z" fill="#f7e7c3" />
      <path d="M28 24V4h13v20z" fill="#7d5135" />
    </g>
  )
}
function Diesel() {
  return (
    <g transform="translate(174 103) rotate(-11)" stroke="#552c1f" strokeWidth="1.6">
      <path fill="#695a46" d="M-4 32h76v8H-4z" />
      <circle fill="#4e392b" cx="10" cy="42" r="5" />
      <circle fill="#4e392b" cx="25" cy="42" r="5" />
      <circle fill="#4e392b" cx="55" cy="42" r="5" />
      <path d="M0 32V1h28v10h38l2 21z" fill="#be4831" />
      <path d="M-4 0h36v3H-4zm55 7h6v4h-6z" fill="#4e392b" />
      <path d="M4 5h8v11H4zm12 0h8v11h-8z" fill="#faf4d7" />
      <path d="M32 14h24M32 18h24M32 22h24" stroke="#79331f" />
      <path d="M1 27h65" stroke="#fff0cc" strokeWidth="2.8" />
      <circle cx="62" cy="17" r="3" fill="#ffe38a" />
    </g>
  )
}
export default function Atlas({
  rows,
  focus,
  onPick,
}: {
  rows: Row[]
  focus: number
  onPick: (id: number) => void
}) {
  const id = useId().replaceAll(':', '')
  const roads = [
    'M0 125Q183 163 293 146T760 110',
    'M0 190l95 18 232-13L760 169',
    'M0 257 240 241 299 232 760 192',
    'M0 329l146-22 146-7 285-17 183 19',
    'M0 390l328-51 432-12',
    'M12 453l234-46 233-35 281 21',
    'M161-42Q130 133 153 247t19 220',
    'M230-20 249 173l-9 68 22 215',
    'M316-20 344 194l-13 103 40 152',
    'M453-10 462 136 450 222l19 235',
    'M570-10 561 127 580 266l24 190',
    'M693-10 690 111l35 372',
  ]
  const major = [
    'M66 271Q187 293 306 274L760 234',
    'M127 0Q151 100 248 134C322 160 373 147 410 143L760 128',
    'M391-10 409 88 398 177Q386 250 406 453',
    'M280 0 303 270 316 450',
  ]
  const points = [station, ...rows.map((r) => r.p), station]
  const route = points
    .map((p, i) => {
      if (i === 0) return 'M' + p.x + ' ' + p.y
      const q = points[i - 1],
        dx = p.x - q.x,
        dy = p.y - q.y
      return (
        'Q' +
        ((p.x + q.x) / 2 + dy * 0.13) +
        ' ' +
        ((p.y + q.y) / 2 - dx * 0.13) +
        ' ' +
        p.x +
        ' ' +
        p.y
      )
    })
    .join(' ')
  return (
    <div className="jc-atlas" role="group" aria-label="當日街區示意圖">
      <svg viewBox="0 0 760 440" aria-hidden="true">
        <defs>
          <pattern id={id + 'hatch'} width="7" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 7 7 0" stroke="#bba579" strokeWidth=".75" />
          </pattern>
          <pattern
            id={id + 'plots'}
            width="66"
            height="60"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-6)"
          >
            <path
              d="M4 5h31v12H4zM39 6h20v35H39zM5 20h21v28H5zM29 20h6v24h-6zM29 47h30v6H29z"
              fill="#e7dfc7"
              opacity=".6"
            />
            <path d="M-1 58H66M63 0v60" fill="none" stroke="#fffaf0" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="760" height="440" fill="#f2edda" />
        <rect width="760" height="440" fill={'url(#' + id + 'plots)'} />
        <path
          d="M605 175Q650 138 756 168l10 148-117-11-52-37Z M176 76l124 28-16 81-94 9Z M340 161l91-20 8 71-78 7Z"
          fill="#d2dab1"
        />
        <path
          d="M0 0h100L38 440H0zM538 111l25-111h206v79Z"
          fill={'url(#' + id + 'hatch)'}
          opacity=".3"
        />
        {roads.map((d) => (
          <path key={d} d={d} fill="none" stroke="#fffcf2" strokeWidth="8" />
        ))}
        {major.map((d) => (
          <g key={d} fill="none">
            <path d={d} stroke="#d3c4a2" strokeWidth="15" />
            <path d={d} stroke="#fffaf0" strokeWidth="12" />
          </g>
        ))}
        <circle cx="303" cy="274" r="15" fill="#fff9e9" stroke="#ccbe9c" />
        <circle cx="303" cy="274" r="9" fill="#c3d096" />
        <g fill="none" stroke="#968571">
          {['M74-10 47 462', 'M68 252Q128-1 395 66Q527 92 626 24L763-8'].map((d) => (
            <g key={d}>
              <path d={d} strokeWidth="5" />
              <path d={d} strokeWidth="9" strokeDasharray="2 6" />
              <path d={d} strokeWidth="2" stroke="#fff4d5" />
            </g>
          ))}
        </g>
        <g fontSize="15" fill="#7a705e" fontWeight="550">
          <text x="144" y="318" transform="rotate(-6 144 318)">
            中山路
          </text>
          <text x="548" y="116" transform="rotate(-3 548 116)">
            林森東路
          </text>
          <text x="115" y="80">
            林鐵
          </text>
          <text x="493" y="341">
            東　區
          </text>
          <text x="611" y="297">
            嘉義公園
          </text>
          <text x="39" y="311">
            嘉義車站
          </text>
        </g>
        <Grove x={614} y={191} n={5} />
        <Grove x={688} y={264} n={5} />
        <Grove x={98} y={168} />
        <Grove x={479} y={380} />
        <Grove x={341} y={82} n={3} />
        <Grove x={188} y={360} n={3} />
        <Timber x={438} y={62} scale={0.84} />
        <Timber x={319} y={196} scale={0.66} />
        <Timber x={21} y={237} scale={0.88} />
        <Diesel />
        <g transform="translate(98 391)">
          <path d="M0 22V2L37-13 70-3v25z" fill="#bc7950" stroke="#815434" />
          <path d="M1 0 36-17 70-4M19 1v20m18-26v26m17-17v17" stroke="#fff3dc" strokeWidth="4" />
        </g>
        <g transform="translate(405 357)">
          <path d="M4 1h46v27H4z" fill="#c69c68" stroke="#755136" />
          <path d="M8-4h37l10 15H-3z" fill="#bf5b3a" stroke="#96452e" />
          <path d="M12-3 6 10M23-3l-1 13m13-13 4 13" stroke="#fff0cb" strokeWidth="7" />
        </g>
        <g transform="translate(697 55)" fill="#514834">
          <path d="m0-24 7 33-7-7-7 7z" />
          <text textAnchor="middle" y="27" fontSize="15">
            N
          </text>
        </g>
        <path d={route} fill="none" stroke="#fff9e9" strokeWidth="9" />
        <path
          className="jc-route"
          d={route}
          fill="none"
          stroke="#b6301d"
          strokeLinecap="round"
          strokeWidth="4.5"
          strokeDasharray="7 7"
        />
        <circle cx={station.x} cy={station.y} r="10" stroke="#b6301d" fill="#fff9e9" strokeWidth="4" />
      </svg>
      {rows.map((r) => (
        <button
          key={r.v.id}
          style={{ left: r.p.x / 7.6 + '%', top: r.p.y / 4.4 + '%' }}
          onClick={() => onPick(r.v.id)}
          aria-pressed={focus === r.v.id}
          aria-label={r.index + 1 + ' ' + r.p.name}
        >
          {r.index + 1}
        </button>
      ))}
      <small>街區示意 · 非導航</small>
    </div>
  )
}
