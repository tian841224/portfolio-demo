import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { eyebrow, photo, scrollTo } from './shared.tsx'

/** 緩慢旋轉的橢圓線條，純裝飾 */
export function Orbits({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 800 800" className={`pointer-events-none absolute ${className}`}>
      <g className="origin-center motion-safe:animate-[spin_60s_linear_infinite]" fill="none" stroke="currentColor">
        <ellipse cx="400" cy="400" rx="390" ry="190" />
        <ellipse cx="400" cy="400" rx="390" ry="190" transform="rotate(60 400 400)" />
        <ellipse cx="400" cy="400" rx="390" ry="190" transform="rotate(120 400 400)" />
      </g>
    </svg>
  )
}

/** 捲動時畫面固定：大字做 3D 傾斜上移，中間的小圖由下方浮起 */
export function Showcase() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const titleY = useTransform(scrollYProgress, [0, 1], ['32vh', '-6vh'])
  const imageY = useTransform(scrollYProgress, [0.15, 0.85], ['90vh', '0vh'])
  const rotateX = useTransform(scrollYProgress, [0, 0.8], [18, 0])
  const rotateY = useTransform(scrollYProgress, [0, 0.8], [-14, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1.15, 1])

  return (
    <section ref={ref} className={`relative bg-[#17122B] ${reduced ? '' : 'h-[240vh]'}`}>
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[520px] items-center justify-center overflow-hidden">
        <motion.img
          src={photo('band.webp')}
          alt="手上滴上精華油"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          style={reduced ? undefined : { scale }}
        />
        <motion.img
          src={photo('hair.webp')}
          alt=""
          loading="lazy"
          className="absolute h-[46vh] w-[min(240px,60vw)] object-cover shadow-2xl"
          style={reduced ? undefined : { y: imageY }}
        />
        <div className="relative [perspective:900px]">
          <motion.h2
            className="flex flex-col items-center gap-2 text-[clamp(44px,10vw,128px)] leading-tight font-light tracking-[0.3em] whitespace-nowrap text-white"
            style={reduced ? undefined : { y: titleY, rotateX, rotateY }}
          >
            <span>滋養</span>
            <span className="text-white/55">保濕</span>
            <span>修護</span>
          </motion.h2>
        </div>
      </div>
    </section>
  )
}

const roles = [
  { name: '髮型設計師', note: '先聊你的作息與整理習慣，再決定剪法。', image: 'intro.webp', alt: '髮型設計師修剪髮尾' },
  { name: '美容師', note: '每次護理前重新看膚況，不套固定流程。', image: 'skin.webp', alt: '美容師敷上面膜' },
  { name: '彩妝師', note: '依場合調整濃淡，保留你原本的樣子。', image: 'makeup.webp', alt: '彩妝師畫眼妝' },
]

/** 左側圖片固定，右側文字捲到哪一段就換哪一張，換圖時色塊向上收起 */
export function Team() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()

  return (
    <section id="team" className="scroll-mt-16 bg-linear-to-b from-[#F7ECF2] to-[#F3D9E6] px-5 py-24 sm:px-10">
      <div className="mx-auto grid max-w-[1080px] gap-x-16 md:grid-cols-2">
        <div className="sticky top-16 z-10 h-[38vh] self-start overflow-hidden md:top-24 md:h-[640px] md:max-h-[calc(100svh-8rem)]">
          {roles.map((role, index) => (
            <img
              key={role.image}
              src={photo(role.image)}
              alt={role.alt}
              aria-hidden={index !== active}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover ${index === active ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
          {!reduced && (
            <motion.div
              key={active}
              aria-hidden="true"
              data-testid="curtain"
              className="absolute inset-0 origin-top bg-[#A9C4CB]"
              initial={{ scaleY: 1 }}
              whileInView={{ scaleY: 0 }}
              transition={{ duration: 0.9, ease: [0.77, 0, 0.18, 1] }}
            />
          )}
        </div>
        <div className="text-center">
          <h2 className={`${eyebrow} pt-16 text-[#3B2A6B]`}>團隊介紹</h2>
          {/* 換圖以畫面中線判定，往回捲時圖片才會對到正在讀的段落 */}
          {roles.map((role, index) => (
            <motion.div key={role.name} viewport={{ margin: '-50% 0px -50% 0px' }} onViewportEnter={() => setActive(index)}>
              <motion.div
                className="mx-auto flex min-h-[46vh] max-w-xs flex-col items-center justify-center gap-4 md:min-h-[520px]"
                initial={{ opacity: 0.25 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.6 }}
              >
                <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full border border-[#B77B9C] text-[#B77B9C]">
                  ✦
                </span>
                <h3 className="text-2xl font-light tracking-[3px] text-[#3B2A6B]">{role.name}</h3>
                <p className="leading-loose text-[#4F4568]">{role.note}</p>
              </motion.div>
            </motion.div>
          ))}
          <button type="button" className="cursor-pointer bg-[#A9C4CB] px-10 py-4 text-xs font-bold tracking-[4px] text-[#17122B]" onClick={() => scrollTo('intro')}>
            關於我們
          </button>
        </div>
      </div>
    </section>
  )
}
