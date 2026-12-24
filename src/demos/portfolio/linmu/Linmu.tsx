import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pencil, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type Touch } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { filters, no, numberOf, photos, type Photo } from './photos'
import { Viewer, Picks } from './Panels'
import { Commission, History, Review } from './Commission'
import { changeClip, key, load, toggleClip, type Desk } from './studio'
import './linmu.css'

const series = [1, 0, 2, 3]
const titles = ['系列', '接觸印樣', '選片夾', '拍攝委託', '委託紀錄', '關於林沐', '委託預覽']
const pages = ['series', 'proof', 'picks', 'brief', 'records', 'about', 'review'] as const
export type View = (typeof pages)[number]
export type Go = (v: View, id?: number) => void
export type Scope = { d: Desk; set: (desk: Desk) => void; go: Go }
type ViewerState = { ids: number[]; id: number; edit: boolean }
function Signature() {
  return (
    <svg aria-hidden="true" viewBox="0 0 287 60" fill="currentColor">
      <path d="M0 1h15v45h27v13H0zm45 0h15v58H45zm20 0h15l22 33V1h14v58h-14L79 25v34H65zm68 0h20l12 35 12-35h20v58h-14V22l-13 37h-10l-13-37v37h-14zm69 0h15v34q0 12 11 12t11-12V1h15v34q0 25-26 25t-26-25z" />
      <g fill="#f33e19">
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x="271" y="0" width="4" height="28" transform={`rotate(${30 * i} 273 14)`} />
        ))}
      </g>
    </svg>
  )
}
type Exhibition = { d: Desk; set: (desk: Desk) => void; show: (state: ViewerState) => void }
function Print({
  d,
  set,
  show,
  photo,
  ids,
  proof = false,
}: { photo: Photo; ids: number[]; proof?: boolean } & Exhibition) {
  const id = photos.indexOf(photo)
  const c = d.picks.find((p) => p.id === id)
  const zoom = (edit = false) => show({ ids, id, edit })
  return (
    <figure className={photo.upright ? 'lm-upright' : undefined}>
      <button className="lm-photo" aria-label={'放大觀看・' + photo.title} onClick={() => zoom()}>
        <img src={photo.src} alt={photo.alt} />
      </button>
      <figcaption>
        <button className="lm-title" onClick={() => zoom()}>
          <span>{numberOf(photo)}</span>
          {photo.title} <i>{photo.en}</i>
        </button>
        {c?.final && <span>定稿</span>}
        {proof && (
          <button
            className="lm-pin"
            aria-label={'註記・' + photo.title}
            data-marked={!!(c?.note || c?.pin)}
            onClick={() => zoom(true)}
          >
            <Pencil size={17} />
          </button>
        )}
        <button
          className="lm-pick"
          aria-pressed={!!c}
          aria-label={(c ? '移出選片夾・' : '加入選片夾・') + photo.title}
          onClick={() => set(toggleClip(d, id))}
        >
          {c ? <Check /> : <Plus />}
          {!proof && <span>{c ? '已選' : '選片'}</span>}
        </button>
      </figcaption>
    </figure>
  )
}

