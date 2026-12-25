import { useRef, useState, useLayoutEffect, memo } from 'react'
import { Check, Crosshair, Layers, Minus, Plus, Warehouse } from 'lucide-react'
import { schedule, type Run } from './route'
import { depot, drivers, routeColor, statusOf, type Task } from './work'

const river = 'M252 -370 C247 87 355 48 378 167 S558 265 559 391 S790 444 628 666 S554 820 703 1030'
const rail = 'M-620 183H120C244 183 338 367 262 550L42 1000'
const roads = [
  'M-510 117H268V315 M-510 253H338L404 315V386L460 442V970 M163 -510V253 M303 315V980 M-630 386H404 M240 315L-340 831 M132 411V730',
  'M458 241L937 38 M586 187L407 -180 M586 187L810 287L1270 472 M678 148L748 173L1130 -580 M663 315L728 370V579 M644 213L600 315 M541 95L776 118L1210 24',
  'M-610 35H294L458 241 M-470 470L132 411H303 M460 492L194 555L-80 665 M728 396L1272 830 M748 173L948 268L1130 232 M776 118V343L920 464H1330',
  'M-690 315H904L1250 60 M404 315L458 241 M303 457L550 566L990 527L1310 305 M-610 755L954 108V-440',
]
const parks = [
  'M181 122H256V173H207L181 152Z',
  'M322 398H381L412 433L391 466H322Z',
  'M71 327H208L140 382H73Z',
  'M663 221L733 251L704 298H643Z',
  'M432 50L502 8L534 76L460 101Z',
  'M782 405H876V464H835L782 436Z',
  'M311 198L344 212V238H310Z',
  'M119 485H187V551H119Z',
  'M818 133L897 156V198H818Z',
]
const districts: [string, number, number][] = [
  ['北 城 區', 150, 72],
  ['松 原 區', 661, 66],
  ['河 東 區', 557, 266],
  ['橋 西 區', 278, 218],
  ['西 門 區', 218, 488],
  ['南 堤 區', 467, 555],
  ['東 港 區', 828, 364],
]
const Streets = memo(function Streets() {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id="dx-blocks" width="145" height="91" patternUnits="userSpaceOnUse">
          <rect width="145" height="91" fill="#ebeeef" />
          <path
            d="M0 0H145V91H0Z M0 39H145 M53 0V91 M89 0V39 M111 39V91 M0 66H53 M89 39V69H111 M74 0V18H53"
            stroke="#fff"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M9 5H48V14H23V22H9Z M8 28H26V34H8Z M8 45H30V60H8Z M12 73H40V86H12Z M62 76H82V85H62Z M120 75H143V86H120Z M59 7H73V30H62Z M95 15H110V27H95Z M64 47H104V58H82V78H64Z M118 50H138V69H118Z"
            fill="#e2e6e7"
          />
          <rect x="126" y="6" width="12" height="17" rx="3" fill="#d4e8df" />
        </pattern>
        <pattern
          id="dx-east"
          width="145"
          height="91"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24) scale(.85)"
        >
          <rect width="145" height="91" fill="url(#dx-blocks)" />
        </pattern>
        <pattern
          id="dx-south"
          width="145"
          height="91"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-19)"
        >
          <rect width="145" height="91" fill="url(#dx-blocks)" />
        </pattern>
        <pattern id="dx-trees" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#cce0d1" />
          <circle cx="5" cy="4" r="3" fill="#bcd6c4" />
          <circle cx="13" cy="13" r="4" fill="#c1d9c8" />
        </pattern>
      </defs>
      <rect x="-1500" y="-1500" width="3900" height="3500" fill="url(#dx-blocks)" />
      <path d={river + ' H2100V-1200H252Z'} fill="url(#dx-east)" />
      <path d="M-900 800L700 409L1663 922V1666H-900Z" fill="url(#dx-south)" />
      {parks.map((d) => (
        <path key={d} d={d} stroke="#fff" strokeWidth="3" fill="url(#dx-trees)" />
      ))}
      <g fill="none">
        <path d={rail} stroke="#d3d8e0" strokeWidth="6" />
        <path d={rail} stroke="white" strokeWidth="3" strokeDasharray="4 4" />
        <path d={river} stroke="#cde2d9" strokeWidth="92" />
        <path d={river} stroke="white" strokeWidth="78" />
        <path d={river} stroke="#a8cce1" strokeWidth="70" />
        <path d={river} stroke="#afd1e6" strokeWidth="62" />
        <path
          d="M18-90V214Q18 225 36 225H200V315M119-42V89H338L372 145M86 253V386M411 18L484 158L549 127M860 70V201L1124 304M469 345H506M620 355L685 420M800 435L920 297M602 404L696 507"
          strokeWidth="7"
          stroke="#fff"
        />
        <path d="M259 314H924L1058 199" stroke="#acbbc5" strokeWidth="18" />
        <path d="M413 295L462 228L534 197" stroke="#acbbc5" strokeWidth="14" />
        {roads.map((d, i) => (
          <g key={d} strokeLinejoin="round">
            <path d={d} stroke="#d3d9db" strokeWidth={i === 3 ? 13 : 9} />
            <path d={d} stroke="white" strokeWidth={i === 3 ? 11 : 7} />
            {i === 3 && <path d={d} stroke="#f9f7ee" strokeWidth="5" />}
          </g>
        ))}
      </g>
      <g
        textAnchor="middle"
        fill="#8a9397"
        stroke="#f7f9fc"
        strokeWidth="4"
        paintOrder="stroke"
        fontSize="17"
        fontWeight="600"
      >
        {districts.map(([name, x, y]) => (
          <text x={x} y={y} key={name}>
            {name}
          </text>
        ))}
        <g fontSize="12" fill="#657676" fontWeight="500">
          <text x="495" y="303">
            河港大橋
          </text>
          <text x="742" y="282" transform="rotate(90 742 282)">
            濱海路
          </text>
          <text x="499" y="206" transform="rotate(-23 499 206)">
            長安橋
          </text>
          <text x="191" y="306">
            民生東路
          </text>
          <text x="174" y="174">
            北城車站
          </text>
          <text x="680" y="211" transform="rotate(24 680 211)">
            青松街
          </text>
          <text x="281" y="365" transform="rotate(90 281 365)">
            永安路
          </text>
          <text x="404" y="512">
            堤外步道
          </text>
          <text x="329" y="125" transform="rotate(52 329 125)">
            廣福路
          </text>
          <text x="803" y="467">
            東港公園
          </text>
          <text x="585" y="150" transform="rotate(-24 585 150)">
            敦化路
          </text>
        </g>
        <g fontSize="12" fill="#7a858c" fontWeight="500">
          <text x="47" y="245">
            中正路
          </text>
          <text x="80" y="107">
            明德路
          </text>
          <text x="837" y="305">
            建國大道
          </text>
          <text x="223" y="405">
            玉泉街
          </text>
          <text x="505" y="524">
            環堤路
          </text>
          <text x="390" y="148" fill="#397da6" stroke="#afd1e6" transform="rotate(64 390 148)">
            青　河
          </text>
          <text x="591" y="455" fill="#397da6" stroke="#afd1e6" transform="rotate(44 591 455)">
            青　河
          </text>
          <text x="358" y="431" fill="#457858" stroke="#d3eedc">
            中央公園
          </text>
          <text x="683" y="271" fill="#457858" stroke="#d3eedc">
            青松公園
          </text>
        </g>
      </g>
    </g>
  )
})

