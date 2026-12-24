import { cells, services, type Estate } from './model'
import { stock } from './parcels'

// Isometric cabinet front in a measured grid. Keep the slot number parallel to the front of each door.
export function Cabinet({ kind, selected }: { kind: number; selected: string }) {
  const columns = kind === 1 ? 2 : kind === 2 ? 3 : 4
  const rows = kind === 2 ? 1 : 2
  const w = kind === 2 ? 58 : kind === 1 ? 77 : 49,
    h = kind === 2 ? 110 : 60
  const width = w * columns,
    height = h * rows
  const chosen = cells(kind).indexOf(selected)
  return (
    <svg aria-hidden="true" className="ct-cabinet" viewBox="-26 -38 286 218" fill="none">
      <g transform={'translate(' + (204 - width) / 2 + ' 4)'}>
        <path d={'M-12 ' + (height + 41) + ' l45 -24 184 8 8 13 -31 13 z'} fill="#669faa" opacity=".22" />
        <g transform="skewY(6)">
          <path d={'M0 0 L38 -25 h' + width + ' l-38 25z'} fill="#effcfa" stroke="#559099" strokeWidth="1.1" />
          <path
            d={'M' + width + ' 0l38 -25v' + (height + 9) + 'l-38 25z'}
            fill="#59919b"
            stroke="#346872"
            strokeWidth="1.1"
          />
          <rect width={width} height={height + 10} rx="3" fill="#326372" stroke="#326372" />
          {cells(kind).map((name, k) => {
            const active = k === chosen,
              x = (k % columns) * w,
              y = Math.floor(k / columns) * h
            return (
              <g key={name} transform={'translate(' + x + ' ' + y + ')'}>
                <rect x="1" y="1" width={w - 2} height={h - 2} rx="2" fill={active ? '#da5537' : '#e6f2ed'} />
                <path d={'M4 4 h' + (w - 8)} stroke="#fff" opacity=".7" />
                <path d={'M4 ' + (h - 4) + ' h' + (w - 8)} stroke={active ? '#b23724' : '#9fc5c0'} opacity=".7" />
                <text
                  x={w / 2}
                  y={h / 2}
                  fill={active ? '#fff' : '#467980'}
                  textAnchor="middle"
                  fontSize={kind === 0 ? 12 : 17}
                  fontWeight="800"
                >
                  {name}
                </text>
                <rect
                  x={w / 2 - 7}
                  y={h / 2 + 7}
                  width="14"
                  height="3"
                  rx="1.5"
                  fill={active ? '#ffccae' : '#7ca9a9'}
                />
              </g>
            )
          })}
          {chosen >= 0 && (
            <g
              className="ct-key"
              key={selected}
              transform={
                'translate(' + ((chosen % columns) * w + w - 5) + ' ' + (Math.floor(chosen / columns) * h + 10) + ')'
              }
            >
              <circle r="12" fill="#fff" stroke="#b33921" strokeWidth="2" />
              <path d="M-5 0l4 4 7-8" stroke="#b33921" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8" />
            </g>
          )}
          <path d={'M' + (width + 9) + ' 0l20 -13m-20 19l20 -13m-20 19l20 -13'} stroke="#38717e" strokeWidth="2" />
        </g>
      </g>
    </svg>
  )
}

type SlotProps = { s: Estate; kind: number; value?: string; mode: 'browse' | 'free'; choose: (cell: string) => void }
export function Shelf({ s, kind, value, mode, choose }: SlotProps) {
  const group = services[kind]
  return (
    <fieldset className="ct-shelf">
      <legend>
        {group.zone} · {cells(kind).filter((cell) => !stock(s, cell)).length} 格可用
      </legend>
      <div data-type={kind}>
        {cells(kind).map((cell) => {
          const box = stock(s, cell)
          return (
            <button
              key={cell}
              onClick={() => choose(cell)}
              disabled={!!box && mode === 'free'}
              aria-pressed={value === cell}
              data-used={!!box}
            >
              <b>{cell}</b>
              <small>{box ? (mode === 'free' ? '使用中' : 'Q' + String(box.id).padStart(4, '0')) : '空格'}</small>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
