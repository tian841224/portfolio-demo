import { useRef, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, BatteryCharging, CarFront, ChevronLeft, ChevronRight, Fan, House, Moon, PlugZap, RotateCcw, Sun, Sunset, UtilityPole } from 'lucide-react'
import { capacity, choices, day, devices, initial, sell, totals, type Device, type Reading, type Settings } from './energy'
import '@fontsource-variable/manrope'
import sunlight from './day.webp'
import sunset from './dusk.webp'
import moonlight from './night.webp'
import './flux.css'

const names = { solar: '太陽能', pump: '空調熱泵', home: '室內家電', ev: '電動車', battery: '儲能電池', grid: '市電' }
const icons = { solar: Sun, pump: Fan, home: PlugZap, ev: CarFront, battery: BatteryCharging, grid: UtilityPole }
const routes = {
  solar: [923, 140, 'M923 140 V596 Q923 612 902 625 L700 675'],
  pump: [277, 563, 'M277 563 V623 Q277 638 294 639 L700 675'],
  home: [671, 411, 'M671 411 V614 Q671 643 700 675'],
  ev: [1235, 696, 'M1235 696 L700 675'],
  battery: [1007, 531, 'M1007 531 V640 Q1007 652 986 654 L700 675'],
  grid: [497, 811, 'M497 811 L700 675'],
} as const
const typical = totals(day(initial))
const kw = (power: number) => (Math.abs(power) / 1000).toFixed(2)
const time = (hour: number) => String(hour).padStart(2, '0') + ':00'
const level = (r: Reading) => Math.round(r.stored * 100 / capacity) + '%'
const phaseAt = (h: number) => h < 6 || h >= 19 ? 'night' : h < 8 || h >= 17 ? 'dusk' : 'day'

type Selection = {
  selected: Device | null
  select: (device: Device) => void
  now: Reading
}

function Model({ selected, select, now }: Selection) {
  return (
    <section className="fl-scene" aria-label="點選模型上的設備調整設定">
      <img src={sunlight} alt="配有屋頂太陽能、熱泵與充電車位的微電網住宅模型" />
      <img className="fl-sunset" src={sunset} alt="" />
      <img className="fl-moon" src={moonlight} alt="" />
      <svg viewBox="0 0 1536 1024" aria-hidden="true" fill="none" strokeLinecap="round">
        {devices.map(id => {
          const inward = id === 'solar' || (id === 'grid' && now.grid > 0) || (id === 'battery' && now.battery < 0)
          return now[id] !== 0 && (
            <g key={id} stroke={id === 'solar' ? '#fff8ad' : id === 'grid' ? '#c9d7ff' : '#94ffeb'}>
              <path d={routes[id][2]} className="fl-wire" />
              <path d={routes[id][2]} className="fl-current" style={{ animationDirection: inward ? 'normal' : 'reverse' }} />
            </g>
          )
        })}
        <circle cx="700" cy="675" r="12" stroke="#a5ffff" strokeWidth="6" fill="#fff" />
      </svg>
      {devices.map(id => {
        const [x, y] = routes[id]
        const Icon = icons[id]
        return (
          <button key={id} className="fl-pin" aria-pressed={selected === id} data-active={!!now[id]}
            style={{ left: x / 1536 * 100 + '%', top: y / 1024 * 100 + '%' }}
            aria-label={'調整' + names[id]} title={names[id] + ' ' + kw(now[id]) + ' kW'} onClick={() => select(id)}>
            <Icon />
          </button>
        )
      })}
    </section>
  )
}

function Direction({ device, now }: { device: Device; now: Reading }) {
  if (device === 'grid') return now.grid === 0 ? '平衡' : now.grid > 0 ? <><ArrowDownLeft />購電</> : <><ArrowUpRight />售電</>
  if (device === 'battery') return now.battery === 0 ? '待機' : now.battery > 0 ? '充電' : '放電'
  return null
}

function Readings({ now, selected, select, settings }: Selection & { settings: Settings }) {
  const list = useRef<HTMLDivElement>(null)
  function pick(id: Device) {
    select(id)
    const panel = list.current?.nextElementSibling
    if (panel && panel.getBoundingClientRect().top < 40) panel.scrollIntoView?.({ block: 'center' })
  }
  return (
    <div ref={list} className="fl-list">
      {devices.map(id => {
        const Icon = icons[id]
        return (
          <button key={id} aria-pressed={id === selected} onClick={() => pick(id)}>
            <Icon />
            <span>{names[id]}<small>{id === 'battery' ? level(now) : id === 'grid' ? '' : choices[id][settings[id]]}</small></span>
            <small><Direction device={id} now={now} /></small>
            <b>{kw(now[id])}</b><span>kW</span>
          </button>
        )
      })}
    </div>
  )
}

function Control({ current, settings, change, now }: {
  current: Device; settings: Settings; change: (settings: Settings) => void; now: Reading
}) {
  const hints = {
    solar: '屋頂光電依日照發電，多餘電力可儲存或售回。',
    home: '節能降低 25% 用電，待機保留 0.16 kW 常駐負載。',
    pump: '節能模式下，熱泵每小時用電減少 30%。',
    battery: '容量 15 度，至少保留 10%。尖峰時段 16–22 時。',
    ev: '日間 11–15 時、夜間 01–05 時，每次充入 12 度。',
    grid: '每度購電 NT$ ' + now.price + '，售電 NT$ ' + sell + '。尖峰 16–22 時。',
  }
  return (
    <section className="fl-control">
      <h2>{names[current]}<b>{kw(now[current])} kW</b></h2>
      <div role="group" aria-label={names[current] + '模式'}>
        {choices[current].map((name, i) => (
          <button key={name} aria-pressed={settings[current] === i}
            onClick={() => change({ ...settings, [current]: i })}>{name}</button>
        ))}
      </div>
      <p>{hints[current]}</p>
    </section>
  )
}