type Props = {
  tasks: Task[]
  active: Task
  select: (id: number) => void
  run: Run
  preview?: number
  single?: boolean
}

export default function CityMap({ tasks, active, select, run, preview, single }: Props) {
  const map = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 900, h: 600 })
  const [mode, setFocus] = useState<boolean>()
  const [zoom, setZoom] = useState(0)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    if (!window.ResizeObserver) return
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ w: contentRect.width, h: contentRect.height }),
    )
    observer.observe(map.current!)
    return () => observer.disconnect()
  }, [])

  const { w, h } = size
  const compact = h < 190
  const focus = mode ?? (!!single || compact)
  const fit = compact && focus
  const points = [depot, active.point, ...run.stops.map((s) => s.task.point)]
  const xs = points.map((point) => point[0]),
    ys = points.map((point) => point[1])
  const extent = (values: number[]) => Math.max(...values) - Math.min(...values)
  const center = (values: number[]) => (Math.max(...values) + Math.min(...values)) / 2
  const base = fit
    ? Math.min(1.3, (w - 189) / Math.max(1, extent(xs)), (h - 38) / Math.max(1, extent(ys)))
    : Math.min((w - 85) / 660, (h - (compact ? 36 : h < 225 ? 60 : 96)) / 407)
  const scale = Math.max(0.1, base) * 1.36 ** zoom
  const cx = (zoom ? active.point[0] : fit ? center(xs) - 28 / scale : 449) + pan.x
  const cy = (zoom ? active.point[1] : fit ? center(ys) : 300) + pan.y
  function position([x, y]: readonly number[]) {
    return { left: w / 2 + (x - cx) * scale, top: h / 2 + (y - cy) * scale }
  }
  function magnify(level: number) {
    setZoom(level)
    setPan({ x: 0, y: 0 })
  }
  useLayoutEffect(() => {
    setPan({ x: 0, y: 0 })
  }, [active.id])
  const rerouted =
    preview !== undefined &&
    active.driver !== undefined &&
    preview !== active.driver &&
    !active.loaded &&
    !active.receipt
  const rest = rerouted ? tasks.filter((t) => t !== active) : tasks
  const runs = drivers.map((_, i) => (i === preview ? run : schedule(rest, i)))
  const vehicles = drivers.flatMap((driver, i) => {
    const next = runs[i].stops[0]
    if (!next?.marker || next.task.step !== '出發' || (focus && i !== preview)) return []
    return [{ driver, marker: next.marker }]
  })
  return (
    <div className="dx-map" data-compact={compact} ref={map} role="region" aria-label="配送地圖">
      <svg
        width="100%"
        height="100%"
        viewBox={`${cx - w / scale / 2} ${cy - h / scale / 2} ${w / scale} ${h / scale}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX + pan.x * scale, y: e.clientY + pan.y * scale }
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current)
            setPan({
              x: Math.max(-450, Math.min(450, (drag.current.x - e.clientX) / scale)),
              y: Math.max(-300, Math.min(300, (drag.current.y - e.clientY) / scale)),
            })
        }}
        aria-hidden="true"
      >
        <Streets />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {!focus &&
            runs.map(
              (other, i) =>
                i !== preview &&
                other.stops.map(({ task, path }) => (
                  <path
                    key={task.id}
                    d={path}
                    stroke={drivers[i].color}
                    opacity=".64"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                  />
                )),
            )}
          {run.back && (
            <path
              d={run.back.path}
              stroke="#ab4d14"
              strokeWidth="4"
              strokeDasharray="8 6"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {run.stops.map(({ task, path }) => (
            <g key={task.id}>
              <path d={path} stroke="white" strokeWidth="9" vectorEffect="non-scaling-stroke" />
              <path
                d={path}
                stroke={active.receipt ? '#6e7c86' : 'var(--blue)'}
                strokeWidth={task === active ? 5.5 : 4}
                vectorEffect="non-scaling-stroke"
              />
              {!active.receipt && task === active && (
                <path
                  d={path}
                  stroke="white"
                  pathLength={100}
                  strokeDasharray="5 95"
                  className="dx-direction"
                  opacity=".72"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </g>
          ))}
        </g>
      </svg>
      {scale > 0.85 &&
        vehicles.map(({ driver, marker }) => (
          <div
            key={driver.name}
            className="dx-van"
            style={{ ...position(marker), background: driver.color }}
            title={driver.name}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              style={{ rotate: marker[2] + 'deg' }}
              aria-hidden="true"
            >
              <path d="M8 1L14 14L8 11L2 14Z" fill="#fff" />
            </svg>
          </div>
        ))}
      <div className="dx-hub" style={position(depot)}>
        <Warehouse size={17} />
        <span>河港站</span>
      </div>
      {tasks
        .filter((t) => !focus || active.id === t.id || run.stops.some((s) => s.task.id === t.id))
        .filter(
          (task) =>
            task === active ||
            (!tasks.some(
              (t) => t === active && t.point[0] === task.point[0] && t.point[1] === task.point[1],
            ) &&
              !tasks.some(
                (t) => t.id > task.id && t.point[0] === task.point[0] && t.point[1] === task.point[1],
              )),
        )
        .map((task) => {
          const { left, top } = position(task.point)
          const shift = left < 0 || left > w ? 0 : Math.min(w - 78 - left, Math.max(0, 78 - left))
          return (
            <button
              className="dx-pin"
              key={task.id}
              aria-label={`${task.id} ${task.customer}，${statusOf(task)}`}
              aria-pressed={active.id === task.id}
              onClick={() => select(task.id)}
              style={{
                left,
                top,
                color:
                  active.id === task.id
                    ? undefined
                    : run.stops.some((s) => s.task === task)
                      ? 'var(--blue)'
                      : routeColor(task),
              }}
            >
              {task.receipt ? <Check size={16} /> : task.id}
              <span
                className={top < 66 || (top < 115 && left < 144) ? 'dx-below' : ''}
                style={{ marginLeft: shift }}
              >
                {task.customer}
                <i style={{ marginLeft: -shift }} />
              </span>
            </button>
          )
        })}
      {!single && (
        <button className="dx-focus" aria-pressed={focus} onClick={() => setFocus(!focus)}>
          <Layers size={15} />
          {focus ? '本車次路線' : '全車隊路線'}
        </button>
      )}
      <div className="dx-tools">
        <button aria-label="放大地圖" disabled={zoom === 4} onClick={() => magnify(zoom + 1)}>
          <Plus size={17} />
        </button>
        <button aria-label="縮小地圖" disabled={!zoom} onClick={() => magnify(zoom - 1)}>
          <Minus size={17} />
        </button>
        <button aria-label="顯示全區" onClick={() => magnify(0)}>
          <Crosshair size={17} />
        </button>
      </div>
      <div className="dx-legend">
        <i /> 本次配送 <Check size={13} /> 已送達
      </div>
    </div>
  )
}
