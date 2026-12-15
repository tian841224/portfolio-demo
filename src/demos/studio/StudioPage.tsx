import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { scrollTo } from '../shared.tsx'
import { photo, projects, type Project } from './projects.ts'
import './studio.css'

const order = (i: number) => String(i + 1).padStart(2, '0')

function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
      strokeWidth="1.35" style={{ transform: 'rotate(' + angle + 'deg)' }}>
      <path d="M2 12H21M12 3l9 9-9 9" />
    </svg>
  )
}

function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 36" width="45" fill="currentColor">
      <path d="M0 23 20 3h13L13 23l5 5 20-20 7 7-20 20H12zM30 35l18-18v13l-5 5z"/>
    </svg>
  )
}

function Enquiry({ initial }: { initial: Project }) {
  const [choice, setChoice] = useState(initial)
  const [ready, setReady] = useState(false)
  return (
    <div className="sv-enquiry">
      <p className="sv-kicker">Project enquiry</p>
      <h2 id="sv-dialog-title">{ready ? choice.kind + '・初談準備' : '你想討論哪種空間？'}</h2>
      {ready ? (
        <div role="status">
          <p>{choice.brief}</p>
          <p>參考案例　{choice.name}<br />預計初談時間　45 分鐘</p>
        </div>
      ) : (
        <div className="sv-choices">
          {projects.map(p => (
            <button key={p.id} aria-pressed={p === choice} onClick={() => setChoice(p)}>
              {p.kind} <span>{p.name}</span>
            </button>
          ))}
        </div>
      )}
      <button className="sv-action" onClick={() => setReady(!ready)}>
        {ready ? '重新選擇' : '預覽初談清單'} <Arrow angle={ready ? 180 : 0} />
      </button>
      <small>展示版僅供體驗，不會送出資料或安排預約。</small>
    </div>
  )
}

function ProjectInfo({ project, enquire }: { project: Project; enquire: () => void }) {
  return (
    <>
      <img className="sv-detail-photo" src={photo(project.id)} alt={project.alt} />
      <div className="sv-detail-text">
        <p className="sv-kicker">{project.en} &nbsp; / &nbsp; {project.year}</p>
        <h2 id="sv-dialog-title">{project.name}</h2>
        <p>{project.story}</p>
        <dl>
          <div><dt>座落</dt><dd>{project.place}</dd></div>
          <div><dt>類型</dt><dd>{project.kind}</dd></div>
          <div><dt>面積</dt><dd>{project.area} m²</dd></div>
          <div><dt>主要材料</dt><dd>{project.material}</dd></div>
        </dl>
        <button className="sv-action" onClick={enquire}>洽詢相似計畫 <Arrow /></button>
      </div>
    </>
  )
}

type Panel = { project: Project; mode: 'detail' | 'enquire' }

