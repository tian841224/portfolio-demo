import { useLayoutEffect, useRef, useState } from 'react'
import { Maximize, Minus, Plus } from 'lucide-react'
import { spots, tone, status, serial, type Issue, type State } from './docket'

const dimension = '#738687'
function Drawing({ current }: { current: number }) {
  return (
    <svg viewBox="0 0 840 600" aria-hidden="true" className="pu-blueprint">
      <defs>
        <pattern id="pu-plank" width="202" height="40" patternUnits="userSpaceOnUse">
          <path d="M0 .5h202M0 20.5h202M25 0v20M118 20v20" fill="none" stroke="#c9c4b4" strokeWidth=".65" />
        </pattern>
        <pattern id="pu-tile" width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M0 0H38V38" fill="none" stroke="#99acad" strokeWidth="1.4" />
        </pattern>
        <pattern id="pu-rug" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6L6 0" stroke="#c7c0ae" />
        </pattern>
        <pattern id="pu-strip" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0V9" fill="none" stroke="#745c45" strokeWidth="2" />
        </pattern>
        <g id="pu-chair" stroke="#896d54" fill="#ebe7d8">
          <rect x="-17" y="-15" width="34" height="31" rx="8" />
          <path d="M-20 -5q0-16 8-16h24q8 0 8 16l-3 1q0-12-6-12h-22q-6 0-6 12Z" fill="#ba9f7f" />
        </g>
        <g id="pu-plant" fill="#bbc6a9" stroke="#778464" strokeWidth=".9">
          <circle r="14" fill="#e2d8c0" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d="M0 0Q-13 -8 -3 -22Q11 -16 0 0"
              transform={'rotate(' + 45 * i + ') scale(' + (i % 2 ? 1.05 : 0.78) + ')'}
            />
          ))}
        </g>
      </defs>
      <g fill="none" stroke={dimension} strokeWidth="1">
        <path d="M60 46V17M438 46V17M780 46V17M60 27H780M48 58H15M48 352H15M48 558H15M26 58V558M801 58h18m-18 500h18M810 58V558M60 572v17M780 572v17M60 581H780" />
        {[
          [60, 27],
          [438, 27],
          [780, 27],
          [26, 58],
          [26, 352],
          [26, 558],
          [810, 58],
          [810, 558],
          [60, 581],
          [780, 581],
        ].map(([x, y], i) => (
          <path d={'M' + (x - 5) + ' ' + (y + 5) + 'l10-10'} key={i} strokeWidth="1.5" />
        ))}
      </g>
      <g fill={dimension} textAnchor="middle" fontSize="16" fontFamily="monospace">
        <text x="250" y="19">
          4 200
        </text>
        <text x="611" y="19">
          3 800
        </text>
        <text transform="translate(17 204) rotate(-90)">3 270</text>
        <text transform="translate(17 458) rotate(-90)">2 290</text>
        <text transform="translate(829 300) rotate(-90)">5 560</text>
        <text x="421" y="576">
          8 000
        </text>
      </g>
      <g fill="#f2ebdb">
        <path d="M60 58H780V558H60Z" />
        <path d="M60 58H780V558H60Z" fill="url(#pu-plank)" />
        <path d="M536 352H780V558H536Z" fill="#dae6e5" />
        <path d="M536 352H780V558H536Z" fill="url(#pu-tile)" />
        <path d="M60 426H390V558H60Z" fill="#e6e1d5" />
        <path d="M60 426H390V558H60Z" fill="url(#pu-tile)" opacity=".47" />
      </g>
      {/* Active zone is echoed in the detail pane. */}
      <path
        d={
          ['M536 352H780V558H536Z', 'M438 58H780V352H438Z', 'M60 426H390V558H60Z', 'M60 58H438V426H60Z'][
            current
          ]
        }
        fill="#ffc067"
        opacity=".18"
      />
      <g stroke="#907962" strokeWidth="1.4" fill="#d7c2a6" strokeLinejoin="round">
        {/* lounge */}
        <rect x="164" y="102" width="171" height="192" rx="1" fill="#eae5d7" />
        <rect x="164" y="102" width="171" height="192" fill="url(#pu-rug)" />
        <g transform="translate(152 181) rotate(-90) translate(-260 -127)">
          <rect x="168" y="92" width="183" height="71" rx="8" fill="#e8e5dc" />
          {[180, 233, 286].map((x) => (
            <g key={x} fill="#fffcf5">
              <rect x={x} y="102" width="53" height="59" rx="6" />
              <rect x={x} y="93" width="53" height="15" rx="6" fill="#efede5" />
            </g>
          ))}
          <rect
            x="180"
            y="109"
            width="29"
            height="27"
            rx="5"
            transform="rotate(-16 195 122)"
            fill="#b5bcb1"
          />
          <rect x="303" y="106" width="23" height="27" rx="6" transform="rotate(19 317 120)" fill="#c7a581" />
        </g>
        <g transform="translate(259 180) rotate(90) translate(-276 -198)">
          <rect x="240" y="181" width="72" height="35" rx="18" fill="#e4cbaa" />
          <path d="M248 189h15v16h-15Z" fill="#faf7ed" />
          <circle cx="293" cy="197" r="7" fill="#f2efe8" />
        </g>
        <rect x="396" y="136" width="36" height="125" />
        <rect x="412" y="151" width="6" height="94" fill="#485357" />
        <use href="#pu-plant" x="385" y="99" />
        <use href="#pu-plant" x="399" y="295" />
        <rect x="68" y="281" width="45" height="119" fill="#cbb6a0" />
        <path d="M76 281V400M77 281H113V400H77Z" fill="url(#pu-strip)" />
        <path d="M68 292H112M68 371H112" />
        {/* kitchen */}
        <rect x="103" y="503" width="283" height="48" fill="#f6f5f0" />
        <rect x="110" y="508" width="62" height="38" rx="7" fill="#ced6d5" />
        <rect x="115" y="512" width="52" height="28" rx="5" />
        <circle cx="141" cy="527" r="3" />
        <path d="M141 545v-11" strokeWidth="4" />
        <path d="M188 503v48M256 503v48M303 503v48" />
        <rect x="313" y="510" width="63" height="34" rx="4" fill="#405057" />
        <g fill="none" stroke="#e1e6e1">
          <circle cx="329" cy="527" r="11" />
          <circle cx="358" cy="527" r="10" />
        </g>
        <rect x="387" y="490" width="61" height="61" fill="#d3d8d5" />
        <path d="M387 497h61M390 493h27M420 493h24" />
        <g transform="translate(258 362)">
          <use href="#pu-chair" x="-29" y="-40" />
          <use href="#pu-chair" x="29" y="-40" />
          <use href="#pu-chair" x="-29" y="-40" transform="rotate(180)" />
          <use href="#pu-chair" x="29" y="-40" transform="rotate(180)" />
          <rect x="-65" y="-32" width="130" height="64" rx="15" />
          <rect x="-61" y="-28" width="122" height="56" rx="14" fill="#dfc6a9" strokeWidth="1" />
          <circle r="10" fill="#f7f5ee" />
        </g>
        {/* bedroom */}
        <rect x="449" y="72" width="54" height="175" fill="#ded0bb" />
        <path d="M449 130h54M449 188h54M497 72V247M503 75l-54 55 54 56-54 60" fill="none" />
        <rect x="591" y="106" width="155" height="190" fill="#d9dcca" stroke="#939e93" />
        <rect x="587" y="128" width="181" height="144" rx="5" fill="#fbf9f4" />
        <rect x="766" y="86" width="6" height="225" />
        {[136, 204].map((y) => (
          <rect key={y} x="713" y={y} width="46" height="58" fill="#f2efe7" rx="7" />
        ))}
        <path d="M584 129h120v144H584Z" fill="#efefea" />
        <path d="M684 127h22v148h-22z" fill="#fffef7" />
        <path d="M584 164l32-28m-18 134 22-16m-36-93 41-24m-37 108 13-9" fill="none" stroke="#c3bfb2" />
        <rect x="721" y="86" width="39" height="36" />
        <circle cx="741" cy="104" r="12" fill="#fff9e9" />
        <rect x="721" y="279" width="39" height="36" />
        <use href="#pu-plant" x="742" y="296" />
        {/* bathroom */}
        <g stroke="#64838b" fill="#fefefe">
          <path d="M548 501h82v49h-82z" fill="#fbfaf3" />
          <rect x="558" y="506" width="61" height="36" rx="11" />
          <circle cx="587" cy="523" r="3" />
          <path d="M650 535v-25q0-16 16-16t16 16v25Z" />
          <rect x="647" y="533" width="38" height="14" rx="3" />
          <ellipse cx="666" cy="515" rx="11" ry="16" />
          <path d="M674 355v114H773M680 362l87 102M767 362l-87 102" stroke="#a3b9b9" fill="none" />
          <path d="M674 352v117h31m51 0h19" strokeWidth="3" fill="none" />
          <path d="M743 387h32" strokeWidth="3" />
          <circle cx="738" cy="387" r="13" fill="#e6eded" />
          <rect x="755" y="441" width="12" height="12" />
        </g>
      </g>
      {/* walls, glazing, doors */}
      <g stroke="#293c43" fill="none" strokeWidth="13">
        <path d="M60 417V58h95m198 0h177m190 0h60v336m0 50v114H60v-58" />
        <path d="M438 60v288m0 4h13m80 0h249M536 355v25m0 82v96" strokeWidth="9" />
      </g>
      <g fill="#293c43">
        <path d="M53 51h32v30H53zm700 0h34v30h-34zM53 531h28v33H53zm698 0h35v34h-35zM422 51h32v21h-32z" />
      </g>
      <g fill="none" stroke="#44565d" strokeWidth="1.5">
        <path d="M155 54h198v8H155zM155 58h198m-98-4v8M530 54h190v8H530zM530 58h190m-97-4v8M776 394h8v50h-8zM780 394v50" />
        <path d="M60 500h83v-4H60zM451 352v-80h4v80zM539 380v82h4v-82Z" />
        <path d="M60 417a83 83 0 0183 83M451 272a80 80 0 0180 80" strokeDasharray="4 3" />
        <path d="M537 463v80M543 463v80" />
      </g>
      <g
        fill="#34444a"
        textAnchor="middle"
        fontFamily="Noto Sans TC,sans-serif"
        fontSize="23"
        fontWeight="600"
        letterSpacing="3"
      >
        <text x="599" y="431">
          衛浴
        </text>
        <text x="562" y="312">
          主臥
        </text>
        <text x="248" y="464">
          廚房
        </text>
        <text x="258" y="281">
          客廳
        </text>
      </g>
    </svg>
  )
}

