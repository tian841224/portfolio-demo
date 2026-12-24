import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { active, available, binById, bins, item, reserved, type Warehouse } from './warehouse'

function place(id: string) {
  const row = 'ABCD'.indexOf(id[0]),
    col = Number(id.at(-1)) - 1
  return [298 + col * 127 - row * 68, 86 + col * 44 + row * 68]
}
function Crate({ x, y, blue }: { x: number; y: number; blue: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M0 0v-18l28 9v19z" fill={blue ? '#7b9ccc' : '#d3af7f'} />
      <path d="M28 10V-9l24-17v18z" fill={blue ? '#5276ab' : '#ac865f'} />
      <path d="M0-18l24-17 28 9-24 17z" fill={blue ? '#acc3e3' : '#e9cca9'} />
      <path d="M12 4v-18l24-17 4 1-24 18V5z" fill={blue ? '#dae5f4' : '#f5dfb0'} />
      <path d="M3-13l7 2v5l-7-2z" fill="#fff" />
    </g>
  )
}
function Bay({
  id,
  qty,
  focus,
  hot,
  locked,
}: {
  id: string
  qty: number
  focus: boolean
  hot: boolean
  locked: boolean
}) {
  const [x, y] = place(id)
  const steel = focus ? '#103bb7' : hot ? '#41669b' : '#74889b'
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-59-17L53 21l53-38-112-38z" fill="#46668c" opacity=".17" transform="translate(6 6)" />
      <path d="M-52-18L53 18V-35L-52-71Z" fill={focus ? '#c7d6ff' : '#dde5eb'} />
      <path d="M-52-18L53 18l38-28-104-36Z" fill="#a6b5c0" />
      <path d="M53 18v-53l38-27v52z" fill="#abbcce" />
      <path d="M53-35l38-27-105-36-38 27z" fill={focus ? '#b6d2ff' : '#dae5ef'} />
      <path
        d="M-52-71L53-35l38-27-105-36zM-14-98v55M91-62v53L53 18"
        fill="none"
        stroke={steel}
        strokeWidth={3}
      />
      {qty > 0 &&
        Array.from({ length: Math.min(3, qty) }).map((_, n) => (
          <Crate key={n} x={-47 + n * 32} y={-19 + n * 11} blue={id[0] === 'C'} />
        ))}
      <path d="M-52-44L53-8l38-28-104-36Z" fill={focus ? '#90aadd' : '#a4b8cc'} />
      {qty > 3 &&
        Array.from({ length: Math.min(3, qty - 3) }).map((_, n) => (
          <Crate key={n} x={-47 + n * 32} y={-46 + n * 11} blue={id[0] === 'A' || id[0] === 'D'} />
        ))}
      <path
        d="M-52-72L53-36M-52-44L53-8l38-28M-52-17L53 19"
        fill="none"
        stroke={focus ? '#205ae7' : locked ? '#ae5025' : '#9babb8'}
        strokeWidth={5}
      />
      <path
        d="M-52-73v59M0-55V4M53-37v59M53 18l38-80M53-35L91-10"
        fill="none"
        stroke={steel}
        strokeWidth={3}
      />
    </g>
  )
}
export function Rack({
  s,
  focus,
  route,
  onSelect,
  inspect,
  blind = false,
  mode = 'shelf',
}: {
  s: Warehouse
  focus?: string
  route?: string[]
  onSelect?: (id: string) => void
  inspect?: (sku: string) => void
  blind?: boolean
  mode?: 'shelf' | 'in' | 'out'
}) {
  const [marked, mark] = useState<string>()
  const selected = marked ?? focus
  const b = selected ? binById(selected) : undefined
  const trail = route ?? (focus ? [focus] : [])
  const path = trail.map((id) => {
    const [x, y] = place(id)
    return x - 12 + ',' + (y + 16)
  })
  const points = [
    ...(mode === 'in' ? ['144,126'] : []),
    ...path,
    ...(mode === 'out' ? ['573,312'] : []),
  ].join(' ')
  return (
    <section className="ln-map" aria-label="觀音倉儲位圖">
      <div className="ln-plane">
        <svg viewBox="0 0 685 454" aria-hidden="true" className="ln-iso">
          <defs>
            <pattern id="lane-grid" width="55" height="38" patternUnits="userSpaceOnUse">
              <path d="M0 0L55 38M55 0L0 38" fill="none" stroke="#d9e3ed" strokeWidth=".7" />
            </pattern>
          </defs>
          <rect width="685" height="454" fill="url(#lane-grid)" />
          <g transform="translate(0 21)">
            <path d="M36 282L345 -7L670 118L397 391Z" fill="#e3eaf1" stroke="#bccddb" strokeWidth="2" />
            <g fontSize={15} fontWeight={700} fill="#667789">
              <path
                d="M63 125l86 31 47-45-87-31Z"
                fill="#cbdaea"
                stroke="#90aaca"
                strokeDasharray="6 4"
              />
              <path
                d="M500 306l103 38 56-51-104-38Z"
                fill="#cbdaea"
                stroke="#90aaca"
                strokeDasharray="6 4"
              />
              <text x="129" y="117" transform="rotate(20 129 117)" textAnchor="middle">
                收貨區
              </text>
              <text x="576" y="303" transform="rotate(20 576 303)" textAnchor="middle">
                包裝區
              </text>
            </g>
            {bins.map((b) => (
              <Bay
                key={b.id}
                id={b.id}
                qty={blind || active(s, b.id) ? 4 : s.shelf[b.id]}
                focus={b.id === focus}
                hot={trail.includes(b.id)}
                locked={!!active(s, b.id)}
              />
            ))}
            {path.length > 0 && (
              <g fill="none" strokeLinejoin="round">
                <polyline points={points} stroke="white" strokeWidth="7" />
                <polyline
                  points={points}
                  stroke="#1546c9"
                  strokeWidth="4"
                  strokeDasharray="10 5"
                  className="ln-way"
                />
              </g>
            )}
          </g>
        </svg>
        {bins.map(({ id }) => {
          const [x, y] = place(id)
          return (
            <button
              key={id}
              className={
                'ln-pin ' +
                (id === focus
                  ? 'ln-target'
                  : active(s, id)
                    ? 'ln-blocked'
                    : trail.includes(id)
                      ? 'ln-route'
                      : '')
              }
              aria-pressed={id === selected}
              aria-label={id + ' 儲位'}
              style={{ left: (x - 10) / 6.85 + '%', top: (y + 34) / 4.54 + '%' }}
              onClick={() => (onSelect ? onSelect(id) : mark(id === marked ? undefined : id))}
            >
              {id}
            </button>
          )
        })}
        <div className="ln-map-key">
          <b>G2</b>{' '}
          <span>
            常溫庫
            <br />A – D 區
          </span>
        </div>
      </div>
      <div className="ln-map-line">
        {b ? (
          <>
            <b>{b.id}</b>
            <span>
              {item(b.sku).name}
              {blind || active(s, b.id)
                ? ' · 盤點中'
                : ' · 架上 ' +
                  s.shelf[b.id] +
                  ' · 預留 ' +
                  reserved(s, b.id) +
                  ' · 可用 ' +
                  available(s, b.id)}
            </span>
            {inspect && (
              <button onClick={() => inspect(b.sku)}>
                履歷
                <ArrowRight size={14} />
              </button>
            )}
          </>
        ) : (
          <span>{onSelect ? '選擇儲位，查看可用的盤點作業。' : '點選儲位代碼查看品項與庫存。'}</span>
        )}
      </div>
    </section>
  )
}
