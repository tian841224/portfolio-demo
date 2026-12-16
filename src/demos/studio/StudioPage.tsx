import { Reader, useWide, type Sheet } from '../WideView.tsx'
import './archive.css'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Contact, Reveal, scrollTo } from '../shared.tsx'
import { photo, projects, type Project } from './projects.ts'
import './studio.css'

const order = (i: number) => String(i + 1).padStart(2, '0')

function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
    >
      <path transform={'rotate(' + angle + ' 12 12)'} d="M2 12H21M12 3l9 9-9 9" />
    </svg>
  )
}

function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 36" width="45" fill="currentColor">
      <path d="M0 23 20 3h13L13 23l5 5 20-20 7 7-20 20H12zM30 35l18-18v13l-5 5z" />
    </svg>
  )
}

function ProjectInfo({ project }: { project: Project }) {
  return (
    <>
      <img className="sv-detail-photo" src={photo(project.id)} alt={project.alt} />
      <div className="sv-detail-text">
        <p className="sv-kicker">
          {project.en} &nbsp; / &nbsp; {project.year}
        </p>
        <h2 id="sv-dialog-title">{project.name}</h2>
        <p>{project.story}</p>
        <dl>
          <div>
            <dt>座落</dt>
            <dd>{project.place}</dd>
          </div>
          <div>
            <dt>類型</dt>
            <dd>{project.kind}</dd>
          </div>
          <div>
            <dt>面積</dt>
            <dd>{project.area} m²</dd>
          </div>
          <div>
            <dt>主要材料</dt>
            <dd>{project.material}</dd>
          </div>
        </dl>
      </div>
    </>
  )
}