export function Plan({ s, x, select }: { s: State; x: Issue; select: (id: number) => void }) {
  const [scale, zoom] = useState(1)
  const view = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const node = view.current
    if (!node) return
    const p = spots[x.id]
    node.scrollLeft = (node.scrollWidth * p.x) / 840 - node.clientWidth / 2
    node.scrollTop = (node.scrollHeight * p.y) / 600 - node.clientHeight / 2
  }, [scale, x.id])
  return (
    <div className="pu-plan">
      <div className="pu-instruments">
        <b>A-02　施工平面圖</b>
        <div>
          <button aria-label="縮小圖面" disabled={scale <= 1} onClick={() => zoom(scale - 0.5)}>
            <Minus size={16} />
          </button>
          <button aria-label="還原圖面" onClick={() => zoom(1)}>
            <Maximize size={16} />
          </button>
          <button aria-label="放大圖面" disabled={scale >= 2.5} onClick={() => zoom(scale + 0.5)}>
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div
        className="pu-viewport"
        ref={view}
        data-zoom={scale > 1}
        onPointerDown={(e) => {
          if (
            scale === 1 ||
            e.pointerType !== 'mouse' ||
            e.button !== 0 ||
            (e.target as Element).closest('button')
          )
            return
          e.preventDefault()
          const box = e.currentTarget
          drag.current = { x: e.clientX + box.scrollLeft, y: e.clientY + box.scrollTop }
          box.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (start) e.currentTarget.scrollTo(start.x - e.clientX, start.y - e.clientY)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        tabIndex={scale > 1 ? 0 : -1}
        role="region"
        aria-label="查驗平面圖"
      >
        <div className="pu-drawing" style={{ width: scale * 100 + '%' }}>
          <Drawing current={x.id} />
          {s.items.map((i) => {
            const p = spots[i.id]
            return (
              <button
                key={i.id}
                className="pu-pin"
                data-tone={tone(i)}
                aria-pressed={x.id === i.id}
                style={{ left: (p.x / 840) * 100 + '%', top: (p.y / 600) * 100 + '%' }}
                onClick={() => select(i.id)}
                aria-label={serial(i.id) + ' ' + p.room + ' ' + status(i, s.day)}
              >
                {i.id === 3 && i.status === '待登記' ? <Plus size={19} /> : serial(i.id).slice(-2)}
              </button>
            )
          })}
        </div>
      </div>
      <div className="pu-legend">
        {[
          ['stop', '阻擋交屋'],
          ['review', '待複驗'],
          ['open', '待改善'],
          ['ok', '已通過'],
          ['new', '待登記'],
        ].map(([k, t]) => (
          <span key={k} data-tone={k}>
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}
