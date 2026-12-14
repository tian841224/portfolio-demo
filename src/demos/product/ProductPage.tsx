import { MotionConfig, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pill, Reveal, scrollTo, useDemoDialog } from '../shared.tsx'

// 圖片由 scripts/render-product.mjs 算出，放在 public/product/
const image = (name: string) => `${import.meta.env.BASE_URL}product/${name}.png`

const colors = [
  { id: 'silver', name: '月光銀', swatch: '#C7C7CC' },
  { id: 'night', name: '深海藍', swatch: '#26344F' },
  { id: 'sand', name: '暖沙', swatch: '#C9A87E' },
]

const statement = ['戴上的瞬間，', '世界退到很遠的地方。', '人聲清楚、低頻扎實，', '每一個細節都回到耳邊。']

const specs = [
  ['降噪', '主動降噪＋通透模式'],
  ['續航', '最長 30 小時（示範數值）'],
  ['連線', '藍牙，可同時連兩台裝置'],
  ['重量', '約 250 公克（示範數值）'],
  ['盒內物品', '耳機、收納袋、充電線'],
]

const heading = 'text-[clamp(34px,5vw,64px)] leading-tight font-bold tracking-tight'

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.72])
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])

  return (
    <header ref={ref} className="flex flex-col items-center gap-4 overflow-hidden bg-black px-6 pt-20 pb-10 text-center text-[#F5F5F7]">
      <Reveal className="flex flex-col items-center gap-4">
        <h1 className="text-[clamp(56px,10vw,128px)] leading-none font-black tracking-tight">聆 One</h1>
        <p className="text-[clamp(20px,3vw,32px)] font-medium">安靜，是最好的聲音。</p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <button type="button" className={`${pill} bg-[#2997FF] font-bold text-black`} onClick={() => scrollTo('buy')}>
            前往預購
          </button>
          <button type="button" className={`${pill} border border-[#2997FF] text-[#2997FF]`} onClick={() => scrollTo('highlight')}>
            了解特色
          </button>
        </div>
      </Reveal>
      <motion.div className="w-full max-w-[720px]" style={reduced ? undefined : { scale, y }}>
        <motion.img
          src={image('hero-silver')}
          alt="聆 One 耳罩耳機"
          width={1400}
          height={1260}
          className="h-auto w-full"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>
    </header>
  )
}

function Phrase({ progress, index, children }: { progress: MotionValue<number>; index: number; children: string }) {
  const start = index / statement.length
  const opacity = useTransform(progress, [start * 0.8, (start + 1 / statement.length) * 0.8], [0.18, 1])
  return <motion.span style={{ opacity }}>{children}</motion.span>
}

/** 畫面固定，文字隨捲動一句一句亮起 */
function Highlight() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section ref={ref} id="highlight" className={`scroll-mt-14 bg-white ${reduced ? 'py-32' : 'h-[220vh]'}`}>
      <div className={reduced ? '' : 'sticky top-14 flex h-[calc(100svh-3.5rem)] items-center'}>
        <p className="mx-auto max-w-[880px] px-6 text-[clamp(30px,4.6vw,56px)] leading-relaxed font-bold">
          {statement.map((phrase, index) =>
            reduced ? (
              <span key={phrase}>{phrase}</span>
            ) : (
              <Phrase key={phrase} progress={scrollYProgress} index={index}>
                {phrase}
              </Phrase>
            ),
          )}
        </p>
      </div>
    </section>
  )
}

function Detail() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.35, 1])

  return (
    <section ref={ref} className="flex flex-col items-center overflow-hidden bg-black px-6 py-16 text-center text-[#F5F5F7]">
      <motion.img src={image('detail')} alt="耳罩外側的金屬飾板" width={1400} height={1260} loading="lazy" className="h-auto w-full max-w-[820px]" style={reduced ? undefined : { scale }} />
      <p className="relative max-w-[520px] text-lg leading-loose text-[#A1A1A6]">一體成形的耳罩外殼，金屬飾板輕點即可操作。</p>
    </section>
  )
}

function NoiseCancelling() {
  return (
    <section className="flex flex-col items-center gap-8 bg-black px-6 py-28 text-center text-[#F5F5F7]">
      <Reveal>
        <h2 className={heading}>
          主動降噪。
          <br />
          吵雜留在外面。
        </h2>
      </Reveal>
      <div className="relative flex aspect-[2/1] w-full max-w-[900px] items-center justify-center">
        {[100, 80, 60, 40, 20].map((size, index) => (
          <span
            key={size}
            aria-hidden="true"
            className="absolute rounded-[50%] border-2 border-[#2997FF] motion-safe:animate-pulse"
            style={{ width: `${size}%`, height: `${size}%`, opacity: 0.12 + index * 0.17, animationDelay: `${index * 0.3}s` }}
          />
        ))}
        <img src={image('front')} alt="聆 One 正面" width={1400} height={1260} loading="lazy" className="relative h-auto w-[34%]" />
      </div>
      <p className="max-w-[520px] text-lg leading-loose text-[#A1A1A6]">捷運、冷氣、鍵盤聲，依環境自動調整。想聽見周遭時，按一下就切換通透模式。</p>
    </section>
  )
}

