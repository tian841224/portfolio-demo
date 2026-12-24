const graphite = '#171712'
const paper = '#f7f2e6'

function Orbit({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <path fill={a} d="M0 0h560v644H0z" />
      <circle cx="514" cy="59" r="21" fill={b} />
      <g fill="none" strokeWidth="31">
        {[46, 88, 130, 172, 214, 256].map(r => (
          <g key={r}>
            <path d={`M${280 - r} 426a${r} ${r} 0 0 1 ${2 * r} 0`} stroke={paper} />
            <path d={`M${168 - r} 426a${r} ${r} 0 0 0 ${2 * r} 0`} stroke={b} />
          </g>
        ))}
      </g>
      <path d="M318 426h242v218H318z" fill={b} />
      {[46, 88, 130, 172, 214, 256].map(r =>
        <path key={r} d={`M${330 + r} 426a${r} ${r} 0 0 1 -${r} ${r}`} fill="none" strokeWidth="31" stroke={graphite} />
      )}
    </g>
  )
}

function Wave({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <path fill={paper} d="M0 0h560v644H0z" />
      {Array.from({length: 22}, (_, i) => (
        <path key={i} d={`M-60 ${200 + i * 27} C 145 ${i * 48 - 40} 335 ${725 - i * 15} 630 ${55 + i * 30}`}
          fill="none" stroke={i % 2 ? a : b} strokeWidth={18} />
      ))}
      <circle cx="471" cy="243" r="74" fill={graphite} />
    </g>
  )
}

function Type({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <path fill={a} d="M0 0h560v644H0z" />
      <g fontWeight="900" fill={b}>
        {[0, 1, 2, 3].map(i => (
          <text key={i} x={i % 2 ? -273 : -46} y={170 + i * 186} fontSize="272" letterSpacing="-23">AaBbCc</text>
        ))}
      </g>
    </g>
  )
}

const prints = [
  { Art: Orbit, title: 'Orbit', ink: paper },
  { Art: Wave, title: 'Wave', ink: graphite },
  { Art: Type, title: 'Type', ink: graphite },
]

export default function Print({ lesson, a, b }: { lesson: number; a: string; b: string }) {
  const { Art, title, ink } = prints[lesson]
  return (
    <svg className="hue-print" viewBox="0 0 560 698" role="img" aria-label={title + ' 配色練習海報'}>
      <Art a={a} b={b} />
      {lesson !== 2 && <text x="15" y="125" fill={ink} fontSize="148" fontWeight="900" letterSpacing="-12">{title}</text>}
      <rect y="644" width="560" height="54" fill={paper} />
      <g fill={graphite} fontSize="16" fontWeight="800">
        <text x="22" y="677">HUE®</text>
        <text x="184" y="677">Colour Studies</text>
        <text x="538" y="677" textAnchor="end">N° 0{lesson + 1} — {title}</text>
      </g>
    </svg>
  )
}
