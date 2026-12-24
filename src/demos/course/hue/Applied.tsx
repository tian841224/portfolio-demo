import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookMarked, Check, Contrast, Download, Trash2 } from 'lucide-react'
import {
  lessons,
  pair,
  ratio,
  readable,
  suggest,
  score,
  stylesheet,
  type Palette,
  type Saved,
} from './palette'
import Print from './Print'

const titles = ['Orbit', 'Wave', 'Type']

function Art({ chapter }: { chapter: number }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={8}>
      {chapter === 0 ? (
        Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={215} cy={180} rx={155} ry={75} transform={`rotate(${i * 24} 215 180)`} />
        ))
      ) : chapter === 1 ? (
        Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M30 ${80 + i * 13}Q120 ${-40 + i * 14} 215 ${110 + i * 13}T400 ${125 + i * 12}`}
          />
        ))
      ) : (
        <text
          x={215}
          y={250}
          fill="currentColor"
          stroke="none"
          textAnchor="middle"
          fontSize={206}
          fontWeight={850}
          letterSpacing={-14}
        >
          Aa
        </text>
      )}
    </g>
  )
}
function Ticket({ chapter }: { chapter: number }) {
  return (
    <>
      <g fontSize={16} fontWeight={750}>
        <text x={30} y={42}>
          HUE　視覺實驗展
        </text>
        <text x={400} y={42} textAnchor="end">
          ADMIT ONE
        </text>
      </g>
      <g transform="translate(0,38)">
        <Art chapter={chapter} />
      </g>
      <text x={22} y={458} fontSize={104} fontWeight={850} letterSpacing={-8}>
        {titles[chapter]}
      </text>
      <path d="M26 478H404" fill="none" stroke="currentColor" strokeDasharray="5 4" />
      <g fontSize={17} fontWeight={600}>
        <text x={30} y={514}>
          09.18　14:00 – 17:00
        </text>
        <text x={30} y={546}>
          臺北　南館　0{chapter + 1} 展間
        </text>
        {Array.from({ length: 29 }, (_, i) => (
          <rect key={i} x={285 + i * 4} y={500} width={1 + ((i * 7) % 3)} height={49} />
        ))}
      </g>
    </>
  )
}
function Caption({ chapter }: { chapter: number }) {
  return (
    <>
      <text x={26} y={53} fontSize={24} fontWeight={800}>
        HUE
      </text>
      <text x={402} y={53} textAnchor="end" fontSize={14}>
        GALLERY GUIDE　/　0{chapter + 1}
      </text>
      <path d="M26 75H404M26 345H404" fill="none" stroke="currentColor" strokeWidth={2} />
      <g transform="translate(59,77) scale(.72)">
        <Art chapter={chapter} />
      </g>
      <text x={24} y={411} fontSize={68} fontWeight={850} letterSpacing={-4}>
        {titles[chapter]}
      </text>
      <text x={27} y={457} fontSize={22} fontWeight={700}>
        {lessons[chapter].title}習作
      </text>
      <g fontSize={17}>
        <text x={27} y={493}>
          從遠處看看海報，再靠近一步。
        </text>
        <text x={27} y={520}>
          第一眼看到的是線、字，還是色塊？
        </text>
        <text x={27} y={547}>
          翻至下一頁，記下自己的觀察。
        </text>
      </g>
    </>
  )
}
export function Layout({ chapter, p, gray }: { chapter: number; p: Palette; gray: boolean }) {
  const [bg, fg] = pair(chapter, p, true)
  return (
    <svg
      key={p.layout}
      className="hue-paper"
      role="img"
      aria-label={(p.layout === 'ticket' ? '展覽票券' : '導覽內頁') + '配色預覽'}
      viewBox="0 0 430 580"
      style={{ color: fg, filter: gray ? 'grayscale(1)' : undefined }}
    >
      <rect width={430} height={580} fill={bg} />
      <g fill="currentColor">
        {p.layout === 'ticket' ? <Ticket chapter={chapter} /> : <Caption chapter={chapter} />}
      </g>
    </svg>
  )
}
export function Chips({ colors }: { colors: [string, string] }) {
  return (
    <div className="hue-chips">
      {colors.map((code, i) => (
        <span key={i}>
          <i style={{ background: code }} />
          {code}
        </span>
      ))}
    </div>
  )
}
type Props = {
  chapter: number
  p: Palette
  gray: boolean
  toggle: () => void
  change: (p: Palette) => void
  done: () => void
  back: () => void
}
export function Applied({ chapter, p, gray, toggle, change, done, back }: Props) {
  const [error, warn] = useState(false)
  const colors = pair(chapter, p, true)
  const value = ratio(chapter, p)
  const approved = readable(chapter, p)
  const tip = suggest(chapter, p)
  function set(next: Palette) {
    warn(false)
    change(next)
  }
  return (
    <div className="hue-read">
      <header>
        <h1>套用版面</h1>
        <button className="hue-gray" aria-pressed={gray} onClick={toggle}>
          <Contrast size={16} />
          {gray ? '還原彩色' : '灰階預覽'}
        </button>
      </header>
      <div className="hue-switch">
        <button aria-pressed={p.layout === 'ticket'} onClick={() => set({ ...p, layout: 'ticket' })}>
          展覽票券
        </button>
        <button aria-pressed={p.layout === 'caption'} onClick={() => set({ ...p, layout: 'caption' })}>
          導覽內頁
        </button>
      </div>
      <div className="hue-meter" aria-live="polite">
        <strong>
          {score(value)}
          <small> : 1</small>
        </strong>
        <span>{approved ? '一般文字通過' : value >= 3 ? '僅大字通過' : '對比不足'}</span>
      </div>
      <p>一般文字至少需要 4.5 比 1。調整版面明度，原海報保留原色。</p>
      {p.light.map((n, i) => (
        <label key={i} className="hue-range">
          <span>
            <i style={{ background: colors[i] }} />
            {i ? '文字' : '背景'}　{colors[i]}
          </span>
          <b>{n}%</b>
          <input
            aria-label={(i ? '文字' : '背景') + '明度'}
            type="range"
            min={0}
            max={100}
            value={n}
            aria-valuetext={n + '%'}
            onChange={(e) =>
              set({ ...p, light: i ? [p.light[0], +e.target.value] : [+e.target.value, p.light[1]] })
            }
          />
        </label>
      ))}
      {!approved && (
        <button className="hue-tip" onClick={() => set({ ...p, light: tip })}>
          採用建議　文字明度調到 {tip[1]}%<ArrowRight size={17} />
        </button>
      )}
      {error && (
        <p className="hue-error" role="alert">
          目前的內文對比低於 4.5。請拉開前後景明暗，或採用上方建議。
        </p>
      )}
      <button className="hue-cta" onClick={() => (approved ? done() : warn(true))}>
        檢查可讀性
        <ArrowRight />
      </button>
      <button className="hue-back" onClick={back}>
        <ArrowLeft size={16} />
        回到海報
      </button>
    </div>
  )
}
export function Syllabus({
  work,
  open,
  done,
}: {
  work: Palette[]
  open: (i: number) => void
  done: boolean[]
}) {
  return (
    <main className="hue-gallery">
      <div className="hue-intro">
        <h1>色彩與閱讀</h1>
        <p>
          三張海報，三種配色練習。
          <br />
          從色相和明度開始，再試讀票券上的小字。
        </p>
      </div>
      <div className="hue-editions">
        {work.map((p, chapter) => {
          const [a, b] = pair(chapter, p)
          return (
            <button key={chapter} onClick={() => open(chapter)}>
              <Print lesson={chapter} a={a} b={b} />
              <div>
                <b>0{chapter + 1}</b>
                <span>
                  {lessons[chapter].title}
                  <small>{lessons[chapter].subtitle}</small>
                </span>
                {done[chapter] ? <Check aria-label="已完成" /> : <ArrowRight />}
              </div>
            </button>
          )
        })}
      </div>
    </main>
  )
}
function download({ palette, chapter, id }: Saved) {
  const href = URL.createObjectURL(
    new Blob([stylesheet(chapter, palette)], { type: 'text/css;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = href
  link.download = 'HUE-' + titles[chapter] + '-' + id + '.css'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 30000)
}
type LibraryProps = {
  saves: Saved[]
  remove: (v: Saved) => void
  restore: (v: Saved) => void
  home: () => void
}
export function Library({ saves, remove, restore, home }: LibraryProps) {
  const [error, setError] = useState('')
  return (
    <main className="hue-gallery">
      <div className="hue-intro">
        <h1>色票簿</h1>
        <p>
          保存海報與版面的兩組色碼。
          <br />
          下載 CSS，或從原色繼續試讀。
        </p>
      </div>
      {error && <p role="alert">{error}</p>}
      {!saves.length && (
        <div className="hue-empty">
          <BookMarked />
          <p>完成一課後，就能收藏配色。</p>
          <button className="hue-cta" onClick={home}>
            從課綱開始
            <ArrowRight />
          </button>
        </div>
      )}
      {saves.map((v) => {
        const { id, chapter, palette: p } = v
        const [a, b] = pair(chapter, p)
        return (
          <section key={id} className="hue-row">
            <div>
              <Print lesson={chapter} a={a} b={b} />
              <Layout chapter={chapter} p={p} gray={false} />
            </div>
            <div>
              <h2>
                #{id}　{lessons[chapter].title}
              </h2>
              <p>海報</p>
              <Chips colors={[a, b]} />
              <p>
                {p.layout === 'ticket' ? '展覽票券' : '導覽內頁'}　{score(ratio(chapter, p))} : 1
              </p>
              <Chips colors={pair(chapter, p, true)} />
              <div className="hue-row-tools">
                <button onClick={() => restore(v)}>
                  載入調整
                  <ArrowRight size={15} />
                </button>
                <button
                  onClick={() => {
                    try {
                      download(v)
                    } catch {
                      setError('下載被封鎖，仍可複製色碼。')
                    }
                  }}
                >
                  <Download size={15} />
                  下載 CSS
                </button>
                <button aria-label={'移除色票 ' + id} onClick={() => remove(v)}>
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          </section>
        )
      })}
    </main>
  )
}