function Series({
  current,
  choose,
  ...props
}: { current: number; choose: (n: number) => void } & Exhibition) {
  const { project, genre } = photos[series[current]]
  const ids = photos.flatMap((p, i) => (p.genre === genre ? [i] : []))
  const step = (delta: number) => choose((current + series.length + delta) % series.length)
  const [side, flip] = useState(0)
  const touch = useRef<Touch | null>(null)
  return (
    <>
      <div
        className="lm-spread"
        data-portrait={photos[ids[0]].upright ? 'left' : photos[ids[1]].upright ? 'right' : 'none'}
        data-mobile={side}
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0] : null)}
        onTouchEnd={(e) => {
          const t = touch.current
          touch.current = null
          if (!t) return
          const dx = e.changedTouches[0].clientX - t.clientX,
            dy = e.changedTouches[0].clientY - t.clientY
          if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) flip(1 - side)
        }}
      >
        {ids.map((id) => (
          <Print key={id} {...props} photo={photos[id]} ids={ids} />
        ))}
      </div>
      <button className="lm-other" onClick={() => flip(1 - side)}>
        另一張　{photos[ids[1 - side]].title}
        <ArrowRight size={16} />
      </button>
      <section className="lm-editorial">
        <div>
          <div className="lm-meta">
            <b>{no(current + 1)}</b>　{genre}　/　{project.city}　/　{project.year}
          </div>
          <h1>{project.name}</h1>
        </div>
        <p>{project.brief}</p>
        <div>
          <div className="lm-pager">
            <button aria-label="上一個系列" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <span>專題 {no(current + 1)} / 04</span>
            <button aria-label="下一個系列" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
          <div className="lm-series">
            {series.map((id, i) => (
              <button
                key={id}
                aria-pressed={current === i}
                aria-label={photos[id].genre + '・' + photos[id].project.name}
                onClick={() => choose(i)}
              >
                <img src={photos[id].src} alt="" />
                <span>{photos[id].genre}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
function Proof({ filter, change, ...props }: { filter: number; change: (i: number) => void } & Exhibition) {
  const ids = photos.flatMap((p, i) => (!filter || p.genre === filters[filter] ? [i] : []))
  return (
    <section className="lm-page">
      <div className="lm-bar">
        <h1>接觸印樣</h1>
        <div className="lm-tabs" role="group" aria-label="作品分類">
          {filters.map((f, i) => (
            <button key={i} aria-pressed={filter === i} onClick={() => change(i)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <p className="lm-help">點照片看大圖，用鉛筆標出你喜歡的細節，或按 ＋ 加入選片夾。</p>
      <div className="lm-proof" key={filter}>
        {ids.map((id) => (
          <Print key={id} {...props} photo={photos[id]} ids={ids} proof />
        ))}
      </div>
    </section>
  )
}

export default function Linmu() {
  const [d, set] = useState(load)
  const [params, nav] = useSearchParams()
  const location = useLocation()
  const requested = params.get('view') as View
  const view = pages.includes(requested) ? requested : 'series'
  const [viewer, show] = useState<ViewerState | null>(null)
  const [failed, local] = useState(false)
  const origin = useRef<HTMLElement | null>(null)
  function open(s: ViewerState) {
    origin.current = document.activeElement as HTMLElement | null
    show(s)
  }
  function close() {
    show(null)
    origin.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(d))
      local(false)
    } catch {
      local(true)
    }
  }, [d])
  useEffect(() => {
    show(null)
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key])
  const query = Number(params.get('id'))
  const current = (length: number) => (Number.isInteger(query) && query >= 0 && query < length ? query : 0)
  function go(v: View, id?: number) {
    const q: Record<string, string> = { view: v }
    const target = id ?? (v === 'series' ? d.series : v === 'proof' ? d.filter : 0)
    if (target || v === 'series' || v === 'proof') q.id = String(target)
    if (v === 'series' || v === 'proof')
      set((s) => ({ ...s, [v === 'series' ? 'series' : 'filter']: target }))
    nav(q, { state: location.state, replace: v === view && (view === 'series' || view === 'proof') })
  }
  const props = { d, set, go }
  const scope = { d, set, show: open }
  const link = (v: View) => (
    <button
      key={v}
      onClick={() => go(v)}
      aria-current={view === v || (view === 'review' && v === 'brief') ? 'page' : undefined}
    >
      {titles[pages.indexOf(v)]}
      {v === 'picks' && <b aria-live="polite">{no(d.picks.length)}</b>}
    </button>
  )
  const seriesIndex = params.has('id') ? current(series.length) : d.series
  const filter = params.has('id') ? current(filters.length) : d.filter
  return (
    <div className="linmu" data-scene={view}>
      <header className="lm-header">
        <button className="lm-signature" aria-label="林沐攝影 LIN MU 系列首頁" onClick={() => go('series')}>
          <Signature />
          <span>林沐攝影</span>
        </button>
        <nav aria-label="林沐攝影">
          {link('series')}
          {link('proof')}
          {link('picks')}
          {link('brief')}
        </nav>
        <div>
          {link('records')}
          {link('about')}
        </div>
      </header>
      {failed && <p role="alert">無法寫入此分頁的儲存空間。重新整理可能遺失剛才的修改。</p>}
      <main>
        {view === 'series' && (
          <Series key={seriesIndex} {...scope} current={seriesIndex} choose={(i) => go('series', i)} />
        )}
        {view === 'proof' && <Proof {...scope} filter={filter} change={(i) => go('proof', i)} />}
        {view === 'picks' && <Picks {...props} open={open} />}
        {view === 'brief' && <Commission {...props} />}
        {view === 'review' && <Review {...props} />}
        {view === 'records' && <History key={query} {...props} id={query} />}
        {view === 'about' && (
          <section className="lm-about">
            <img src={photos[7].src} alt={photos[7].alt} />
            <div>
              <h1>關於林沐</h1>
              <p>我在台北拍照。清晨跟著泳隊下水，回到棚裡搭燈，等雨的日子就坐區間車去基隆。</p>
              <p>接運動與服裝廣告、器物型錄、雜誌專題。從作品裡挑幾張喜歡的照片，告訴我你想拍什麼。</p>
              <button className="lm-action" onClick={() => go('brief')}>
                委託拍攝
                <ArrowUpRight size={18} />
              </button>
              <small>TAIPEI, TW　／　studio@linmu.example</small>
            </div>
          </section>
        )}
      </main>
      <footer>
        <span>© LIN MU　／　示範作品</span>
        <button onClick={() => go(view === 'series' ? 'proof' : 'series')}>
          {view === 'series' ? '看全部印樣' : '回專題系列'}
          <ArrowUpRight size={15} />
        </button>
      </footer>
      {viewer && (
        <Viewer
          {...viewer}
          choose={(id) => show({ ...viewer, id })}
          close={close}
          clip={d.picks.find((c) => c.id === viewer.id)}
          save={(c) => set(changeClip(d, c))}
          toggle={() => set(toggleClip(d, viewer.id))}
        />
      )}
    </div>
  )
}
