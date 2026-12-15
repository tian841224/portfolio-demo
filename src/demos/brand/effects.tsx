import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { SectionTitle, photo, atelier } from './shared.tsx'

function SerumDrop({ progress }: { progress: MotionValue<number> }) {
  const id = useId()
  // 沿用主視覺中的油滴紋理。輪廓先在滴管口收細，脫離後收圓並加速下落。
  const fall = useTransform(progress, [0, .38, .5, .65, .8, .94], [0, 10, 24, 63, 130, 225])
  const base = 'C1326 502 1208 506 1208 416'
  const outline = useTransform(progress, [0, .38, .55, .75], [
    `M1245 308 Q1269 321 1296 308 C1296 346 1326 366 1326 416 ${base} C1208 368 1245 346 1245 308Z`,
    `M1265 310 Q1269 310 1273 310 C1275 344 1326 365 1326 416 ${base} C1208 366 1263 344 1265 310Z`,
    `M1265 341 Q1269 338 1273 341 C1296 349 1326 377 1326 416 ${base} C1208 377 1241 349 1265 341Z`,
    `M1265 361 Q1269 360 1273 361 C1301 363 1326 385 1326 416 ${base} C1208 385 1236 363 1265 361Z`,
  ])
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1672 941" aria-hidden="true">
      <defs>
        <clipPath id={id + '-drop'}><motion.path d={outline} /></clipPath>
        <clipPath id={id + '-rim'}><path d="M1200 300H1350V569Q1270 576 1200 571Z" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-rim)`}>
        <motion.g style={{ x: 6, y: fall }}>
          <image href={atelier('oil')} width="1672" height="941" clipPath={`url(#${id}-drop)`} />
        </motion.g>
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
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1])

  return (
    <section ref={ref} className={`relative bg-[#301e14] ${reduced ? '' : 'h-[180vh]'}`}>
      <div className="atelier-stage sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        <motion.div className="atelier-serum" style={reduced ? undefined : { scale }}>
          <img
            src={atelier(reduced ? 'oil' : 'pipette')}
            alt="逆光中的精華油與玻璃瓶"
            width="1672" height="941" loading="lazy"
          />
          {!reduced && <SerumDrop progress={scrollYProgress} />}
        </motion.div>
        <div className="atelier-serum-title relative [perspective:900px]">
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
  { name: '美容師', note: '每次護理前重新看膚況，不套固定流程。', image: 'esthetician.webp', position: '75% center', alt: '美容師為客人清潔下顎與頸部' },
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
              style={{ objectPosition: role.position }}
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
