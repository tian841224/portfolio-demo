import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Contact, Reveal, scrollTo } from '../shared.tsx'
import { TeaMark, teaPhoto } from './Brand.tsx'
import { TeaFlight } from './TeaFlight.tsx'
import './tea.css'

function Arrow({ direction = 'right' }: { direction?: 'left' | 'down' | 'right' | 'up' }) {
  return <svg aria-hidden="true" className={'san-arrow san-' + direction} viewBox="0 0 40 14" fill="none" stroke="currentColor">
    <path d="M1 7H38M31 1L38 7L31 13" />
  </svg>
}

const sections = [
  ['garden', '茶園手記', '阿里山的一年', 'cover-sm'],
  ['flight', '四時茶譜', '春摘、冬摘與慢焙', 'flight'],
  ['brewing', '沖泡指南', '一壺，三道茶湯', 'detail-sm'],
  ['visit', '山上喝茶', '茶席時間與地址', 'room'],
] as const

function Navigation() {
  const { state } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  function goTo(id: string) {
    dialog.current?.close()
    document.getElementById(id)?.focus({ preventScroll: true })
    scrollTo(id)
  }

  return <>
    <nav className="san-spine" aria-label="山澗茶席導覽">
      <button className="san-top" onClick={() => goTo('san-home')} aria-label="山澗茶席，回到首頁"><TeaMark /></button>
      <button className="san-menu" aria-controls="san-contents" aria-expanded={open} aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); setOpen(true) }}>
        <span aria-hidden="true" />目錄
      </button>
      <Link to={{ pathname: '/', search: state?.portalSearch }}
        state={state?.portalSearch !== undefined ? { focusDemo: 'tea-01' } : null}
        aria-label="返回展示中心" className="san-return">
        <span>返回展示中心</span><Arrow direction="left" />
      </Link>
    </nav>
    <dialog id="san-contents" className="san-contents" ref={dialog} onClose={() => setOpen(false)}
      aria-label="山澗目錄" onClick={event => { if (event.currentTarget === event.target) dialog.current?.close() }}>
      <div>
        <div className="san-menu-top">
          <TeaMark />
          <button aria-label="關閉目錄" onClick={() => dialog.current?.close()}>
            <svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" aria-hidden><path d="M3 3L23 23M3 23L23 3"/></svg>
          </button>
        </div>
        {sections.map(([id, name, intro, image]) =>
          <button key={id} className="san-link" data-target={id} onClick={() => goTo(id)}>
            <img src={teaPhoto(image)} alt="" loading="lazy" />
            <span>{name}<small>{intro}</small></span>
            <Arrow />
          </button>)}
      </div>
    </dialog>
  </>
}

const scenes = [
  { image: 'pour', alt: '茶湯從小陶壺注入白瓷杯，水氣在茶桌前升起', lines: ['山中雲霧', '一盞回甘'] },
  { image: 'cover', alt: '山嵐環繞著阿里山茶園與茶寮', lines: ['霧散之後', '上山採茶'] },
  { image: 'room', alt: '窗前的木桌上擺著一壺兩杯，窗外是茶園', lines: ['臨窗入席', '看雲過山'] },
] as const

