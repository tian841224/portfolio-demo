import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Expand, Footprints, Image, Navigation, PanelsTopLeft, RotateCcw, SlidersHorizontal } from 'lucide-react'
import '@fontsource/noto-serif-tc/500.css'
import { Booking, Comparison, Listings, Panel, Receipt } from './Panels'
import Plan from './Plan'
import Controls from './Controls'
import { entrance, type WalkHandle } from './floorplan'
import { homes, plans, price, type Home, type Visit } from './homes'
import east from './east.webp'
import west from './west.webp'
import living from './living.webp'
import './hinata.css'
import './tour.css'

const RoomWalk = lazy(() => import('./RoomWalk'))

type View = 'list' | 'compare' | 'visit' | 'receipt' | 'cancel' | 'zoom' | 'cancelled'

function Logo() {
  return (
    <div className="hi-logo">
      <svg aria-hidden="true" width="45" viewBox="0 0 46 42" fill="none">
        <circle cx="24" cy="17" r="14" fill="currentColor" />
        <path fill="#faf9f5" d="M0 28 18 13l28 15v14H0Z" />
        <path d="m1 29 17-15 26 14M7 24v14h33V26M18 14v24m6-20v20m6-17v17" stroke="currentColor" strokeWidth="1.7" />
      </svg>
      <div>日向小宅<small>HINATA</small></div>
    </div>
  )
}