export default function StudioPage() {
  const { state } = useLocation()
  const home = { pathname: '/', search: state?.portalSearch }
  const [index, setIndex] = useState(0)
  const [list, setList] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const current = projects[index]
  const cycle = (step: number) => setIndex(i => (i + step + projects.length) % projects.length)
  const show = (project: Project) => setPanel({ project, mode: 'detail' })
  const enquire = (project: Project) => setPanel({ project, mode: 'enquire' })

  useEffect(() => { document.documentElement.scrollTop = 0 }, [])
  useEffect(() => {
    if (!panel || !modal.current) return
    const dialog = modal.current
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    dialog.querySelector('button')?.focus({ preventScroll: true })
  }, [panel])

  return (
    <div className="sevra">
      <div className="demo-strip">
        <Link to={home}>← 返回展示中心</Link>
        <span>展示版，資料不會儲存</span>
      </div>
      <header id="sv-top" className="sv-hero" onKeyDown={e => {
        if (e.key === 'ArrowLeft') cycle(-1)
        if (e.key === 'ArrowRight') cycle(1)
      }} onTouchStart={event => {
        const point = event.touches[0]
        touch.current = { x: point.clientX, y: point.clientY }
      }} onTouchEnd={event => {
        if (!touch.current) return
        const point = event.changedTouches[0]
        const dx = point.clientX - touch.current.x
        if (Math.abs(dx) > Math.max(55, Math.abs(point.clientY - touch.current.y))) cycle(dx < 0 ? 1 : -1)
        touch.current = null
      }}>
        {projects.map((p, i) => (
          <img key={p.id} src={photo(p.id)} alt={p.alt} fetchPriority={i ? 'low' : 'high'}
            className="sv-hero-img" aria-hidden={index !== i} />
        ))}
        <div className="sv-top">
          <div className="sv-brand"><Mark />汐序建築</div>
          <nav aria-label="事務所導覽">
            <button onClick={() => scrollTo('sv-works')}>作品索引</button>
            <button onClick={() => scrollTo('sv-about')}>事務所</button>
            <button onClick={() => enquire(current)}>合作洽詢 <Arrow /></button>
          </nav>
        </div>
        <h1>SEVRA</h1>
        <p className="sv-subtitle">Architecture &amp; Spatial Design</p>
        <div className="sv-bottom">
          <div aria-live="polite" key={current.id} className="sv-project">
            <p>{order(index)} / {order(projects.length - 1)}<span />{current.place}　{current.year}</p>
            <button onClick={() => show(current)} aria-label={'查看' + current.name}>
              {current.name} <em lang="en">{current.en}</em> <Arrow />
            </button>
          </div>
          <div className="sv-controls" role="group" aria-label="切換主視覺">
            <button aria-label="上一件作品" onClick={() => cycle(-1)}><Arrow angle={180} /></button>
            {projects.map((p, i) => (
              <button key={p.id} aria-label={'切換至' + p.name} aria-pressed={index === i} onClick={() => setIndex(i)}>
                <img alt="" src={photo(p.id)} />
              </button>
            ))}
            <button aria-label="下一件作品" onClick={() => cycle(1)}><Arrow angle={0} /></button>
          </div>
        </div>
      </header>
      <main>
        <section id="sv-works">
          <div className="sv-heading">
            <h2>作品索引 <sup>({order(projects.length - 1)})</sup></h2>
            <div role="group" aria-label="作品排列">
              <button aria-pressed={!list} onClick={() => setList(false)}>圖集</button>
              <button aria-pressed={list} onClick={() => setList(true)}>清單</button>
            </div>
          </div>
          <div className={list ? 'sv-list' : 'sv-gallery'}>
            {projects.map(p => (
              <button key={p.id} onClick={() => show(p)} aria-label={'開啟' + p.name + '詳情'}>
                <span className="sv-image"><img alt={p.alt} src={photo(p.id)} /></span>
                <strong>{p.name}</strong>
                <span>{p.kind}　/　{p.year}</span>
                <Arrow />
              </button>
            ))}
          </div>
        </section>
        <section id="sv-about">
          <img src={photo('model')} alt="汐序團隊製作潮界之屋的等高線模型" loading="lazy" />
          <div>
            <p className="sv-kicker">汐序建築　 /　 Studio</p>
            <h2>把一年的風向，<br />畫進第一張平面圖。</h2>
            <p>汐序是位於臺北的建築與空間設計團隊。我們從踏查開始，記錄基地的風、日照和人們走過的路，再用一座座手工模型推敲開窗與屋簷的位置。</p>
            <button className="sv-action" onClick={() => enquire(current)}>討論你的計畫 <Arrow /></button>
          </div>
        </section>
      </main>
      <footer>
        <span>© SEVRA　虛構示範品牌</span>
        <Link to={home}>返回展示中心</Link>
        <button onClick={() => scrollTo('sv-top')}>回頂端 ↑</button>
      </footer>
      <dialog aria-labelledby="sv-dialog-title" ref={modal} onClose={() => setPanel(null)}
        onClick={e => { if (e.target === e.currentTarget) modal.current?.close() }}>
        <div>
          <button className="sv-close" aria-label="關閉" onClick={() => modal.current?.close()}>×</button>
          {panel?.mode === 'detail' && <ProjectInfo project={panel.project} enquire={() => enquire(panel.project)} />}
          {panel?.mode === 'enquire' && <Enquiry initial={panel.project} />}
        </div>
      </dialog>
    </div>
  )
}
