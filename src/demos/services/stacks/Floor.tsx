import { branches, sections, type Branch } from './catalog'

export function Mark() {
  return (
    <svg viewBox="0 0 54 48" width="54" height="48" fill="currentColor" aria-hidden="true">
      <path d="M1 7q7-5 15-6v38Q8 40 1 45zm18 0q7-5 15-6v38q-8 1-15 6zm18 0q7-5 15-6v38q-8 1-15 6z" />
    </svg>
  )
}

const bays = [
  [66, 187],
  [66, 112],
  [66, 37],
  [310, 37],
  [310, 112],
  [310, 187],
]

function slot(bay: number, branch: Branch) {
  return branch ? (bay + 1) % 6 : bay
}
export function directions(bay: number, branch: Branch = 0) {
  const at = slot(bay, branch)
  const left = branch ? at >= 3 : at < 3
  return (
    (branch ? '從二樓梯廳直走，' : '從入口直走，') +
    (left ? '左' : '右') +
    '手邊第' +
    ['一', '二', '三', '三', '二', '一'][at] +
    '座書架'
  )
}

function Desks({ branch }: { branch: Branch }) {
  return (
    <>
      <g transform={branch ? 'translate(0 344) scale(1 -1)' : undefined}>
        {[35, 465].map((x) =>
          [65, 142, 218].map((y) => (
            <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ')'}>
              <circle cx="0" cy="-20" r="6" fill="#b2c9b9" />
              <circle cx="0" cy="20" r="6" fill="#b2c9b9" />
              <circle cx="0" cy="0" r="15" fill="#fdfbf2" stroke="#a4ada0" strokeWidth="1.5" />
            </g>
          )),
        )}
        {[30, 468, 193, 307].map((x, i) => (
          <g key={i} transform={'translate(' + x + ' ' + (i < 2 ? 285 : 307) + ')'}>
            <circle r="12" fill="#b7c9b1" />
            <path
              d="M0 0Q-18-16 0-19Q11-20 0 0Q18-17 18-3Q16 7 0 0Q17 6 7 16Q-8 20 0 0Q-11 16-16 4Q-17-6 0 0"
              fill="#567960"
            />
          </g>
        ))}
        <g fill="#fffdf6" stroke="#b8b8a5" strokeWidth="1.5">
          <rect x="64" y="266" width="102" height="40" rx="7" />
          <rect x="334" y="266" width="102" height="40" rx="7" />
        </g>
      </g>
      <g fill="#596759" textAnchor="middle" fontSize="15" fontWeight="600">
        <text x="115" y={branch ? 63 : 291}>
          服務台
        </text>
        <text x="385" y={branch ? 63 : 291}>
          自助借還
        </text>
        <text x="250" y={branch ? 27 : 326}>
          {branch ? '梯廳' : '入口'}
        </text>
      </g>
    </>
  )
}

export function Floor({ bay, select, branch = 0 }: { bay: number; select: (n: number) => void; branch?: Branch }) {
  const layout = bays.map((_, idx) => {
    const [x, y] = bays[slot(idx, branch)]
    return [x, branch ? 300 - y : y]
  })
  const [x, y] = layout[bay]
  const direction = x < 250 ? -1 : 1
  const bend = branch ? 14 : -14
  const entry = branch ? 50 : 294
  return (
    <div
      className="st-map"
      data-branch={branch}
      role="group"
      aria-label={branches[branch] + (branch ? '二樓' : '一樓') + '書架位置'}
    >
      <svg viewBox="0 0 500 344" aria-hidden="true">
        <rect x="4" y="4" width="492" height="331" rx="11" fill="#edede0" />
        <g transform={branch ? 'translate(0 344) scale(1 -1)' : undefined}>
          <path
            d="M218 334H13Q4 334 4 325V13Q4 4 13 4H487Q496 4 496 13V325Q496 334 487 334H282"
            fill="none"
            stroke="#a9af9f"
            strokeWidth="5"
          />
          <path d="M24 4H164M215 4H285M336 4h140M4 36v188m492-188v188" stroke="#fdfff7" strokeWidth="3" />
        </g>
        <Desks branch={branch} />
        <path
          key={branch + '-' + bay}
          d={
            'M250 ' +
            entry +
            'V' +
            (y + 22 - bend) +
            'q0 ' +
            bend +
            ' ' +
            14 * direction +
            ' ' +
            bend +
            'h' +
            35 * direction
          }
          className="st-route"
          pathLength="100"
          strokeDasharray="4 2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
        <circle cx="250" cy={entry} r="11" fill="currentColor" opacity=".15" />
        <circle cx="250" cy={entry} r="6" fill="currentColor" />
        <path
          fill="currentColor"
          transform={'translate(' + (250 + 51 * direction) + ' ' + (y + 22) + ') scale(' + direction + ' 1)'}
          d="M-8-8 5 0l-13 8z"
        />
      </svg>
      {layout.map(([x, y], idx) => (
        <button
          type="button"
          key={idx}
          aria-pressed={idx === bay}
          style={{ left: x / 5 + '%', top: y / 3.44 + '%' }}
          onClick={() => select(idx)}
          aria-label={sections[idx][0] + ' ' + sections[idx][1] + ' 書架'}
        >
          <b>{sections[idx][0]}</b>
          {sections[idx][1]}
        </button>
      ))}
    </div>
  )
}

export function Rack({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 52 65" width="44" height="55" aria-hidden="true">
      <path d="M2 65V1h48v64M2 16h48M2 31h48M2 46h48M2 61h48" stroke="currentColor" strokeWidth="2" fill="none" />
      {[1, 2, 3, 4].map((row) => (
        <g
          key={row}
          transform={'translate(6 ' + ((row - 1) * 15 + 4) + ')'}
          fill={row === level ? '#cb3c1a' : '#d4cfc4'}
        >
          <path d="M0 1h6v10H0zm7-1h4v11H7zm5 2h5v9h-5zm6-2h7v11h-7zm8 1h4v10h-4zm5 1 5-2 3 9-5 2z" />
        </g>
      ))}
    </svg>
  )
}
