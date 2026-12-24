import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { SectionTitle, photo, atelier } from './shared.tsx'
import { drop, serumFrame } from './serum.ts'

const origin = { originX: 0, originY: 0, transformBox: 'view-box' } as const

function SerumDrop({ progress }: { progress: MotionValue<number> }) {
  const id = useId()
  const frame = useTransform(progress, serumFrame)
  const outline = useTransform(frame, v => v.path)
  const { tip, height, radius, rim } = drop
  const y = useTransform(frame, v => height + radius * v.y)
  const scaleX = useTransform(frame, v => v.width)
  const scaleY = useTransform(frame, v => v.height)
  const rotate = useTransform(frame, v => -14 + v.flight * 24)

  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1672 941" aria-hidden="true">
      <defs>
        {/* 在同一個局部座標內畫出油滴的折射、下緣聚光和窗戶映光。 */}
        <radialGradient id={id + '-liquid'} cx=".49" cy=".54" r=".53" fx=".65" fy=".73">
          <stop stopColor="#ffe596" stopOpacity=".42"/>
          <stop offset=".38" stopColor="#dd9025" stopOpacity=".58"/>
          <stop offset=".74" stopColor="#aa671a" stopOpacity=".78"/>
          <stop offset=".89" stopColor="#64340f" stopOpacity=".93"/>
          <stop offset=".97" stopColor="#ffc660" stopOpacity=".86"/>
          <stop offset="1" stopColor="#754317"/>
        </radialGradient>
        <radialGradient id={id + '-light'}>
          <stop stopColor="#fffde4"/><stop offset=".58" stopColor="#ffda79" stopOpacity=".84"/>
          <stop offset="1" stopColor="#ffd563" stopOpacity="0"/>
        </radialGradient>
        <clipPath id={id + '-drop'}><motion.path d={outline}/></clipPath>
        <clipPath id={id + '-rim'}>
          <path d={`M${tip-radius*2} ${height-2} h${radius*4} V${rim-5} q${-radius*2} 10 ${-radius*4} 0 Z`}/>
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-rim)`}>
        <motion.g style={{ ...origin, x: tip, y, scale: radius }}>
          <motion.path d={outline} fill={`url(#${id}-liquid)`} stroke="#703912" strokeWidth=".022" />
          <g clipPath={`url(#${id}-drop)`}>
            <motion.g style={{ ...origin, scaleX, scaleY }}>
              {/* 原圖中的玻璃窗倒影隨著油滴體積收攏，座標取自油滴最寬處。 */}
              <image href={atelier('oil')} x={-1251/35} y={-389/42} width={1672/35} height={941/42}
                preserveAspectRatio="none" opacity=".91"/>
              <ellipse opacity=".28" cx=".22" cy=".66" rx=".71" ry=".32" transform="rotate(-15 .22 .66)" fill={`url(#${id}-light)`}/>
              <path fill="none" d="M-.63 .66 Q-.2 1.05 .41 .82" stroke="#fff9c9" strokeWidth=".026" opacity=".55"/>
              <motion.g style={{ ...origin, rotate }} opacity=".5">
                <path d="M-.88 .19 Q-.99 -.32 -.5 -.62 Q-.74 -.32 -.88 .19" fill="#fffdf5" opacity=".83"/>
                <ellipse cx="-.72" cy="-.32" rx=".055" ry=".124" transform="rotate(28 -.72 -.32)" fill="white"/>
                <ellipse cx=".8" cy="-.01" rx=".055" ry=".28" fill="#fff9e7" opacity=".64"/>
                <path d="M.31 .76 Q.53 .69 .64 .49 Q.6 .69 .31 .76" fill="white"/>
              </motion.g>
            </motion.g>
          </g>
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
  const progress = useSpring(scrollYProgress, { stiffness: 210, damping: 30, restDelta: .0005 })
  const titleY = useTransform(progress, [0, 1], ['4vh', '-4vh'])
  const rotateX = useTransform(progress, [0, 0.7], [10, 0])
  const rotateY = useTransform(progress, [0, 0.7], [-6, 0])
  const scale = useTransform(progress, [0, 1], [1.04, 1])

  return (
    <section ref={ref} className={`relative bg-[#301e14] ${reduced ? '' : 'h-[180vh]'}`}>
      <div className="atelier-stage sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        <motion.div className="atelier-serum" style={reduced ? undefined : { scale }}>
          <img
            src={atelier(reduced ? 'oil' : 'pipette')}
            alt={reduced ? "精華油凝在玻璃滴管下方" : "金色精華油從玻璃滴管落入深色瓶口"}
            width="1672" height="941" loading="lazy"
          />
          {!reduced && <SerumDrop progress={progress} />}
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
  { name: '髮型設計師', note: '先聊你的作息與整理習慣，再決定剪法。', image: 'intro.webp', alt: '髮型設計師以細齒梳整理客人的短髮' },
  { name: '美容師', note: '每次護理前重新看膚況，不套固定流程。', image: 'esthetician.webp', alt: '美容師以白色毛巾輕敷客人的額角' },
  { name: '芳療師', note: '依當天的疲勞部位，調整精油與手法力道。', image: 'article-serum.webp', alt: '短髮芳療師將精油滴入白色小碟' },
]

/** 左側圖片固定，右側文字捲到哪一段就淡入對應的照片 */
export function Team() {
  const [active, setActive] = useState(0)

  return (
    <section id="team" className="atelier-wrap">
      <div className="mx-auto grid max-w-[1080px] gap-x-16 md:grid-cols-2">
        <div className="sticky top-[var(--demo-bar,0px)] z-10 h-[38svh] self-start overflow-hidden md:top-24 md:h-[560px] md:max-h-[min(calc(50svh+11rem),calc(100svh-6rem))] atelier-arch">
          {roles.map((role, index) => (
            <img
              key={role.image}
              src={photo(role.image)}
              data-art={role.image}
              alt={role.alt}
              aria-hidden={index !== active}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover duration-700 motion-safe:transition-opacity ${index === active ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
        <div className="pt-12 atelier-roles">
          <SectionTitle en="Our people">團隊介紹</SectionTitle>
          {/* 換圖以畫面中線判定，往回捲時圖片才會對到正在讀的段落 */}
          {roles.map((role, index) => (
            <motion.div key={role.name} viewport={{ margin: '-50% 0px -50% 0px' }} onViewportEnter={() => setActive(index)}>
              <motion.div
                className="flex min-h-[38vh] flex-col justify-center gap-4 md:min-h-[300px]"
                initial={{ opacity: 0.55 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.6 }}
              >
                <span aria-hidden="true" className="atelier-role-no">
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
