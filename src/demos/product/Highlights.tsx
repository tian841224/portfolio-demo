import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { headline, image } from './assets.ts'

const cards = [
  { title: '主動降噪，依環境自動調整。', art: 'front', alt: '聆 One 正面' },
  { title: '低頻扎實，人聲清楚。', art: 'cushion', alt: '耳墊內側' },
  { title: '一顆旋鈕，音量與播放都在指尖。', art: 'crown', alt: '耳罩上的控制旋鈕' },
  { title: '編織網頭帶，把重量分散開。', art: 'canopy', alt: '頭帶的編織網' },
  { title: '三種顏色，挑你順眼的。', art: 'hero-sand', alt: '暖沙色的聆 One' },
]

export function Highlights() {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const reduced = useReducedMotion()
  const track = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!playing || reduced) return
    const timer = setInterval(() => setIndex((value) => (value + 1) % cards.length), 4500)
    return () => clearInterval(timer)
  }, [playing, reduced])

  // 清單不能自己滑，換張或視窗尺寸改變時都要重新置中
  useEffect(() => {
    const center = () => {
      const list = track.current
      const card = list?.children[index] as HTMLElement | undefined
      if (list && card) list.scrollTo?.({ left: card.offsetLeft - (list.clientWidth - card.clientWidth) / 2, behavior: reduced ? 'auto' : 'smooth' })
    }
    center()
    window.addEventListener('resize', center)
    return () => window.removeEventListener('resize', center)
  }, [index, reduced])

  return (
    <section id="highlights" className="scroll-mt-14 overflow-hidden bg-[#F5F5F7] py-28">
      <h2 className={`${headline} mx-auto max-w-[1080px] px-6 pb-12`}>重點一次看。</h2>
      <ul ref={track} className="flex gap-5 overflow-hidden px-[max(24px,calc(50%-540px))]">
        {cards.map((card, position) => (
          <li
            key={card.art}
            aria-current={position === index}
            className={`flex h-[520px] w-[min(1080px,86vw)] shrink-0 flex-col justify-between overflow-hidden rounded-[28px] bg-black p-8 text-[#F5F5F7] transition-opacity duration-700 sm:h-[620px] sm:p-12 ${position === index ? 'opacity-100' : 'opacity-40'}`}
          >
            <p className="max-w-md text-[clamp(22px,3vw,32px)] leading-snug font-semibold">{card.title}</p>
            <img {...image(card.art)} alt={card.alt} loading="lazy" className="mx-auto h-auto max-h-[75%] w-auto max-w-full object-contain" />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex items-center justify-center gap-3">
        <div className="flex h-14 items-center gap-3 rounded-full bg-[#E8E8ED] px-6">
          {cards.map((card, position) => (
            <button
              key={card.art}
              type="button"
              aria-label={`第 ${position + 1} 張`}
              className={`h-2 cursor-pointer rounded-full transition-all duration-500 ${position === index ? 'w-12 bg-[#1D1D1F]' : 'w-2 bg-[#86868B]'}`}
              onClick={() => {
                setPlaying(false)
                setIndex(position)
              }}
            />
          ))}
        </div>
        {!reduced && (
          <button
            type="button"
            aria-label={playing ? '暫停自動播放' : '自動播放'}
            className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#E8E8ED] text-lg"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? '❚❚' : '▶'}
          </button>
        )}
      </div>
    </section>
  )
}
