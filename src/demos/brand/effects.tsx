import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { eyebrow, photo } from './shared.tsx'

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

/** 捲動時畫面固定：大字由傾斜轉正 */
export function Showcase() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const titleY = useTransform(scrollYProgress, [0, 1], ['6vh', '-6vh'])
  const rotateX = useTransform(scrollYProgress, [0, 0.7], [18, 0])
  const rotateY = useTransform(scrollYProgress, [0, 0.7], [-14, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1.15, 1])

  return (
    <section ref={ref} className={`relative bg-[#17122B] ${reduced ? '' : 'h-[180vh]'}`}>
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[520px] items-center justify-center overflow-hidden">
        <motion.img
          src={photo('band.webp')}
          alt="手上滴上精華油"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          style={reduced ? undefined : { scale }}
        />
        <div className="relative [perspective:900px]">
          <motion.h2
            className="flex flex-col items-center gap-2 pl-[0.3em] text-[clamp(44px,9vw,112px)] leading-tight font-light tracking-[0.3em] whitespace-nowrap text-white drop-shadow-lg"
            style={reduced ? undefined : { y: titleY, rotateX, rotateY }}
          >
            <span>滋養</span>
            <span>保濕</span>
            <span>修護</span>
          </motion.h2>
        </div>
      </div>
    </section>
  )
}

// 職稱對應上方三個護理項目
const roles = [
  { name: '髮型設計師', note: '先聊你的作息與整理習慣，再決定剪法。', image: 'intro.webp', alt: '髮型設計師修剪髮尾' },
  { name: '美容師', note: '每次護理前重新看膚況，不套固定流程。', image: 'skin.webp', alt: '美容師為客人敷面膜' },
  { name: '芳療師', note: '依當天的疲勞部位，調整精油與手法力道。', image: 'article-serum.webp', alt: '芳療師取用精油' },
]

/** 左側圖片固定，右側文字捲到哪一段就淡入對應的照片 */
export function Team() {
  const [active, setActive] = useState(0)

  return (
    <section id="team" className="scroll-mt-16 bg-linear-to-b from-[#F7ECF2] to-[#F3D9E6] px-5 py-24 sm:px-10">
      <div className="mx-auto grid max-w-[1080px] gap-x-16 md:grid-cols-2">
        {/* 兩個上限取小：11rem 是段落高度 480px 的一半減頁首 64px；100svh-6rem 讓矮視窗下緣不超出畫面 */}
        <div className="sticky top-16 z-10 h-[38vh] self-start overflow-hidden md:top-24 md:h-[560px] md:max-h-[min(calc(50svh+11rem),calc(100svh-6rem))]">
          {roles.map((role, index) => (
            <img
              key={role.image}
              src={photo(role.image)}
              alt={role.alt}
              aria-hidden={index !== active}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover duration-700 motion-safe:transition-opacity ${index === active ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
        <div className="text-center">
          <h2 className={`${eyebrow} pt-16 text-[#3B2A6B]`}>團隊介紹</h2>
          {/* 換圖以畫面中線判定，往回捲時圖片才會對到正在讀的段落 */}
          {roles.map((role, index) => (
            <motion.div key={role.name} viewport={{ margin: '-50% 0px -50% 0px' }} onViewportEnter={() => setActive(index)}>
              <motion.div
                className="mx-auto flex min-h-[46vh] max-w-xs flex-col items-center justify-center gap-4 md:min-h-[480px]"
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
        </div>
      </div>
    </section>
  )
}