export default function StudioPage() {
  const { state } = useLocation()
  const home = { pathname: '/', search: state?.portalSearch }
  const [index, setIndex] = useState(0)
  const [list, setList] = useState(false)
  const [panel, setPanel] = useState<Project | null>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const current = projects[index]
  const cycle = (step: number) => setIndex((i) => (i + step + projects.length) % projects.length)

  const wide = useWide()
  const [sheet, setSheet] = useState<Sheet | null>(null)
  useEffect(() => {
    document.documentElement.scrollTop = 0
    setSheet(null)
    setPanel(null)
  }, [wide])
  useEffect(() => {
    if (!panel || !modal.current) return
    const dialog = modal.current
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    dialog.querySelector('button')?.focus({ preventScroll: true })
  }, [panel])

  const about = (
    <>
      <img src={photo('model')} alt="汐序團隊製作潮界之屋的等高線模型" loading="lazy" />
      <div>
        <p className="sv-kicker">汐序建築　 /　 Studio</p>
        <h2>
          把一年的風向，
          <br />
          畫進第一張平面圖。
        </h2>
        <p>
          汐序是位於臺北的建築與空間設計團隊。我們從踏查開始，記錄基地的風、日照和人們走過的路，再用一座座手工模型推敲開窗與屋簷的位置。
        </p>
      </div>
    </>
  )
  const method = (
    <>
      <h2>從基地到落成</h2>
      <dl>
        <div>
          <dt>測繪與訪談</dt>
          <dd>
            沿著使用者每天進出的路走一遍，記錄不同時段的光線和停留的位置。第一份圖面會同時標上基地條件與日常活動。
          </dd>
        </div>
        <div>
          <dt>比例模型</dt>
          <dd>從研究周圍量體的街廓模型，逐步放大到一扇窗的剖面。把不同開口放在同一束光下，對照陰影落在室內的深度。</dd>
        </div>
        <div>
          <dt>現場與回訪</dt>
          <dd>
            施工期間與工班一起打樣，確認材料交接與尺度。入住一季後，我們回去看看哪些門窗經常打開，哪些角落多了一把椅子。
          </dd>
        </div>
      </dl>
    </>
  )
  const contact = <Contact brand="sevra" address="台北市大安區汐序街 32 號 3 樓" note="汐序建築 SEVRA（示範品牌）" />

  if (wide) {
    const details = () => setSheet({ title: current.en, content: <ProjectInfo project={current} /> })
    return (
      <div className="archive-sevra">
        <main
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') cycle(-1)
            if (e.key === 'ArrowRight') cycle(1)
          }}
        >
          <aside>
            <h1>SEVRA</h1>
            <p>
              <Mark />
              汐序建築
            </p>
            <nav aria-label="作品索引">
              <div>作品索引　 /　 Projects</div>
              {projects.map((p, i) => (
                <button key={p.id} aria-current={index === i} onClick={() => setIndex(i)}>
                  <small>{order(i)}</small>
                  <span>
                    {p.name}
                    <em>{p.en}</em>
                  </span>
                  {i === index && <Arrow angle={0} />}
                </button>
              ))}
            </nav>
            <button
              className="open-journal"
              onClick={() =>
                setSheet({
                  title: '汐序建築',
                  content: (
                    <article>
                      {about}
                      {method}
                    </article>
                  ),
                })
              }
            >
              事務所與設計流程 <Arrow />
            </button>
            <button
              className="open-visit"
              onClick={() => setSheet({ title: '聯絡汐序', format: 'slip', content: <article>{contact}</article> })}
            >
              聯絡資訊 <Arrow />
            </button>
          </aside>
          <div className="drawing">
            <header>
              <span>
                {order(index)} / {order(projects.length - 1)}
              </span>
              <span>
                {current.kind}　/　{current.place}　{current.year}
              </span>
              <button aria-label="上一件作品" onClick={() => cycle(-1)}>
                <Arrow angle={180} />
              </button>
              <button aria-label="下一件作品" onClick={() => cycle(1)}>
                <Arrow angle={0} />
              </button>
            </header>
            <figure key={current.id} aria-live="polite">
              <button onClick={details} aria-label={'查看' + current.name}>
                <img alt={current.alt} src={photo(current.id)} />
              </button>
              <figcaption>
                <div>
                  <small>現場手記　/　{current.name}</small>
                  <h2>{current.observation}</h2>
                </div>
                <p>{current.note}</p>
                <button onClick={details}>
                  {current.area} m²
                  <br />
                  作品詳情　↗
                </button>
              </figcaption>
            </figure>
          </div>
        </main>
        {sheet && <Reader id="studio-01" sheet={sheet} close={() => setSheet(null)} />}
      </div>
    )
  }
  return (
    <div className="sevra">
      <header
        id="sv-top"
        className="sv-hero"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') cycle(-1)
          if (e.key === 'ArrowRight') cycle(1)
        }}
        onTouchStart={(event) => {
          const point = event.touches[0]
          touch.current = { x: point.clientX, y: point.clientY }
        }}
        onTouchEnd={(event) => {
          if (!touch.current) return
          const point = event.changedTouches[0]
          const dx = point.clientX - touch.current.x
          if (Math.abs(dx) > Math.max(55, Math.abs(point.clientY - touch.current.y))) cycle(dx < 0 ? 1 : -1)
          touch.current = null
        }}
      >
        <div className="sv-top">
          <div className="sv-brand">
            <Mark />
            汐序建築
          </div>
          <nav aria-label="事務所導覽">
            <button onClick={() => scrollTo('sv-works')}>作品索引</button>
            <button onClick={() => scrollTo('sv-about')}>事務所</button>
            <button onClick={() => scrollTo('contact')}>
              聯絡資訊 <Arrow angle={90} />
            </button>
          </nav>
        </div>
        <div className="sv-print">
          <h1>SEVRA</h1>
          <p className="sv-subtitle">Architecture &amp; Spatial Design</p>
        </div>
        <div className="sv-canvas">
          {projects.map((p, i) => (
            <img
              key={p.id}
              src={photo(p.id)}
              alt={p.alt}
              fetchPriority={i ? 'low' : 'high'}
              className="sv-hero-img"
              aria-hidden={index !== i}
            />
          ))}
        </div>
        <div className="sv-bottom">
          <div aria-live="polite" key={current.id} className="sv-project">
            <p>
              {order(index)} / {order(projects.length - 1)}
              <span />
              {current.place}　{current.year}
            </p>
            <button onClick={() => setPanel(current)} aria-label={'查看' + current.name}>
              {current.name} <em lang="en">{current.en}</em> <Arrow />
            </button>
          </div>
          <div className="sv-controls" role="group" aria-label="切換主視覺">
            <button aria-label="上一件作品" onClick={() => cycle(-1)}>
              <Arrow angle={180} />
            </button>
            {projects.map((p, i) => (
              <button key={p.id} aria-label={'切換至' + p.name} aria-pressed={index === i} onClick={() => setIndex(i)}>
                <img alt="" src={photo(p.id)} />
              </button>
            ))}
            <button aria-label="下一件作品" onClick={() => cycle(1)}>
              <Arrow angle={0} />
            </button>
          </div>
        </div>
      </header>
      <main>
        <section id="sv-works">
          <div className="sv-heading">
            <h2>
              作品索引 <sup>({order(projects.length - 1)})</sup>
            </h2>
            <div role="group" aria-label="作品排列">
              <button aria-pressed={!list} onClick={() => setList(false)}>
                圖集
              </button>
              <button aria-pressed={list} onClick={() => setList(true)}>
                清單
              </button>
            </div>
          </div>
          <div className={list ? 'sv-list' : 'sv-gallery'}>
            {projects.map((p) => (
              <button key={p.id} onClick={() => setPanel(p)} aria-label={'開啟' + p.name + '詳情'}>
                <span className="sv-image">
                  <img alt={p.alt} src={photo(p.id)} />
                </span>
                <strong>{p.name}</strong>
                <span>
                  {p.kind}　/　{p.year}
                </span>
                <Arrow />
              </button>
            ))}
          </div>
        </section>
        <section id="sv-notes">
          <div className="sv-heading">
            <h2>現場手記</h2>
            <p className="sv-kicker">Field notes</p>
          </div>
          <div className="sv-notes">
            {projects.map((project, i) => (
              <Reveal key={project.id}>
                <p className="sv-kicker">
                  {order(i)}　/　{project.name}
                </p>
                <h3>{project.observation}</h3>
                <p>{project.note}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <section id="sv-about">{about}</section>
        <section className="sv-method">{method}</section>
      </main>
      <footer id="contact">
        {contact}
        <Link to={home} state={state?.portalSearch !== undefined ? { focusDemo: 'studio-01' } : null}>
          返回展示中心
        </Link>
        <button onClick={() => scrollTo('sv-top')}>回頂端 ↑</button>
      </footer>
      <dialog
        aria-labelledby="sv-dialog-title"
        ref={modal}
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close()
        }}
      >
        <div>
          <button className="sv-close" aria-label="關閉" onClick={() => modal.current?.close()}>
            ×
          </button>
          {panel && <ProjectInfo project={panel} />}
        </div>
      </dialog>
    </div>
  )
}
