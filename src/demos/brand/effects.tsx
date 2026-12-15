import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { SectionTitle, photo, atelier } from './shared.tsx'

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
    <section ref={ref} className={`relative bg-[#301e14] ${reduced ? '' : 'h-[180vh]'}`}>
      <div className="sticky top-0 flex h-svh min-h-[520px] items-center justify-center overflow-hidden">
        <motion.img
          src={atelier('oil')}
          alt="逆光中的精華油與玻璃瓶"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[74%_center] opacity-65"
          style={reduced ? undefined : { scale }}
        />
        <div className="relative [perspective:900px]">
          <motion.h2
            className="flex flex-col items-center gap-2 pl-[0.3em] text-[clamp(40px,6.5vw,90px)] leading-tight font-light tracking-[0.3em] whitespace-nowrap text-white drop-shadow-lg"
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
    <section id="team" className="atelier-wrap">
      <div className="mx-auto grid max-w-[1080px] gap-x-16 md:grid-cols-2">
        <div className="sticky top-0 z-10 h-[38vh] self-start overflow-hidden md:top-24 md:h-[560px] md:max-h-[min(calc(50svh+11rem),calc(100svh-6rem))]">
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
        <div className="pt-12 text-center">
          <SectionTitle en="Our people">團隊介紹</SectionTitle>
          {/* 換圖以畫面中線判定，往回捲時圖片才會對到正在讀的段落 */}
          {roles.map((role, index) => (
            <motion.div key={role.name} viewport={{ margin: '-50% 0px -50% 0px' }} onViewportEnter={() => setActive(index)}>
              <motion.div
                className="mx-auto flex min-h-[45vh] max-w-xs flex-col items-center justify-center gap-4 md:min-h-[360px]"
                initial={{ opacity: 0.55 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.6 }}
              >
                <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full border border-[#a18868] text-[#937049]">
                  0{index + 1}
                </span>
                <h3 className="text-2xl font-light tracking-[3px] text-[#453222]">{role.name}</h3>
                <p className="leading-loose text-[#746456]">{role.note}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