const wave = (
  <div aria-hidden="true" className="flex h-36 items-center gap-3">
    {[24, 44, 80, 52, 112, 68, 130, 90, 118, 60, 96, 44].map((height, index) => (
      <span key={index} className="w-2.5 rounded-full bg-[#0A66C2] motion-safe:animate-pulse" style={{ height, animationDelay: `${index * 0.12}s` }} />
    ))}
  </div>
)
const battery = (
  <svg viewBox="0 0 320 150" className="w-full max-w-80" aria-hidden="true">
    <rect x="10" y="30" width="270" height="90" rx="26" fill="none" stroke="#1D1D1F" strokeWidth="8" />
    <rect x="290" y="58" width="16" height="34" rx="6" fill="#1D1D1F" />
    <rect x="26" y="46" width="214" height="58" rx="14" fill="#1F9D57" />
  </svg>
)
const touch = (
  <div aria-hidden="true" className="flex h-44 w-44 items-center justify-center rounded-full border border-white/25">
    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/50">
      <span className="h-12 w-12 rounded-full bg-[#F5F5F7] motion-safe:animate-pulse" />
    </div>
  </div>
)

const features = [
  { title: '聲音', note: '低頻有力，高音不刺。', art: wave, tone: 'bg-white' },
  { title: '續航', note: '充一次，用好幾天。', art: battery, tone: 'bg-white' },
  { title: '觸控', note: '輕點播放，滑動調音量。', art: touch, tone: 'bg-[#1D1D1F] text-[#F5F5F7]' },
  {
    title: '舒適',
    note: '寬頭帶分散重量，戴久不壓。',
    art: <img src={image('hero-sand')} alt="暖沙色的聆 One" width={1400} height={1260} loading="lazy" className="h-auto w-full max-w-64" />,
    tone: 'bg-white',
  },
]

function ColorPicker() {
  const [color, setColor] = useState(colors[0])

  return (
    <section id="color" className="flex scroll-mt-14 flex-col items-center gap-8 px-6 py-28 text-center">
      <h2 className={heading}>挑一個你的顏色。</h2>
      <motion.img
        key={color.id}
        src={image(`hero-${color.id}`)}
        alt={`聆 One ${color.name}`}
        width={1400}
        height={1260}
        className="h-auto w-full max-w-[560px]"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      />
      <p className="text-lg font-medium">{color.name}</p>
      <div className="flex gap-4">
        {colors.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-label={option.name}
            aria-pressed={option.id === color.id}
            className={`h-11 w-11 cursor-pointer rounded-full border-2 border-white ring-2 ${option.id === color.id ? 'ring-[#0066CC]' : 'ring-transparent'}`}
            style={{ background: option.swatch }}
            onClick={() => setColor(option)}
          />
        ))}
      </div>
    </section>
  )
}

export default function ProductPage() {
  const { openDialog, dialogElement } = useDemoDialog('bg-[#0066CC] text-white', 'text-[#1D1D1F]')

  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white text-[#1D1D1F]">
        <div className="flex justify-between gap-4 bg-black px-5 py-2 text-xs text-white">
          <Link to="/">← 返回作品集</Link>
          <span>展示版，資料不會儲存</span>
        </div>
        <nav aria-label="產品選單" className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-[#F5F5F7]/85 px-[max(16px,calc(50%-520px))] text-sm backdrop-blur">
          <strong className="text-xl whitespace-nowrap">聆 One</strong>
          <div className="flex items-center gap-4 sm:gap-7">
            {[
              ['highlight', '特色'],
              ['color', '顏色'],
              ['spec', '規格'],
            ].map(([id, label]) => (
              <button key={id} type="button" className="cursor-pointer whitespace-nowrap" onClick={() => scrollTo(id)}>
                {label}
              </button>
            ))}
            <button type="button" className="cursor-pointer rounded-full bg-[#0066CC] px-4 py-1.5 whitespace-nowrap text-white" onClick={() => scrollTo('buy')}>
              購買
            </button>
          </div>
        </nav>

        <Hero />
        <Highlight />
        <Detail />
        <NoiseCancelling />

        <section className="grid gap-3 bg-[#F5F5F7] p-3 md:grid-cols-2">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 2) * 0.15}>
              <div className={`flex h-full min-h-[420px] flex-col items-center justify-between gap-6 rounded-[28px] px-8 py-12 text-center ${feature.tone}`}>
                <div className="flex flex-col gap-2.5">
                  <h3 className="text-4xl font-bold">{feature.title}</h3>
                  <p className="text-lg font-light">{feature.note}</p>
                </div>
                {feature.art}
              </div>
            </Reveal>
          ))}
        </section>

        <ColorPicker />

        <section id="spec" className="scroll-mt-14 bg-[#F5F5F7] px-6 py-28">
          <Reveal className="mx-auto flex max-w-[760px] flex-col">
            <h2 className={`${heading} pb-10 text-center`}>規格</h2>
            <dl>
              {specs.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-4 border-b border-[#D2D2D7] py-6 text-lg">
                  <dt className="shrink-0 text-[#6E6E73]">{name}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <section id="buy" className="scroll-mt-14 px-6 py-32 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h2 className={heading}>聆 One</h2>
            <p className="text-2xl">NT$ 6,990（示範價格）</p>
            <button type="button" className={`${pill} bg-[#0066CC] text-white`} onClick={(event) => openDialog(event, '展示版本，不會建立訂單或收款。')}>
              立即預購
            </button>
          </Reveal>
        </section>

        <footer className="bg-[#F5F5F7] px-6 py-7 text-center text-[13px] text-[#6E6E73]">聆 One 為虛構示範產品</footer>
        {dialogElement}
      </div>
    </MotionConfig>
  )
}
