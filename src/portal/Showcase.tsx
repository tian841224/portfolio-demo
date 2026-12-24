import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Emblem } from '../demos/dashboard/tide/Coast.tsx'
import orbit from '../demos/booking/frame/orbit.webp'
import terrace from '../demos/dashboard/tide/terrace.webp'
import { Icon } from './Icon.tsx'
import './showcase.css'

const features = [
  { id: 'booking-frame', path: '/demos/booking/frame', title: '光序影院', action: '體驗選位訂票' },
  { id: 'dashboard-tide', path: '/demos/dashboard/tide', title: '泊岸旅宿', action: '體驗排房日曆' },
]

function FrameMark() {
  return <svg className="showcase-mark" viewBox="0 0 401 85" fill="currentColor">
    <path d="M0 1h66v15H17v20h42v15H17v33H0z"/>
    <path fillRule="evenodd" d="M77 1h38c22 0 34 10 34 28 0 13-7 22-19 26l23 29h-21l-20-27H94v27H77zm17 15v26h20c12 0 17-4 17-13s-5-13-17-13z"/>
    <path d="M154 84l35-83h17l35 83h-19l-25-62-25 62z"/>
    <circle cx="197" cy="64" r="8" fill="#ff9367"/>
    <path d="M248 84V1h18l25 39 25-39h18v83h-17V28l-26 40-26-40v56zm99 0V1h54v15h-37v18h34v15h-34v20h37v15z"/>
  </svg>
}

export function Showcase({ focusDemo }: { focusDemo?: string }) {
  const [index, setIndex] = useState(() => Math.max(0, features.findIndex(item => item.id === focusDemo)))
  const item = features[index]
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const step = (delta: number) => setIndex(current => (current + delta + features.length) % features.length)

  return (
    <section className="showcase" aria-label="精選作品" aria-roledescription="輪播" data-slide={item.id}
      onKeyDown={e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          step(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}>
      <Link className="showcase-link" id={'work-' + item.id} to={item.path} state={{portalSearch: ''}}
        aria-label={item.title + '，' + item.action}
        draggable={false}
        onPointerDown={e => {
          swiped.current = false
          start.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerCancel={() => { start.current = null }}
        onPointerUp={e => {
          if (!start.current) return
          const x = e.clientX - start.current.x
          const y = e.clientY - start.current.y
          start.current = null
          if (Math.abs(x) > Math.max(36, Math.abs(y) * 1.5)) {
            swiped.current = true
            step(x < 0 ? 1 : -1)
          }
        }}
        onClick={e => {
          if (swiped.current && e.detail > 0) e.preventDefault()
        }}>
        <div className="showcase-art" aria-hidden="true">
          <img alt="" src={orbit} className="showcase-orbit" fetchPriority="high" />
          <img alt="" src={terrace} className="showcase-coast" loading="lazy" />
        </div>
        <div className="showcase-copy" key={item.id} aria-hidden="true">
          <span className="showcase-title">{index === 1 && <Emblem/>}{item.title}</span>
          {index === 0 ? <FrameMark /> : <span className="showcase-tide">TIDE</span>}
          <span className="showcase-action">{item.action}<Icon name="right" size={21}/></span>
        </div>
      </Link>
      <div className="showcase-controls">
        <button aria-label="上一件精選作品" onClick={() => step(-1)}><Icon name="right" size={21}/></button>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">{item.title}，第 </span>0{index + 1}<i/><span className="sr-only"> 件，共 </span>0{features.length}
        </span>
        <button aria-label="下一件精選作品" onClick={() => step(1)}><Icon name="right" size={21}/></button>
      </div>
    </section>
  )
}
