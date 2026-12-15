import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Reveal, scrollTo, useDemoDialog } from '../shared.tsx'
import { colors, image } from './assets.ts'
import { CloserLook } from './CloserLook.tsx'
import { Highlights } from './Highlights.tsx'

import { Soundscape } from './Soundscape.tsx'
import '@fontsource-variable/manrope'
import './one.css'

const specs = [
  ['降噪', '主動降噪＋通透模式'],
  ['續航', '最長 30 小時（示範數值）'],
  ['連線', '藍牙，可同時連兩台裝置'],
  ['重量', '約 250 公克（示範數值）'],
  ['盒內物品', '耳機、收納袋、充電線'],
]

const stories = [
  ['自家調校的單體。', '低頻往下延伸得更深，中頻的人聲站在前面，高頻清楚但不刺耳。'],
  ['即時調整等化。', '耳罩內的麥克風聽你實際聽到的聲音，依配戴狀況微調。'],
  ['空間感音場。', '看影片時聲音像從畫面方向傳來，轉頭也跟著定位。'],
]

const modes = [
  { id: 'anc', name: '主動降噪', note: '把捷運與冷氣的聲音壓到最低，音量不用開大也聽得清楚。' },
  { id: 'open', name: '通透模式', note: '讓周遭的聲音自然傳進來，不用摘下耳機就能對話。' },
]

const stats = [
  ['最長', '30 小時', '聆聽時間', '開啟降噪時的示範數值。'],
  ['充電', '5 分鐘', '可聽 1.5 小時', '出門前插一下就夠用（示範數值）。'],
  ['同時', '2 台', '裝置連線', '筆電開會、手機來電，自動切換。'],
]

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.14])
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  return (
    <header ref={ref} className="one-hero">
      <motion.div className="one-studio" style={reduced ? undefined : { scale, y }}>
        <img width="1672" height="941" src={import.meta.env.BASE_URL + 'one-studio.webp'} alt="聆 One 耳罩耳機" fetchPriority="high" />
      </motion.div>
      <div className="one-hero-copy">
        <span className="one-kicker">Wireless headphones</span>
        <p>聆 <span>One</span></p>
        <h1>聆聽，重新打磨。</h1>
        <div className="one-order">
          <button className="one-button" onClick={() => scrollTo('buy')}>立即選購 <span aria-hidden="true">↗</span></button>
          NT$ 6,990
        </div>
      </div>
      <div className="one-bottom">
        <button className="one-scroll" onClick={() => scrollTo('highlights')} aria-label="探索產品亮點">
          <svg width="17" height="25" stroke="currentColor" fill="none" aria-hidden="true"><path d="M8 0v23M1 16l7 7 7-7"/></svg>
          Explore
        </button>
        <Soundscape />
      </div>
    </header>
  )
}

function Sound() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.4, 1])
  return (
    <section className="one-sound one-wrap">
      <div className="one-detail" ref={ref}>
        <motion.div style={reduced ? undefined : { scale }}>
          <img width="1254" height="1254" src={import.meta.env.BASE_URL + 'one-macro.webp'} alt="耳罩外側的金屬飾板" loading="lazy" />
        </motion.div>
      </div>
      <Reveal>
        <span className="one-kicker">Acoustics</span>
        <h2>聲音，藏在細節裡。</h2>
        {stories.map(([lead, rest]) => <p key={lead}><b>{lead}</b>{rest}</p>)}
      </Reveal>
    </section>
  )
}

function Noise() {
  const [mode, setMode] = useState(modes[0])
  return (
    <section id="noise" data-mode={mode.id}>
      <img width="1672" height="941" src={import.meta.env.BASE_URL + 'one-listener.webp'} alt="戴上聆 One，閉眼聆聽" loading="lazy" />
      <Reveal>
        <span className="one-kicker">Listening modes</span>
        <h2>讓噪音退場。</h2>
        <div className="one-modes">
          {modes.map(option => (
            <button key={option.id} aria-pressed={option.id === mode.id} onClick={() => setMode(option)}>{option.name}</button>
          ))}
        </div>
        <p key={mode.id} aria-live="polite">{mode.note}</p>
      </Reveal>
    </section>
  )
}

export default function ProductPage() {
  const { state } = useLocation()
  const home = { pathname: '/', search: state?.portalSearch }
  const { openDialog, dialogElement } = useDemoDialog('bg-black text-white', 'text-[#1D1D1F]')
  const [color, setColor] = useState(colors[0])
  const [part, setPart] = useState('color')
  useEffect(() => { document.documentElement.scrollTop = 0 }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="one">
        <div className="demo-strip">
          <Link to={home}>← 返回展示中心</Link>
          <span>展示版，資料不會儲存</span>
        </div>
        <nav aria-label="產品選單">
          <strong>
            <svg width="34" height="32" aria-hidden="true" viewBox="0 0 34 32" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <path d="M3 16v5m5-11v16m5-21v18m5-17v22m5-18v13m5-10v5"/>
            </svg>
            LING
          </strong>
          {[['highlights', '總覽'], ['closer', '外觀'], ['spec', '規格'], ['buy', '購買']].map(([id, label]) =>
            <button key={id} onClick={() => scrollTo(id)}>{label}</button>)}
        </nav>
        <main>
          <Hero />
          <Highlights />
          <CloserLook color={color} setColor={setColor} open={part} setOpen={setPart} />
          <Sound />
          <Noise />
          <section className="one-wrap one-stats">
            <span className="one-kicker">Everyday use</span>
            <h2>毫不費力。</h2>
            <div>
              {stats.map(([lead, value, label, note], index) => (
                <Reveal key={label} delay={index * .1}>
                  {lead}<b>{value}</b>{label}<p>{note}</p>
                </Reveal>
              ))}
            </div>
          </section>
          <section id="spec" className="one-wrap">
            <div><span className="one-kicker">Specifications</span><h2>規格</h2></div>
            <dl>
              {specs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
            </dl>
          </section>
          <section id="buy">
            <img {...image('hero-' + color.id)} alt={color.name + '耳機預購示意'} loading="lazy" />
            <div>
              <span className="one-kicker">Your selection</span>
              <h2>聆 One</h2>
              <p>{color.name}　 /　 NT$ 6,990</p>
              <button className="one-button" onClick={e => openDialog(e, '聆 One · ' + color.name + ' ／ NT$ 6,990。這是展示版本，不會建立訂單或收款。', '預購確認')}>立即預購</button>
              <button className="one-edit" onClick={() => { setPart('color'); scrollTo('closer') }}>變更外觀</button>
            </div>
          </section>
        </main>
        <footer>聆 One 為虛構示範產品，規格與價格皆為示範內容。<Link to={home}>返回展示中心 ↑</Link></footer>
        {dialogElement}
      </div>
    </MotionConfig>
  )
}
