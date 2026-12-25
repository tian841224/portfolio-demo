import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Expand,
  Footprints,
  Image,
  Navigation,
  PanelsTopLeft,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
} from 'lucide-react'
import '@fontsource/noto-serif-tc/500.css'
import { Booking, Comparison, Listings, Panel, Receipt, defaults } from './Panels'
import Plan from './Plan'
import Controls from './Controls'
import { entrance, type Pose, type WalkHandle } from './floorplan'
import {
  homes,
  plans,
  price,
  standard,
  captions,
  codes,
  rooms,
  tour,
  loadHistory,
  visitsKey,
  type Home,
  type VisitRecord,
} from './homes'
import { photograph } from './gallery'
import './hinata.css'
import './tour.css'
import './pages.css'

// A browser may lose the connection before the on-demand WebGL chunk arrives.
function SceneUnavailable({ onUnavailable }: { onUnavailable: () => void }) {
  useEffect(() => {
    onUnavailable()
  }, [])
  return <></>
}
const RoomWalk = lazy(() => import('./RoomWalk').catch(() => ({ default: SceneUnavailable })))
type Page = 'tour' | 'list' | 'compare' | 'visits'
type Dialog = 'visit' | 'cancel' | 'zoom'

function Logo() {
  return (
    <div className="hi-logo">
      <svg aria-hidden="true" width="45" viewBox="0 0 46 42" fill="none">
        <circle cx="24" cy="17" r="14" fill="currentColor" />
        <path fill="#faf9f5" d="M0 28 18 13l28 15v14H0Z" />
        <path
          d="m1 29 17-15 26 14M7 24v14h33V26M18 14v24m6-20v20m6-17v17"
          stroke="currentColor"
          strokeWidth="1.7"
        />
      </svg>
      <div>
        日向小宅<small>HINATA</small>
      </div>
    </div>
  )
}

function GalleryImage({ src, alt }: { src: string; alt: string }) {
  const loaded = useRef('')
  const [backdrop, setBackdrop] = useState('')
  const [failed, setFailed] = useState('')
  useLayoutEffect(() => {
    setBackdrop(loaded.current)
    setFailed('')
  }, [src])
  if (failed === src)
    return (
      <span role="status" className="hi-unavailable">
        暫時無法載入{alt}
        <button type="button" onClick={() => setFailed('')}>
          重新載入
        </button>
      </span>
    )
  return (
    <span className="hi-film" style={{ backgroundImage: backdrop ? 'url(' + backdrop + ')' : undefined }}>
      <img
        key={src}
        src={src}
        alt={alt}
        draggable={false}
        onError={() => setFailed(src)}
        onLoad={(e) => {
          loaded.current = src
          e.currentTarget.classList.add('hi-loaded')
        }}
      />
    </span>
  )
}

