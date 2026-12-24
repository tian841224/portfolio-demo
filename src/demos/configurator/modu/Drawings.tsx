import { get, finishes, types, ids } from './cabinet'
import { analyse, clearance, type Design } from './planner'

function Dim({
  x,
  y,
  size,
  title,
  vertical = false,
  bad = false,
}: {
  x: number
  y: number
  size: number
  title: string
  vertical?: boolean
  bad?: boolean
}) {
  const color = bad ? '#af3728' : '#333531'
  const width = title.length * 9 + 18
  return (
    <g transform={`translate(${x} ${y}) rotate(${vertical ? -90 : 0})`}>
      <path d={`M0 0H${size} M0 -7v14 m${size} -14v14`} stroke={color} fill="none" strokeWidth={1.4} />
      <rect x={(size - width) / 2} y="-13" width={width} height="26" fill="#f4f4ef" />
      <text x={size / 2} y="6" textAnchor="middle" fill={color} fontSize={17} fontWeight={600}>
        {title}
      </text>
    </g>
  )
}
export function Drawing({
  design,
  plan,
  choose,
  active,
}: {
  design: Design
  plan: boolean
  choose?: (id: string) => void
  active?: string
}) {
  const { c, space: s } = design
  const { width, h, extension, gaps } = analyse(design)
  const totalWidth = Math.max(s.wall, width)
  const totalHeight = plan ? Math.max(s.depth, c.depth + extension + s.aisle) : Math.max(s.ceiling, h)
  const factor = Math.min(478 / totalWidth, 295 / totalHeight)
  const w = width * factor
  const left = 333 - w / 2
  const wallLeft = 333 - (s.wall * factor) / 2
  const sw = s.wall * factor
  const ch = (plan ? c.depth : h) * factor
  const sh = (plan ? s.depth : s.ceiling) * factor
  const base = 371
  const y = plan ? 62 : base - ch
  const top = plan ? 62 : base - sh
  const wide = gaps[0].margin < 0
  const tall = gaps[plan ? 2 : 1].margin < 0
  const exterior = 333 + (totalWidth * factor) / 2
  const free = plan ? s.depth - c.depth - extension : s.ceiling - h
  const keys = ids(c)
  return (
    <svg
      className="mo-drawing"
      role="img"
      aria-label={plan ? '俯視圖，含開啟深度與通道' : '正立面圖，含櫃高與牆面尺寸'}
      viewBox="0 0 680 465"
    >
      <defs>
        <pattern id="mo-groove" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke="#acafa9" />
        </pattern>
      </defs>
      <g fill="#fcfcfa" stroke="#b9bdb5">
        <rect x={wallLeft} y={top} width={sw} height={sh} />
        <path
          d={`M${wallLeft - 6} ${top + sh}v-${sh + 6}h${sw + 12}v${sh + 6}`}
          fill="none"
          strokeWidth={7}
        />
        <rect x={wallLeft - 10} y={top + sh} width={sw + 20} height={10} fill="url(#mo-groove)" />
      </g>
      {plan && (
        <rect
          x={wallLeft}
          y={top + Math.max(0, sh - s.aisle * factor)}
          width={sw}
          height={Math.min(sh, s.aisle * factor)}
          fill={tall ? '#f9dece' : '#e2ebe3'}
        />
      )}
      {keys.map((id) => {
        const col = id.charCodeAt(0) - 65
        const row = Number(id[1])
        const x = left + col * c.width * factor
        const cell = get(c, id)
        const boxHeight = plan ? ch : 37 * factor
        const boxWidth = c.width * factor
        const cy = plan ? y : base - (10 + 37 * row) * factor
        const open = clearance(c, id)
        const max = Math.max(...keys.filter((i) => i[0] === id[0]).map((i) => clearance(c, i)))
        const name = id + ' ' + types[cell.type].name
        if (plan && row > 1) return null
        const selected = plan ? id[0] === active?.[0] : id === active
        return (
          <g
            key={id}
            transform={`translate(${x} ${cy})`}
            onClick={() => choose?.(id)}
            style={{ cursor: choose ? 'pointer' : 'default' }}
          >
            <title>{name}</title>
            {plan && max > 0 && (
              <rect
                y={ch}
                width={boxWidth}
                height={max * factor}
                fill={s.depth - c.depth - s.aisle < max ? '#c9433730' : '#214cb612'}
                stroke={s.depth - c.depth - s.aisle < max ? '#ae3424' : '#204ba9'}
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            )}
            <rect
              width={boxWidth}
              height={boxHeight}
              fill={plan ? '#dedbd1' : finishes[cell.finish].hex}
              stroke="#fff"
              strokeWidth="2"
            />
            {!plan && cell.type !== 0 && (
              <path
                d={
                  open && cell.type === 2
                    ? `M2 ${boxHeight - 2}L${boxWidth / 2} 2L${boxWidth - 2} ${boxHeight - 2}`
                    : `M0 ${boxHeight / 2}h${boxWidth}`
                }
                fill="none"
                stroke="#fff"
                strokeDasharray={cell.type === 2 ? '4 3' : '0'}
              />
            )}
            {selected && (
              <rect
                x={2}
                y={2}
                width={boxWidth - 4}
                height={boxHeight - 4}
                fill="none"
                stroke="#141622"
                strokeWidth={2.5}
              />
            )}
            <text
              x={boxWidth / 2}
              y={boxHeight / 2 + 5}
              fill={plan || cell.finish === 3 || cell.finish === 4 ? '#171916' : 'white'}
              textAnchor="middle"
              fontSize={Math.min(16, boxHeight * 0.64)}
              fontWeight="600"
            >
              {plan ? id[0] : id}
            </text>
          </g>
        )
      })}
      {!plan &&
        Array.from({ length: c.columns + 1 }, (_, i) => (
          <rect
            key={i}
            x={left + c.width * factor * i - 1.5}
            y={base - 10 * factor}
            width={3}
            height={10 * factor}
            fill="#45463f"
          />
        ))}
      <Dim x={wallLeft} y={top - 32} size={sw} title={s.wall + ' cm'} bad={wide} />
      <Dim
        x={wallLeft - 38}
        y={top + sh}
        size={sh}
        title={(plan ? s.depth : s.ceiling) + ' cm'}
        vertical
        bad={tall}
      />
      <Dim
        x={left}
        y={plan ? Math.max(y + sh, y + ch + extension * factor) + 38 : 409}
        size={w}
        title={width + ' cm'}
      />
      <Dim x={exterior + 37} y={y + ch} size={ch} title={(plan ? c.depth : h) + ' cm'} vertical />
      <text
        x={333}
        y={453}
        fontSize={17}
        fontWeight={550}
        textAnchor="middle"
        fill={tall ? '#ae3424' : '#353631'}
      >
        {plan
          ? '最大伸出 ' +
            extension +
            ' cm　' +
            (free < 0 ? '超出牆前空間 ' : '開啟後通道 ') +
            Math.abs(free) +
            ' cm'
          : (s.wall < width ? '兩側各超出 ' : '兩側各餘 ') +
            Math.abs(s.wall - width) / 2 +
            ' cm　' +
            (free < 0 ? '高度超出 ' : '櫃頂餘高 ') +
            Math.abs(free) +
            ' cm'}
      </text>
    </svg>
  )
}
