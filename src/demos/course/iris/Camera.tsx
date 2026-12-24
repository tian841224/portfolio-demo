import { useEffect, useState, useRef } from 'react'
import { ChevronLeft, ChevronRight, Grid3x3, Images, RotateCcw } from 'lucide-react'
import { display, exposure, evening, missions, steps, type Dial, type Settings } from './optics'
import { camera } from './sensor'
import { subject, number, lessons, type Exposure } from './course'
import spring from './spring.webp'
import canal from './canal.webp'
import rotor from './rotor.webp'
import lantern from './lantern.webp'
const knobs = { aperture: '光圈', shutter: '快門', iso: '感光度' }
const guide = {
  aperture: 'F 值越小，進光越多，焦點以外的景物也越模糊。',
  shutter: '曝光時間越短，移動的物體越清楚，畫面越暗。',
  iso: 'ISO 每增加一倍，影像亮一級，顆粒也更明顯。',
}
function Wheel({ type, value, set }: { type: Dial; value: number; set: (v: number) => void }) {
  const options = steps[type]
  const index = options.indexOf(value)
  const title = knobs[type]
  return (
    <div className="ir-wheel">
      <div>
        <span>{title}</span>
        <b>{display(type, value)}</b>
      </div>
      <div>
        <button aria-label={'上一級' + title} disabled={!index} onClick={() => set(options[index - 1])}>
          <ChevronLeft />
        </button>
        <div className="ir-notch">
          <div aria-hidden="true">
            {options.map((n, i) => (
              <span
                key={n}
                style={{ left: (i / (options.length - 1)) * 100 + '%' }}
                className={i === index ? 'ir-on' : ''}
              >
                {type === 'shutter' && n >= 1000 ? n / 1000 + 'k' : n}
              </span>
            ))}
          </div>
          <input
            aria-label={title}
            type="range"
            value={index}
            min={0}
            max={options.length - 1}
            step={1}
            aria-valuetext={display(type, value)}
            onChange={(e) => set(options[Number(e.target.value)])}
          />
        </div>
        <button
          aria-label={'下一級' + title}
          disabled={index === options.length - 1}
          onClick={() => set(options[index + 1])}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}

function Meter({ ev }: { ev: number }) {
  const value = Math.abs(ev) < 0.05 ? '0.0' : (ev > 0 ? '+' : '') + ev.toFixed(1)
  return (
    <div className="ir-meter" aria-label={'曝光差 ' + value}>
      <div>
        {['−3', '2', '1', '0', '1', '2', '+3'].map((v, i) => (
          <span key={i}>{v}</span>
        ))}
        <i style={{ left: Math.min(100, Math.max(0, ((ev + 3) * 100) / 6)) + '%' }} />
      </div>
      <b>{value} EV</b>
    </div>
  )
}

const imageCache = new Map<string, Promise<HTMLImageElement>>()
function load(url: string) {
  const current = imageCache.get(url)
  if (current) return current
  const image = new Image()
  image.src = url
  const ready = image.decode
    ? image.decode()
    : new Promise<void>((ok, fail) => {
        image.onload = () => ok()
        image.onerror = () => fail(new Error('相片讀取失敗'))
      })
  const promise = ready
    .then(() => image)
    .catch((error) => {
      imageCache.delete(url)
      throw error
    })
  imageCache.set(url, promise)
  return promise
}
type FrameProps = {
  lesson: number
  s: Settings
  width?: number
  stats?: (b: Uint32Array | null) => void
  title?: string
}
export function Frame({ lesson, s, width = 1080, stats, title }: FrameProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const [rev, retry] = useState(0)
  const [renderer, setRenderer] = useState<ReturnType<typeof camera>>()
  const night = evening(lesson)
  useEffect(() => {
    let live = true
    setRenderer(undefined)
    stats?.(null)
    Promise.all((night ? [canal, lantern] : [spring, rotor]).map(load))
      .then(([plate, foreground]) => {
        if (live && ref.current) {
          const render = camera(ref.current, plate, foreground, lesson)
          setRenderer(() => render)
        }
      })
      .catch(() => {
        if (live) setFailed(true)
      })
    return () => {
      live = false
    }
  }, [lesson, night, rev, stats, width])
  useEffect(() => {
    if (renderer) {
      try {
        const bars = renderer(s)
        stats?.(bars)
      } catch {
        stats?.(null)
        setFailed(true)
      }
    }
  }, [s, renderer, stats])
  return (
    <>
      <canvas aria-hidden={!title} aria-label={title} ref={ref} width={width} height={(width * 2) / 3} />
      {failed &&
        (width > 400 ? (
          <button
            className="ir-failed"
            onClick={() => {
              setFailed(false)
              retry((n) => n + 1)
            }}
          >
            相片載入失敗，重新載入
          </button>
        ) : (
          <span>無法預覽</span>
        ))}
    </>
  )
}
export function Histogram({ bars }: { bars: Uint32Array | null }) {
  if (!bars) return null
  const max = Math.max(...bars, 1)
  const n = bars.reduce((a, b) => a + b, 0)
  const shadow = Math.round((100 * bars[0]) / n)
  const white = Math.round((100 * bars[63]) / n)
  return (
    <div className="ir-hist">
      <svg
        role="img"
        aria-label={'亮度直方圖，極暗 ' + shadow + '%，極亮 ' + white + '%'}
        viewBox="0 0 256 67"
        preserveAspectRatio="none"
      >
        <path d="M63 0V67M128 0V67M192 0V67M0 33H256" fill="none" stroke="currentColor" opacity=".28" />
        {Array.from(bars, (count, i) => {
          const h = 64 * Math.sqrt(count / max)
          return (
            <rect
              key={i}
              x={4 * i}
              y={66 - h}
              width={4}
              height={h}
              fill={i === 0 || i === 63 ? '#fc7f52' : 'currentColor'}
            />
          )
        })}
      </svg>
      <span>極暗 {shadow}%</span>
      <span>極亮 {white}%</span>
    </div>
  )
}
type Props = {
  lesson: number
  s: Settings
  last?: Exposure
  change: (s: Settings) => void
  capture: () => void
  roll: () => void
  reset: () => void
}
export function Camera({ lesson, s, last, change, capture, roll, reset }: Props) {
  const [grid, setGrid] = useState(false)
  const [dial, setDial] = useState<Dial>('aperture')
  const [bars, stats] = useState<Uint32Array | null>(null)
  const ev = exposure(s, lesson)
  const night = evening(lesson)
  const current = missions[lesson]
  useEffect(() => {
    function snap(e: KeyboardEvent) {
      if (
        !bars ||
        e.code !== 'Space' ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector('.iris dialog[open]')
      )
        return
      if ((e.target as HTMLElement)?.closest('button,input,a,summary,select')) return
      e.preventDefault()
      capture()
    }
    window.addEventListener('keydown', snap)
    return () => window.removeEventListener('keydown', snap)
  }, [capture, bars])
  return (
    <main className="ir-camera-page">
      <div className="ir-heading">
        <h2>
          <small>{number(lesson + 1)}</small>
          {current.name}
        </h2>
        <p>{current.goal}</p>
        <button onClick={reset}>
          <RotateCcw />
          重做本課
        </button>
      </div>
      <div className="ir-camera">
        <div className="ir-screen">
          <Frame
            s={s}
            lesson={lesson}
            stats={stats}
            title={'取景器，左側' + subject(lesson, true) + '，右側' + subject(lesson, false)}
          />
          {grid && <div className="ir-thirds" />}
          <div className="ir-osd">
            <b>M</b>
            <span>50 mm</span>
            <Histogram bars={bars} />
            <button onClick={() => setGrid(!grid)} aria-pressed={grid} aria-label="三分格線">
              <Grid3x3 />
            </button>
          </div>
          <div className="ir-targets" data-night={night}>
            {[true, false].map((near) => (
              <button
                key={String(near)}
                aria-label={'對焦' + subject(lesson, near)}
                aria-pressed={s.near === near}
                onClick={() => change({ ...s, near })}
              >
                <i />
              </button>
            ))}
          </div>
          <div className="ir-hud">
            <span>AF-S　{subject(lesson, s.near)}</span>
            <Meter ev={ev} />
          </div>
        </div>
        <div className="ir-gear">
          {(Object.keys(steps) as Dial[]).map((type) => (
            <Wheel
              key={type}
              type={type}
              value={s[type]}
              set={(value) => {
                setDial(type)
                change({ ...s, [type]: value })
              }}
            />
          ))}
          <div className="ir-shoot">
            <button aria-label="查看底片" disabled={!last} onClick={roll}>
              {last ? <Frame lesson={lesson} s={last.s} width={180} /> : <Images />}
            </button>
            <span>{Math.abs(ev) <= 0.33 ? '曝光適中' : ev > 0 ? '曝光過度' : '曝光不足'}</span>
            <button disabled={!bars} onClick={capture}>
              拍攝
            </button>
          </div>
        </div>
      </div>
      <div className="ir-instructions">
        <div>
          <h3>這一課</h3>
          <p>{lessons[lesson]}</p>
        </div>
        <div>
          <h3>機身操作</h3>
          <p role="status">{guide[dial]}</p>
          <p>點取景框選焦點，拖曳刻度調整，按快門或空白鍵試拍。</p>
        </div>
        <details>
          <summary>建議設定</summary>
          <p>{current.sample}</p>
        </details>
      </div>
    </main>
  )
}