export default function Hinata() {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const requested = params.get('view')
  const page: Page =
    requested === 'list' || requested === 'compare' || requested === 'visits' ? requested : 'tour'
  const home = homes.find((h) => h.id === params.get('unit')) ?? homes[0]
  const plan = plans[home.layout]
  const room = Math.max(0, codes.indexOf(params.get('room') ?? ''))
  const spaces = rooms(home.layout)
  const [available, setAvailable] = useState(() => typeof window.WebGL2RenderingContext !== 'undefined')
  const walking = available && params.get('mode') === 'walk'
  const [ready, setReady] = useState(false)
  const measuring = params.get('measure') === '1'
  const walk = useRef<WalkHandle>(null)
  const [camera, setCamera] = useState<{ unit: string; pose: Pose }>()
  const start = entrance(home.layout, room)
  const pose = walking && camera?.unit === home.id ? camera.pose : start
  const [dialog, setDialog] = useState<Dialog>()
  const [filters, setFilters] = useState(defaults)
  const [terms, setTerms] = useState(standard)
  const alternate =
    homes.find((u) => u.id === params.get('other') && u !== home) ??
    homes.find((u) => u.layout !== home.layout)!
  const [records, setRecords] = useState(loadHistory)
  const active = records[0]?.status === '已預約' ? records[0] : undefined
  const close = () => setDialog(undefined)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const main = useRef<HTMLElement>(null)

  function navigate(target: Page, unit = home, other?: Home) {
    close()
    setReady(false)
    const next = new URLSearchParams(params)
    if (target === 'tour') next.delete('view')
    else next.set('view', target)
    next.set('unit', unit.id)
    if (unit !== home) {
      if (measuring && target === 'tour' && page === 'tour') next.set('room', codes[pose.room])
      else next.delete('room')
      setCamera(undefined)
    } else next.set('room', codes[pose.room])
    if (other) next.set('other', other.id)
    else if (unit !== home && unit.id === params.get('other')) next.set('other', home.id)
    setParams(next, { state, replace: page === target && target === 'compare' })
  }
  const open = (unit: Home) => navigate('tour', unit)
  function focus(index: number, free = false) {
    const next = new URLSearchParams(params)
    next.set('room', codes[index])
    if (free) next.set('mode', 'walk')
    else next.delete('mode')
    setParams(next, { replace: true, state })
  }
  function toggleMeasurements() {
    const next = new URLSearchParams(params)
    if (measuring) next.delete('measure')
    else next.set('measure', '1')
    setParams(next, { replace: true, state })
  }
  function switchMode(free: boolean) {
    if (free === walking) return
    setReady(false)
    if (free && (camera?.unit !== home.id || camera.pose.room !== room))
      setCamera({ unit: home.id, pose: start })
    focus(pose.room, free)
  }
  function choose(i: number) {
    if (walking) {
      // Also update the initial pose while the lazy scene is still loading.
      setCamera({ unit: home.id, pose: entrance(home.layout, i) })
      walk.current?.visit(i)
    } else focus(i)
  }
  function shift(delta: number) {
    choose(tour[(tour.indexOf(room) + delta + tour.length) % tour.length])
  }
  function save(rows: VisitRecord[]) {
    setRecords(rows)
    try {
      sessionStorage.setItem(visitsKey, JSON.stringify(rows))
    } catch {
      /* The in-memory history remains available. */
    }
    navigate('visits')
  }
  useEffect(() => {
    if (page === 'tour' && walking && pose.room !== room) focus(pose.room, true)
  }, [page, walking, pose.room, room])
  useEffect(() => {
    if (page !== 'tour' || walking) return
    const adjacent = [1, -1].map((delta) => {
      const image = new window.Image()
      image.fetchPriority = 'low'
      image.src = photograph(home.layout, tour[(tour.indexOf(room) + delta + tour.length) % tour.length])
      return image
    })
    return () => {
      for (const image of adjacent) image.removeAttribute('src')
    }
  }, [page, walking, home.layout, room])
  useEffect(() => {
    if (page !== 'tour' || walking || (dialog && dialog !== 'zoom')) return
    function keyboard(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.defaultPrevented ||
        (e.target instanceof HTMLElement && e.target.closest('input,select,textarea,[contenteditable]'))
      )
        return
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      if (!e.repeat) shift(e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  })
  useEffect(() => {
    setDialog(undefined)
    setReady(false)
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    if (main.current && main.current.getBoundingClientRect().top < top)
      main.current.scrollIntoView?.({ block: 'start' })
  }, [page, home.id])
  const gallery = (enlarged = false) => (
    <figure className="hi-gallery">
      <div
        className="hi-photo"
        onTouchStart={(e) => {
          const t = e.touches[0]
          touch.current = { x: t.clientX, y: t.clientY }
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return
          const t = e.changedTouches[0]
          const dx = t.clientX - touch.current.x
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(t.clientY - touch.current.y))
            shift(dx < 0 ? 1 : -1)
          touch.current = null
        }}
        onTouchCancel={() => {
          touch.current = null
        }}
      >
        <GalleryImage
          src={photograph(home.layout, room)}
          alt={plan.name + '・' + spaces[room] + '空間示意'}
        />
        {!enlarged && (
          <button aria-label="放大空間照片" onClick={() => setDialog('zoom')}>
            <Expand size={20} />
          </button>
        )}
      </div>
      <figcaption>
        <div aria-live="polite">
          <strong>{spaces[room]}</strong>
          <span>{captions(home.layout)[room]}</span>
        </div>
        <div>
          <button aria-label="上一個空間" onClick={() => shift(-1)}>
            <ArrowLeft size={21} />
          </button>
          <span>0{tour.indexOf(room) + 1} / 06</span>
          <button aria-label="下一個空間" onClick={() => shift(1)}>
            <ArrowRight size={21} />
          </button>
        </div>
      </figcaption>
    </figure>
  )
  const title =
    page === 'list'
      ? '篩選戶別'
      : page === 'compare'
        ? '比較戶別'
        : active
          ? '我的預約'
          : records.length
            ? '已取消預約'
            : '尚無預約'

  return (
    <div className="hinata">
      <header className="hi-head">
        <Logo />
        <span>
          <span>台中市西區　／　</span>展示版
        </span>
        <nav aria-label="戶別工具">
          <button onClick={() => navigate('list')} aria-current={page === 'list' ? 'page' : undefined}>
            <SlidersHorizontal size={17} />
            篩選戶別
          </button>
          <button onClick={() => navigate('compare')} aria-current={page === 'compare' ? 'page' : undefined}>
            <PanelsTopLeft size={18} />
            比較戶別
          </button>
          <button onClick={() => navigate('visits')} aria-current={page === 'visits' ? 'page' : undefined}>
            <CalendarDays size={17} />
            看屋紀錄
          </button>
        </nav>
      </header>
      {page === 'tour' ? (
        <main ref={main} className={'hi-main hi-walking' + (walking ? '' : ' hi-still')}>
          <section className="hi-media" aria-label="室內導覽">
            <div className="hi-mode">
              <button onClick={() => switchMode(false)} aria-pressed={!walking}>
                <Image size={17} />
                空間照片
              </button>
              <button disabled={!available} onClick={() => switchMode(true)} aria-pressed={walking}>
                <Footprints size={17} />
                3D 漫遊
              </button>
              {walking ? (
                <button className="hi-reset" onClick={() => walk.current?.reset()} disabled={!ready}>
                  <RotateCcw size={16} />
                  回到起點
                </button>
              ) : (
                <small>{available ? '方向鍵切換空間' : '此裝置未支援 WebGL'}</small>
              )}
            </div>
            {walking ? (
              <>
                <div className="hi-tour-frame" role="region" aria-label="拖曳環視室內，以方向鍵移動">
                  <Suspense fallback={null}>
                    <RoomWalk
                      key={home.id}
                      layout={home.layout}
                      ref={walk}
                      active={!dialog}
                      initialPose={pose}
                      onMove={(p) =>
                        setCamera((previous) =>
                          previous?.pose === p ? previous : { unit: home.id, pose: p },
                        )
                      }
                      onReady={() => setReady(true)}
                      onUnavailable={() => {
                        setAvailable(false)
                        focus(pose.room)
                      }}
                    />
                  </Suspense>
                  {!ready && (
                    <div
                      className="hi-loading"
                      role="status"
                      style={{
                        backgroundImage:
                          'linear-gradient(#24190948,#24190948),url(' +
                          photograph(home.layout, pose.room) +
                          ')',
                      }}
                    >
                      正在準備室內場景…
                    </div>
                  )}
                </div>
                <Controls walk={walk} disabled={!ready || !!dialog} />
              </>
            ) : (
              gallery()
            )}
          </section>
          <section className={measuring ? 'hi-info hi-measuring' : 'hi-info'} aria-label="戶別介紹">
            <div className="hi-types">
              {[homes[0], homes[3]].map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    if (h.layout !== home.layout) open(h)
                  }}
                  aria-pressed={home.layout === h.layout}
                >
                  {plans[h.layout].code} 型　{plans[h.layout].type}
                </button>
              ))}
            </div>
            <div className="hi-title">
              <h1>
                {plan.name}
                {!home.available && active && <small>已售出</small>}
              </h1>
              <button
                aria-label={home.id + '・' + home.floor + ' 樓，切換戶別'}
                onClick={() => navigate('list')}
              >
                {home.id}・{home.floor} 樓<ChevronDown size={16} />
              </button>
            </div>
            <p className="hi-area">
              建坪 {plan.area} 坪　／　室內 {plan.inside} 坪　／　{plan.light}
            </p>
            <div className="hi-current">
              <span role="status">
                <Navigation size={15} fill="currentColor" />
                {walking ? '目前位置' : '鏡頭位置'}　<strong>{spaces[pose.room]}</strong>
              </span>
              <small>點選房間即可前往</small>
              <button type="button" aria-expanded={measuring} onClick={toggleMeasurements}>
                <Ruler size={16} />
                {measuring ? '收起尺寸' : '看尺寸'}
              </button>
            </div>
            <Plan
              layout={home.layout}
              rooms={spaces}
              room={pose.room}
              pose={pose}
              onSelect={choose}
              measuring={measuring}
            />
            <footer>
              <div>
                <span>總價</span>
                <strong>{price(home.price)}</strong> 萬
              </div>
              <button
                className="hi-action"
                disabled={!home.available && !active}
                onClick={() => (active ? navigate('visits') : setDialog('visit'))}
              >
                {active ? '我的預約 · ' + active.home.id : home.available ? '預約看屋' : '已售出'}
                {(home.available || active) && <ArrowUpRight size={19} />}
              </button>
            </footer>
          </section>
        </main>
      ) : (
        <main ref={main} className="hi-page">
          <div className="hi-heading">
            <h1>{title}</h1>
            <button onClick={() => navigate('tour')} aria-label="返回導覽，關閉">
              <ArrowLeft size={17} />
              返回導覽
            </button>
          </div>
          {page === 'list' && <Listings current={home} filters={filters} filter={setFilters} open={open} />}
          {page === 'compare' && (
            <Comparison
              pair={[home, alternate]}
              select={(pair) => navigate('compare', ...pair)}
              terms={terms}
              change={setTerms}
              open={open}
            />
          )}
          {page === 'visits' && (
            <Receipt
              history={records}
              open={open}
              change={() => setDialog('visit')}
              cancel={() => setDialog('cancel')}
              close={() => navigate('tour')}
            />
          )}
        </main>
      )}
      {dialog === 'zoom' && (
        <Panel title={plan.name + '　' + plan.details} close={close} full>
          {gallery(true)}
        </Panel>
      )}
      {dialog === 'visit' && (
        <Panel title={active ? '更改時間' : '預約看屋'} close={close}>
          <Booking home={active?.home ?? home} history={records} save={save} />
        </Panel>
      )}
      {dialog === 'cancel' && active && (
        <Panel title="確認取消看屋？" close={close}>
          <p>
            {active.home.id}　{active.day}　{active.time}
          </p>
          <div className="hi-actions">
            <button className="hi-link" onClick={close}>
              保留預約
            </button>
            <button
              className="hi-action"
              onClick={() => save([{ ...active, status: '已取消' }, ...records.slice(1)])}
            >
              確認取消
            </button>
          </div>
        </Panel>
      )}
    </div>
  )
}