export default function Hinata() {
  const [home, setHome] = useState<Home>(homes[0])
  const [room, setRoom] = useState(0)
  const [available, setAvailable] = useState(() => typeof window.WebGL2RenderingContext !== 'undefined')
  const [walking, setWalking] = useState(available)
  const [pose, setPose] = useState(() => entrance(home.layout))
  const [ready, setReady] = useState(false)
  const walk = useRef<WalkHandle>(null)
  const [view, setView] = useState<View>()
  const [visit, setVisit] = useState<Visit>()
  const touch = useRef<number | null>(null)
  const plan = plans[home.layout]
  const spaces = walking ? [...plan.rooms, '衛浴'] : plan.rooms
  const cover = home.layout === 'east' && room === 0
  const image = cover ? living : home.layout === 'east' ? east : west
  const close = () => setView(undefined)
  const onReady = useCallback(() => setReady(true), [])
  const onUnavailable = useCallback(() => {
    setAvailable(false)
    setRoom(pose.room < plan.rooms.length ? pose.room : 0)
    setWalking(false)
  }, [pose.room,plan.rooms.length])
  function switchMode(next: boolean) {
    if (next === walking) return
    if (next) {
      setReady(false)
      if (pose.room !== room) setPose(entrance(home.layout, room))
    } else {
      setRoom(pose.room < plan.rooms.length ? pose.room : 0)
    }
    setWalking(next)
  }
  function open(unit: Home) {
    setHome(unit)
    setRoom(0)
    if (unit.id !== home.id) setReady(false)
    else walk.current?.reset()
    setPose(entrance(unit.layout))
    close()
  }
  function shift(delta: number) {
    setRoom((room + delta + plan.rooms.length) % plan.rooms.length)
  }

  // Each contact sheet contains four separate photographs, cropped in CSS
  // so switching between rooms requires no further network request.
  const gallery = (enlarged = false) => (
    <figure className="hi-gallery" onKeyDown={e => {
      if (e.key === 'ArrowRight') shift(1)
      if (e.key === 'ArrowLeft') shift(-1)
    }}>
      <div className="hi-photo" onTouchStart={event => { touch.current = event.touches[0].clientX }}
        onTouchEnd={event => {
          const dx = event.changedTouches[0].clientX - (touch.current ?? event.changedTouches[0].clientX)
          if (Math.abs(dx) > 48) shift(dx < 0 ? 1 : -1)
          touch.current = null
        }}>
        <img key={home.layout + room} src={image} alt={plan.name + '・' + plan.rooms[room] + '空間示意'}
          style={cover ? undefined : { width: '202%', height: '202%', objectPosition: (room % 2 ? '75%' : '25%') + (room > 1 ? ' 75%' : ' 25%'), left: room % 2 ? '-101.5%' : '-.5%', top: room > 1 ? '-101.5%' : '-.5%' }} />
        {!enlarged && <button aria-label="放大空間照片" onClick={() => setView('zoom')}><Expand size={20} /></button>}
      </div>
      <figcaption>
        <div aria-live="polite">
          <strong>{plan.rooms[room]}</strong>
          <span>{plan.captions[room]}</span>
        </div>
        <div>
          <button aria-label="上一個空間" onClick={() => shift(-1)}><ArrowLeft size={21} /></button>
          <span>0{room + 1} / 04</span>
          <button aria-label="下一個空間" onClick={() => shift(1)}><ArrowRight size={21} /></button>
        </div>
      </figcaption>
    </figure>
  )

  return (
    <div className="hinata">
      <header className="hi-head">
        <Logo />
        <span><span>台中市西區　／　</span>展示版</span>
        <nav aria-label="戶別工具">
          <button onClick={() => setView('list')}><SlidersHorizontal size={17} />篩選戶別</button>
          <button onClick={() => setView('compare')}><PanelsTopLeft size={18} />比較戶別</button>
        </nav>
      </header>
      <main className={'hi-main' + (walking ? ' hi-walking' : '')}>
        <section className="hi-media" aria-label="室內導覽">
          <div className="hi-mode">
            <button disabled={!available} onClick={() => switchMode(true)} aria-pressed={walking}>
              <Footprints size={17}/>3D 漫遊
            </button>
            <button onClick={() => switchMode(false)} aria-pressed={!walking}><Image size={17}/>空間照片</button>
            {walking && <button className="hi-reset" onClick={() => walk.current?.reset()} disabled={!ready}><RotateCcw size={16}/>回到起點</button>}
            {!available && <small>此裝置未支援 WebGL</small>}
          </div>
          {walking ? <>
            <div className="hi-tour-frame" aria-label="拖曳環視室內，以方向鍵移動" role="region">
              <Suspense fallback={null}>
                <RoomWalk key={home.id} layout={home.layout} ref={walk} active={!view}
                  initialPose={pose} onMove={setPose} onReady={onReady} onUnavailable={onUnavailable}/>
              </Suspense>
              {!ready && <div className="hi-loading" role="status">正在準備室內場景…</div>}
            </div>
            <Controls walk={walk} disabled={!ready || !!view}/>
          </> : gallery()}
        </section>
        <section className="hi-info" aria-label="戶別介紹">
          <div className="hi-types">
            {([homes[0], homes[3]] as const).map(unit => {
              const current = unit.layout === home.layout
              return (
                <button key={unit.id} onClick={() => { if (!current) open(unit) }} aria-pressed={current}>
                  {plans[unit.layout].code} 型　{plans[unit.layout].type}
                </button>
              )
            })}
          </div>
          <div className="hi-title">
            <h1>{plan.name}</h1>
            <button aria-label={`${home.id}・${home.floor} 樓，切換戶別`} onClick={() => setView('list')}>{home.id}・{home.floor} 樓<ChevronDown size={16} /></button>
          </div>
          <p className="hi-area">建坪 {plan.area} 坪　／　室內 {plan.inside} 坪　／　{plan.light}</p>
          {walking && <div className="hi-current">
            <span role="status"><Navigation size={15} fill="currentColor"/>目前位置　<strong>{spaces[pose.room]}</strong></span>
            <small>點選房間即可前往</small>
          </div>}
          <Plan layout={home.layout} rooms={spaces} room={walking ? pose.room : room}
            pose={walking ? pose : undefined}
            onSelect={i => walking ? walk.current?.visit(i) : setRoom(i)}/>
          <footer>
            <div><span>總價</span><strong>{price(home.price)}</strong> 萬</div>
            <button className="hi-action" disabled={!home.available && !visit}
              onClick={() => setView(visit ? 'receipt' : 'visit')}>
              {visit ? '我的預約 · ' + visit.home.id : home.available ? '預約看屋' : '已售出'}
              {(home.available || visit) && <ArrowUpRight size={19} />}
            </button>
          </footer>
        </section>
      </main>
      {view === 'list' && <Panel title="篩選戶別" close={close}><Listings open={open} /></Panel>}
      {view === 'compare' && <Panel title="比較戶別" close={close}><Comparison home={home} open={open} /></Panel>}
      {view === 'zoom' && <Panel title={plan.name + '　' + plan.details} close={close} full>{gallery(true)}</Panel>}
      {view === 'visit' && <Panel title={visit ? '更改時間' : '預約看屋'} close={close}>
        <Booking home={visit?.home ?? home} previous={visit} save={data => { setVisit(data); setView('receipt') }} />
      </Panel>}
      {view === 'receipt' && visit && <Panel title="我的預約" close={close}>
        <Receipt visit={visit} change={() => setView('visit')} cancel={() => setView('cancel')} />
      </Panel>}
      {view === 'cancel' && visit && <Panel title="確認取消看屋？" close={close}>
        <p>{visit.home.id}　{visit.day}　{visit.time}</p>
        <div className="hi-actions">
          <button className="hi-link" onClick={() => setView('receipt')}>保留預約</button>
          <button className="hi-action" onClick={() => { setVisit(undefined); setView('cancelled') }}>確認取消</button>
        </div>
      </Panel>}
      {view === 'cancelled' && <Panel title="已取消預約" close={close}>
        <button className="hi-action" onClick={close}>繼續看屋</button>
      </Panel>}
    </div>
  )
}
