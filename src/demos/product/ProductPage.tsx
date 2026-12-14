import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pill, Reveal, scrollTo, useDemoDialog } from '../shared.tsx'
import { headline, image } from './assets.ts'
import { CloserLook } from './CloserLook.tsx'
import { Highlights } from './Highlights.tsx'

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

/** 滿版主視覺：產品圖隨捲動拉遠，左下標語、右下價格與購買 */
function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 0.8])
  const y = useTransform(scrollYProgress, [0, 1], [0, 140])

  return (
    <header ref={ref} className="relative flex h-[calc(100svh-3.5rem)] min-h-[620px] flex-col overflow-hidden bg-black text-[#F5F5F7]">
      <motion.div className="flex min-h-0 flex-1 items-center justify-center pt-6" style={reduced ? undefined : { scale, y }}>
        <motion.img
          {...image('hero-silver')}
          alt="聆 One 耳罩耳機"
          className="h-full w-full max-w-[1100px] object-contain"
          initial={{ opacity: 0, scale: 1.25 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-wrap items-end justify-between gap-5 px-6 pb-12">
        <Reveal className="flex flex-col gap-1">
          <p className="text-[clamp(20px,2.4vw,28px)] font-semibold">聆 One</p>
          <h1 className="text-[clamp(38px,6.4vw,84px)] leading-[1.1] font-semibold tracking-tight">聆聽，重新打磨。</h1>
        </Reveal>
        <div className="flex items-center gap-4 rounded-full bg-[#1D1D1F] py-2 pr-2 pl-6">
          <span className="text-[17px] whitespace-nowrap">NT$ 6,990</span>
          <button type="button" className="cursor-pointer rounded-full bg-[#0071E3] px-6 py-2.5 font-medium whitespace-nowrap text-white" onClick={() => scrollTo('buy')}>
            立即選購
          </button>
        </div>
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
    <section className="overflow-hidden bg-black px-6 py-32 text-[#F5F5F7]">
      <Reveal className="mx-auto max-w-[1080px]">
        <h2 className={headline}>聲音，藏在細節裡。</h2>
      </Reveal>
      <div ref={ref} className="mx-auto max-w-[1080px]">
        <motion.div style={reduced ? undefined : { scale }}>
          <img {...image('detail')} alt="耳罩外側的金屬飾板" loading="lazy" className="mx-auto h-auto w-full max-w-[900px]" />
        </motion.div>
      </div>
      <div className="mx-auto grid max-w-[1080px] gap-10 md:grid-cols-3">
        {stories.map(([lead, rest], index) => (
          <Reveal key={lead} delay={index * 0.15}>
            <p className="text-[19px] leading-relaxed font-medium text-[#86868B]">
              <span className="text-[#F5F5F7]">{lead}</span>
              {rest}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Noise() {
  const [mode, setMode] = useState(modes[0])

  return (
    <section id="noise" className="bg-[#F5F5F7] px-6 py-32 text-center">
      <Reveal>
        <h2 className={headline}>讓噪音退場。</h2>
      </Reveal>
      <div className="relative mx-auto mt-12 flex aspect-[2/1] w-full max-w-[900px] items-center justify-center">
        {[100, 80, 60, 40].map((size, index) => (
          <span
            key={size}
            aria-hidden="true"
            className={`absolute rounded-[50%] border-2 transition-all duration-700 motion-safe:animate-pulse ${mode.id === 'anc' ? 'border-[#0071E3]' : 'scale-75 border-dashed border-[#86868B]'}`}
            style={{ width: `${size}%`, height: `${size}%`, opacity: 0.15 + index * 0.2, animationDelay: `${index * 0.3}s` }}
          />
        ))}
        <img {...image('front')} alt="聆 One 降噪示意" loading="lazy" className="relative h-auto w-[46%]" />
      </div>
      <div className="mx-auto mt-10 inline-flex gap-1 rounded-full bg-[#E8E8ED] p-1">
        {modes.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === mode.id}
            className={`cursor-pointer rounded-full px-6 py-3 font-medium transition ${option.id === mode.id ? 'bg-white shadow' : ''}`}
            onClick={() => setMode(option)}
          >
            {option.name}
          </button>
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-[520px] text-[19px] leading-relaxed text-[#424245]">{mode.note}</p>
    </section>
  )
}

export default function ProductPage() {
  const { openDialog, dialogElement } = useDemoDialog('bg-[#0071E3] text-white', 'text-[#1D1D1F]')

  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white font-[Inter,'Noto_Sans_TC',sans-serif] text-[#1D1D1F]">
        <div className="flex justify-between gap-4 bg-black px-5 py-2 text-xs text-white">
          <Link to="/">← 返回作品集</Link>
          <span>展示版，資料不會儲存</span>
        </div>
        <nav aria-label="產品選單" className="sticky top-0 z-20 h-14 border-b border-black/10 bg-[#FBFBFD]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-full max-w-[1080px] items-center justify-between gap-3 px-4 text-xs">
            <strong className="text-[21px] font-semibold whitespace-nowrap">聆 One</strong>
            <div className="flex items-center gap-4 sm:gap-7">
              {[
                ['highlights', '總覽'],
                ['closer', '外觀'],
                ['spec', '規格'],
              ].map(([id, label]) => (
                <button key={id} type="button" className="cursor-pointer whitespace-nowrap" onClick={() => scrollTo(id)}>
                  {label}
                </button>
              ))}
              <button type="button" className="cursor-pointer rounded-full bg-[#0071E3] px-3 py-1 whitespace-nowrap text-white" onClick={() => scrollTo('buy')}>
                購買
              </button>
            </div>
          </div>
        </nav>

        <Hero />
        <Highlights />
        <CloserLook />
        <Sound />
        <Noise />

        <section className="bg-white px-6 py-32">
          <div className="mx-auto max-w-[1080px]">
            <h2 className={`${headline} pb-16`}>毫不費力。</h2>
            <div className="grid gap-12 md:grid-cols-3">
              {stats.map(([before, value, after, note], index) => (
                <Reveal key={value} delay={index * 0.15} className="flex flex-col gap-4 border-t border-[#D2D2D7] pt-8">
                  <p className="text-[28px] leading-tight font-semibold">
                    {before}
                    <span className="block text-[clamp(48px,5.5vw,72px)] tracking-tight">{value}</span>
                    {after}
                  </p>
                  <p className="text-[#86868B]">{note}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="spec" className="scroll-mt-14 bg-[#F5F5F7] px-6 py-28">
          <Reveal className="mx-auto flex max-w-[1080px] flex-col">
            <h2 className={`${headline} pb-10`}>規格</h2>
            <dl>
              {specs.map(([name, value]) => (
                <div key={name} className="grid gap-2 border-t border-[#D2D2D7] py-7 text-[17px] sm:grid-cols-[1fr_2fr]">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="text-[#424245]">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <section id="buy" className="scroll-mt-14 px-6 py-32 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h2 className={headline}>聆 One</h2>
            <p className="text-2xl">NT$ 6,990（示範價格）</p>
            <button type="button" className={`${pill} bg-[#0071E3] text-white`} onClick={(event) => openDialog(event, '展示版本，不會建立訂單或收款。')}>
              立即預購
            </button>
          </Reveal>
        </section>

        <footer className="bg-[#F5F5F7] px-6 py-7 text-center text-xs text-[#86868B]">聆 One 為虛構示範產品，規格與價格皆為示範內容。</footer>
        {dialogElement}
      </div>
    </MotionConfig>
  )
}
