import type { Layout } from './homes'

const coordinates = {
  east: [[132, 100], [121, 192], [285, 91], [304, 200]],
  west: [[265, 103], [286, 195], [97, 93], [84, 199]],
}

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

// The two plans share their plumbing core, with the larger west unit gaining a
// second bedroom in place of the study. Coordinates are local to this drawing.
export default function Plan({ layout, rooms, room, onSelect }: {
  layout: Layout
  rooms: string[]
  room: number
  onSelect: (room: number) => void
}) {
  const east = layout === 'east'
  return (
    <div className="hi-plan" role="group" aria-label="平面圖選擇空間">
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
            <rect x="82" y="184" width="50" height="26" />
            {[85, 111].flatMap(x => [172, 210].map(y => <rect key={x + '-' + y} x={x} y={y} width="17" height="12" rx="3" />))}
            <path d="M45 156h21v61h64v22H45z M46 178h20" />
            <rect x="73" y="221" width="19" height="13" rx="2"/>
            <circle cx="105" cy="227" r="5" /><circle cx="119" cy="227" r="5" />
            <path d="M205 186h16v19h-16zM202 210h52v27h-52zM202 210l52 27m-52 0 52-27" />
            <ellipse cx="239" cy="189" rx="7" ry="11" />
            <Bed x={east ? 267 : 258} y={52} />
            <path d="M216 30v82h22V30zM216 71h22" />
            {east ? (
              <>
                <rect x="272" y="216" width="78" height="20" />
                <rect x="308" y="198" width="18" height="18" rx="7" />
                <path d="M338 164h11v45h-11z" />
              </>
            ) : (
              <>
                <Bed x={266} y={183} single />
                <path d="M261 161h47v13h-47z" />
              </>
            )}
          </g>
          <g stroke="#413f38" fill="none" strokeLinejoin="miter">
            <path strokeWidth="5" d="M137 240H45V28H354V240H173" />
            <path strokeWidth="3.5" d="M212 27v88m0 29v11h142M198 155h14m12 0h40m-66 0v85m58-85v85m38-85h60"/>
            <path strokeWidth=".8" d="M173 240v-36a36 36 0 0 0-36 36M212 115h29a29 29 0 0 1-29 29M224 155v24a24 24 0 0 1-24-24M294 155v30a30 30 0 0 1-30-30" />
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
      {rooms.map((name, i) =>
        <button key={name} style={{ left: (coordinates[layout][i][0] / 400 * 100) + '%', top: (coordinates[layout][i][1] / 262 * 100) + '%' }}
          aria-pressed={room === i} onClick={() => onSelect(i)}>{name}</button>
      )}
    </div>
  )
}
