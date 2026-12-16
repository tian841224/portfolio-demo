import { useId, useState } from 'react'
import { money } from '../../../features/pos.ts'
import type { Ctx } from './BackOffice.tsx'
import { firstHour } from './data.ts'

// A horizontal tangent at every turning point keeps the line within the recorded values.
function curve(values: number[], ceiling: number) {
  const y = values.map(v => 100 - v / ceiling * 100)
  const step = 100 / (values.length - 1)
  const slopes = y.map((v, i) => {
    const left = v - y[i - 1], right = y[i + 1] - v
    if (!i) return right
    if (i === y.length - 1) return left
    return left * right > 0 ? 2 * left * right / (left + right) : 0
  })
  return y.reduce((path, v, i) => i === 0 ? 'M0 ' + v :
    path + ' C' + step * (i - 2 / 3) + ' ' + (y[i - 1] + slopes[i - 1] / 3)
    + ' ' + step * (i - 1 / 3) + ' ' + (v - slopes[i] / 3) + ' ' + i * step + ' ' + v, '')
}

export function RevenueChart({ c }: { c: Ctx }) {
  const [week, setWeek] = useState(false)
  const [point, setPoint] = useState<number | null>(null)
  const [compare, setCompare] = useState(true)
  const id = useId()
  const series = week ? c.days.slice(-7).map(d => d[1]) : c.hours
  const prior = week ? c.days.slice(-14, -7).map(d => d[1]) : c.seed.prior.hours
  const labels = week ? c.days.slice(-7).map(d => d[0].slice(5)) : series.map((_, i) => String(i + firstHour) + ':00')
  const period = week ? '近 7 日' : '今日'
  const previous = week ? '前 7 日' : '昨日'
  const max = Math.max(...series, ...(compare ? prior : []), 1)
  const unit = max > 12000 ? 2500 : 500
  const ceiling = Math.ceil(max / (unit * 4)) * unit * 4
  const peak = series.indexOf(Math.max(...series))
  const active = point ?? peak
  const x = (index: number) => index * 100 / (series.length - 1)
  const y = (amount: number) => (1 - amount / ceiling) * 100
  const line = curve(series, ceiling)

  return <section className="adm-card bo-trend" aria-labelledby="trend-title">
    <header className="bo-card-head">
      <h2 id="trend-title">營業額趨勢</h2>
      <div className="bo-switch" role="group" aria-label="趨勢期間">
        {['今日', '近 7 日'].map((name, i) => <button key={name} aria-pressed={week === !!i}
          onClick={() => { setWeek(!!i); setPoint(null) }}>{name}</button>)}
      </div>
    </header>
    <div className="bo-key">
      <span>{period}</span>
      <button aria-pressed={compare} onClick={() => setCompare(!compare)} title={'切換' + previous + '比較線'}>{previous}</button>
    </div>
    <div className="bo-plot" onPointerLeave={() => setPoint(null)}>
      {[4, 3, 2, 1, 0].map(n => <div key={n} className="bo-grid-line" style={{top: (4 - n) * 25 + '%'}}>
        <span>{(ceiling * n / 4).toLocaleString('zh-TW')}</span>
      </div>)}
      <svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".18"/>
          <stop offset="1" stopColor="currentColor" stopOpacity=".012"/>
        </linearGradient></defs>
        <path d={line + ' L100 100H0Z'} fill={'url(#' + id + ')'}/>
        {compare && <path d={curve(prior, ceiling)} fill="none" stroke="#a9b1bf" strokeWidth="1.9" strokeDasharray="5 5" vectorEffect="non-scaling-stroke"/>}
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2.8" vectorEffect="non-scaling-stroke" strokeLinecap="round"/>
      </svg>
      <div className="bo-guide" style={{left: x(active) + '%', top: y(series[active]) + '%'}} />
      <div className={'bo-tip' + (point === null ? ' bo-peak' : '')}
        style={{left: 'clamp(34px,' + x(active) + '%,100% - 40px)', top: y(series[active]) + '%'}}>
        {point !== null && <span>{week ? labels[active] : c.slot(active)}</span>}
        <b>{money(series[active])}</b>
        {point !== null && compare && <span>{previous} {money(prior[active])}</span>}
      </div>
      {series.map((v, i) => <button key={i} className="bo-point" style={{ left: x(i) + '%', width: x(1) + '%' }}
        aria-label={(week ? labels[i] : c.slot(i)) + ' ' + money(v) + (compare ? '，' + previous + ' ' + money(prior[i]) : '')}
        onFocus={() => setPoint(i)} onBlur={() => setPoint(null)} onPointerEnter={() => setPoint(i)} onClick={() => setPoint(i)}
        onKeyDown={e => { if (e.key === 'Escape') setPoint(null) }}>
        <span>{labels[i]}</span>
      </button>)}
    </div>
  </section>
}