function Comparison({ summary }: { summary: typeof typical }) {
  const delta = typical.cost - summary.cost
  const names = { load: '全屋用電', solar: '太陽能', bought: '購電', sold: '售電', cost: '淨支出' }
  return (
    <div className="fl-compare">
      <div className="fl-reading">
        <span>{Math.abs(delta) < .005 ? '與原設定相同' : delta > 0 ? '一天省下' : '一天增加'}</span>
        <strong>{Math.abs(delta).toFixed(2)} <small>NT$</small></strong>
      </div>
      <table>
        <thead><tr><th>全日估算</th><th>原設定</th><th>目前</th></tr></thead>
        <tbody>
          {(Object.keys(names) as (keyof typeof names)[]).map(key => (
            <tr key={key}><th>{names[key]} <small>{key === 'cost' ? 'NT$' : '度'}</small></th>
              <td>{key === 'cost' ? typical.cost.toFixed(2) : kw(typical[key])}</td>
              <td>{key === 'cost' ? summary.cost.toFixed(2) : kw(summary[key])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>淨支出為購電費扣除售電收入。每種模式套用全日，兩組皆從 40% 電量開始。</p>
    </div>
  )
}

function Timeline({ data, now, set }: { data: Reading[]; now: Reading; set: (h: number) => void }) {
  const { hour } = now
  const Icon = { day: Sun, dusk: Sunset, night: Moon }[phaseAt(hour)]
  function curve(key: 'load' | 'solar') {
    const y = (i: number) => 94 - data[i][key] / 90
    return data.slice(1).reduce((path, _, i) =>
      path + ' C' + (i * 40 + 20) + ' ' + y(i) + ',' + (i * 40 + 20) + ' ' + y(i + 1) + ',' + (i + 1) * 40 + ' ' + y(i + 1), 'M0 ' + y(0))
  }
  return (
    <section className="fl-timeline" aria-label="24 小時用電與發電曲線">
      <div className="fl-clock">
        <div><Icon />{time(hour)}
          <button aria-label="上一小時" onClick={() => set((hour + 23) % 24)}><ChevronLeft /></button>
          <button aria-label="下一小時" onClick={() => set((hour + 1) % 24)}><ChevronRight /></button>
        </div>
        <div><i />用電 {kw(now.load)}<i />光電 {kw(now.solar)} kW</div>
      </div>
      <div className="fl-chart">
        <svg viewBox="0 0 920 100" preserveAspectRatio="none" aria-hidden="true">
          {(['solar', 'load'] as const).map(key => (
            <g key={key} style={{ color: key === 'load' ? 'var(--load)' : 'var(--pv)' }}>
              <path d={curve(key) + ' V94H0Z'} fill="currentColor" opacity=".1" />
              <path d={curve(key)} stroke="currentColor" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        <div className="fl-marker" style={{ left: hour / 23 * 100 + '%' }} />
        <input type="range" min="0" max="23" step="1" value={hour} aria-label="模擬時刻" aria-valuetext={time(hour)}
          onChange={e => set(Number(e.target.value))} />
        {[0, 6, 12, 18, 23].map(i => <span key={i} style={{ left: i / 23 * 100 + '%' }}>{time(i)}</span>)}
      </div>
    </section>
  )
}

export default function Flux() {
  const [hour, setHour] = useState(12)
  const [current, setCurrent] = useState<Device>('ev')
  const [compare, setCompare] = useState(false)
  const [settings, setSettings] = useState(initial)
  const readings = day(settings)
  const now = readings[hour]
  const selection = {
    now, selected: compare ? null : current,
    select: (key: Device) => { setCurrent(key); setCompare(false) },
  }
  function reset() {
    setHour(12)
    setSettings(initial)
    setCurrent('ev')
    setCompare(false)
  }
  return (
    <div className="flux" data-phase={phaseAt(hour)}>
      <div className="fl-wrap">
        <header>
          <h1><svg viewBox="0 0 35 34" aria-hidden="true" fill="currentColor">
            <path d="M0 34 12 0h23l-2.8 7.8H17.4L8.2 34zM16 34l8-22h7.5l-8 22z" />
          </svg>Flux <span>電境</span></h1>
          <span>住宅微電網・展示版</span>
          <button aria-pressed={compare} onClick={() => setCompare(!compare)}>
            <House size={17} />{compare ? '設備控制' : '全日比較'}
          </button>
          <button onClick={reset}><RotateCcw size={16} />重設</button>
        </header>
        <main>
          <Model {...selection} />
          <aside>
            {compare ? <Comparison summary={totals(readings)} /> : (
              <>
                <div className="fl-reading">
                  <span>全屋用電</span>
                  <strong>{kw(now.load)} <small>kW</small></strong>
                  <span>本時段{now.cost < 0 ? '收入' : '支出'} NT$ {Math.abs(now.cost).toFixed(2)}</span>
                </div>
                <Readings {...selection} settings={settings} />
                <Control current={current} settings={settings} change={setSettings} now={now} />
              </>
            )}
          </aside>
          <Timeline data={readings} now={now} set={setHour} />
        </main>
      </div>
    </div>
  )
}