function TeaEntrance() {
  const [scene, setScene] = useState(0)
  const swipe = useRef<number | null>(null)
  const current = scenes[scene]
  function turn(step: number) {
    setScene(i => (i + step + scenes.length) % scenes.length)
  }
  function finishSwipe(event: PointerEvent) {
    if (swipe.current === null) return
    const distance = event.clientX - swipe.current
    if (Math.abs(distance) > 48) turn(distance < 0 ? 1 : -1)
    swipe.current = null
  }
  return <header className="san-entrance" id="san-home" tabIndex={-1} aria-label="山澗茶席">
    <div className="san-scenes" onPointerDown={event => { swipe.current = event.clientX }}
      onPointerCancel={() => { swipe.current = null }} onPointerUp={finishSwipe}>
      {scenes.map(({ image, alt }, i) =>
        <img key={image} className={'san-scene san-scene-' + image} src={teaPhoto(image)} alt={alt}
          aria-hidden={scene !== i} fetchPriority={i === 0 ? 'high' : 'low'} draggable={false} />)}
    </div>
    <p className="san-place">臺灣・阿里山<span lang="en">Alishan, Taiwan</span></p>
    <div className="san-poem" aria-live="polite" aria-atomic="true">
      <h1 key={current.image}><span>{current.lines[0]}</span><span>{current.lines[1]}</span></h1>
      <span className="san-seal" aria-hidden="true">山澗</span>
    </div>
    <div className="san-turn">
      <button aria-label="上一幅風景" onClick={() => turn(-1)}><Arrow direction="left" /></button>
      <span>0{scene + 1}</span><i aria-hidden="true" /><span>0{scenes.length}</span>
      <button aria-label="下一幅風景" onClick={() => turn(1)}><Arrow /></button>
    </div>
    <button className="san-enter" onClick={() => scrollTo('garden')}>入山讀茶<Arrow direction="down" /></button>
  </header>
}

function TeaGarden() {
  return <section className="san-garden" aria-label="茶園手記" tabIndex={-1} id="garden">
    <div className="san-hills">
      <Reveal className="san-estate">
        <img src={teaPhoto('cover')} alt="茶園沿山勢一行一行種在向陽坡" loading="lazy" />
      </Reveal>
      <Reveal className="san-pick" delay={.12}>
        <img src={teaPhoto('picking')} alt="採茶人的手指拈起一心二葉" loading="lazy" />
      </Reveal>
      <p><span className="san-mini">茶園手記</span> 從晨霧裡採回來</p>
    </div>
    <Reveal className="san-journal">
      <h2>同一面山坡的<br />兩本日曆</h2>
      <p>祖父在農民曆上記採茶日，母親在另一冊筆記裡記花期。兩本攤開來，有些年份先聞到山櫻花的氣味，有些年份茶芽已經冒頭，花才慢慢開。</p>
      <p>茶園沿著向陽坡地往上。上午採下的葉子攤在竹篩上，午後走進茶廠，能聞到青香漸漸轉甜。</p>
      <p>山澗的茶罐上一直印著實際採收的日子。每逢換季，我們會留下前一年的一小包茶，等新茶焙好，再並排沖給來山裡的客人喝。</p>
    </Reveal>
  </section>
}

function TeaRoom() {
  return <section className="san-room" tabIndex={-1} id="visit" aria-labelledby="san-visit-title">
    <img loading="lazy" src={teaPhoto('room')} alt="茶寮的木桌向著窗外的茶山" />
    <Reveal>
      <h2 id="san-visit-title">山上喝茶</h2>
      <p className="san-hours">10:00 <span>／</span> 14:00</p>
      <p>上午十點與午後兩點各開一席。<br />從溫壺到看葉底，留一個小時給一壺茶。</p>
      <p>茶席旁有一段平緩的石板小徑。<br />雨後地面濕滑時，改從廊下看山。</p>
      <Contact brand="tea" address="嘉義縣阿里山鄉山澗路 5 號" />
    </Reveal>
  </section>
}

export default function TeaPage() {
  useEffect(() => { document.documentElement.scrollTop = 0 }, [])
  return <MotionConfig reducedMotion="user">
    <div className="san">
      <Navigation />
      <TeaEntrance />
      <main>
        <TeaGarden />
        <TeaFlight />
        <TeaRoom />
      </main>
      <footer>
        <TeaMark />
        <span>品牌、茶席與聯絡資料皆為示意</span>
        <button onClick={() => scrollTo('san-home')}>回頁首<Arrow direction="up" /></button>
      </footer>
    </div>
  </MotionConfig>
}
