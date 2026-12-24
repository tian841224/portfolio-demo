import {
  BatteryCharging,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Fan,
  Moon,
  PlugZap,
  Sun,
  Sunset,
  UtilityPole,
} from 'lucide-react'
import { chargeStart, clockLabel, needs, devices, type Device, type Reading, type Settings } from './energy'
import sunlight from './day.webp'
import sunset from './dusk.webp'
import moonlight from './night.webp'

export const names = {
  solar: '屋頂太陽能',
  pump: '冷氣',
  home: '室內家電',
  ev: '電動車',
  battery: '儲能電池',
  grid: '市電',
}
export const icons = { solar: Sun, pump: Fan, home: PlugZap, ev: CarFront, battery: BatteryCharging, grid: UtilityPole }
export const kw = (n: number) => (Math.abs(n) / 1000).toFixed(2)
export const time = clockLabel
export const phaseAt = (hour: number) => {
  const h = hour % 24
  return h < 6 || h >= 19 ? 'night' : h < 8 || h >= 17 ? 'dusk' : 'day'
}

const routes = {
  solar: [923, 140, 'M923 140 V596 Q923 612 902 625 L700 675'],
  pump: [260, 577, 'M260 577 V623 Q260 638 294 639 L700 675'],
  home: [625, 355, 'M625 355 V614 Q625 643 700 675'],
  ev: [1255, 727, 'M1255 727 L700 675'],
  battery: [1007, 521, 'M1007 521 V640 Q1007 652 986 654 L700 675'],
  grid: [497, 838, 'M497 838 L700 675'],
} as const

export function House({
  now,
  selected,
  select,
}: {
  now: Reading
  selected: Device | null
  select: (id: Device) => void
}) {
  const labels = {
    ...names,
    solar: '太陽能',
    ev: now.ev ? '車位充電' : '電動車',
    grid: now.grid === 0 ? '市電' : now.grid > 0 ? '買電' : '賣電',
    battery: now.battery === 0 ? '電池' : now.battery > 0 ? '電池充電' : '電池供電',
  }
  return (
    <section className="fl-scene" aria-label="點選家裡的設備調整用電">
      <img src={sunlight} alt="屋頂裝有太陽能板，左側是冷氣室外機，右側有電池與車位" />
      <img className="fl-sunset" src={sunset} alt="" />
      <img className="fl-moon" src={moonlight} alt="" />
      <svg viewBox="0 0 1536 1024" aria-hidden="true" fill="none" strokeLinecap="round">
        {devices.map((id) => {
          const inward = id === 'solar' || (id === 'grid' && now.grid > 0) || (id === 'battery' && now.battery < 0)
          return (
            now[id] !== 0 && (
              <g key={id}>
                <path d={routes[id][2]} className="fl-wire" stroke={inward ? '#ffcb63' : '#66dfef'} />
                <path
                  d={routes[id][2]}
                  className="fl-current"
                  style={{ animationDirection: inward ? 'normal' : 'reverse' }}
                />
              </g>
            )
          )
        })}
        <circle cx="700" cy="675" r="11" stroke="#095266" strokeWidth="5" fill="white" />
      </svg>
      {devices.map((id) => {
        const [x, y] = routes[id],
          Icon = icons[id]
        return (
          <button
            className="fl-pin"
            type="button"
            key={id}
            aria-pressed={selected === id}
            style={{ left: (x / 1536) * 100 + '%', top: (y / 1024) * 100 + '%' }}
            onClick={() => select(id)}
          >
            <Icon size={17} />
            <span>
              <b>{labels[id]}</b>
              <span>{kw(now[id])} kW</span>
            </span>
          </button>
        )
      })}
    </section>
  )
}

export function Clock({ hour, set, length }: { hour: number; set: (hour: number) => void; length: number }) {
  const Icon = { day: Sun, dusk: Sunset, night: Moon }[phaseAt(hour)]
  return (
    <div className="fl-clock">
      <button aria-label="上一小時" onClick={() => set((hour + length - 1) % length)}>
        <ChevronLeft size={17} />
      </button>
      <span>
        <Icon size={19} />
        {time(hour % 24)}
      </span>
      <button aria-label="下一小時" onClick={() => set((hour + 1) % length)}>
        <ChevronRight size={17} />
      </button>
    </div>
  )
}

export function Timeline({
  data,
  hour,
  settings,
  set,
}: {
  data: Reading[]
  hour: number
  settings: Settings
  set: (h: number) => void
}) {
  const offset = hour >= 24 ? 24 : 0
  const local = hour - offset
  const first = chargeStart(settings)
  const start = first === null ? null : Math.max(0, first - offset)
  const { achievable, car } = needs(settings)
  const end = first === null ? 0 : Math.min(24, first + achievable / car.power - offset)
  const rows = data.slice(offset, offset + 24)
  const left = (h: number) => (h / 23) * 100 + '%'
  const height = Math.max(9000, ...data.map((r) => r.load * 1.12))
  const y = (i: number, key: 'solar' | 'load') => 94 - (rows[i][key] * 100) / height
  function curve(key: 'solar' | 'load') {
    return rows
      .slice(1)
      .reduce(
        (path, _, i) =>
          path +
          ' C' +
          (i * 40 + 20) +
          ' ' +
          y(i, key) +
          ',' +
          (i * 40 + 20) +
          ' ' +
          y(i + 1, key) +
          ',' +
          (i + 1) * 40 +
          ' ' +
          y(i + 1, key),
        'M0 ' + y(0, key),
      )
  }
  return (
    <section className="fl-timeline" aria-label="24 小時用電與發電曲線">
      <div className="fl-legend">
        <span>
          <i />
          全屋用電 {kw(data[hour].load)} kW
        </span>
        <span>
          <i />
          太陽能 {kw(data[hour].solar)} kW
        </span>
        <span>
          <i />
          充電時段
        </span>
      </div>
      <div className="fl-chart">
        {start !== null && end > start && (
          <div
            className="fl-window"
            style={{ left: left(Math.max(0, start - 0.5)), right: left(Math.max(0, 23.5 - Math.max(0.75, end))) }}
          />
        )}
        <svg viewBox="0 0 920 100" preserveAspectRatio="none" aria-hidden="true">
          {(['solar', 'load'] as const).map((key) => (
            <g key={key} style={{ color: key === 'load' ? 'var(--load)' : 'var(--pv)' }}>
              <path d={curve(key) + ' V94H0Z'} fill="currentColor" opacity=".09" />
              <path
                d={curve(key)}
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>
        <div className="fl-marker" style={{ left: left(local) }} />
        {[0, 6, 12, 18, 23].map((i) => (
          <span key={i} style={{ left: left(i) }}>
            {time(i)}
          </span>
        ))}
        <input
          type="range"
          min="0"
          max="23"
          step="1"
          value={local}
          aria-label="模擬時刻"
          aria-valuetext={time(hour)}
          onChange={(e) => set(offset + Number(e.target.value))}
        />
      </div>
    </section>
  )
}
