import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const cards = [
  { title: '主動降噪，依環境自動調整。', art: 'commute', alt: '通勤者在月台戴著聆 One' },
  { title: '低頻扎實，人聲清楚。', art: 'cushion', alt: '月光銀耳墊的織物與內側網布' },
  { title: '一顆旋鈕，音量與播放都在指尖。', art: 'crown', alt: '手指輕按耳罩上方的控制旋鈕' },
  { title: '編織網頭帶，把重量分散開。', art: 'canopy', alt: '頭帶的編織網' },
  { title: '三種顏色，挑你順眼的。', art: 'sand', alt: '暖沙色的聆 One' },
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
    <section id="highlights">
      <div className="one-wrap">
        <span className="one-kicker">Highlights</span>
        <h2>重點一次看。</h2>
      </div>
      <ul ref={track}>
        {cards.map((card, position) => (
          <li key={card.art} aria-current={position === index}>
            <div><span>0{position + 1} / 05</span><p>{card.title}</p></div>
            <img
              src={`${import.meta.env.BASE_URL}product/highlights/${card.art}.webp`}
              width={card.art === 'commute' ? 1672 : 1254}
              height={card.art === 'commute' ? 941 : 1254}
              alt={card.alt}
              loading="lazy"
            />
          </li>
        ))}
      </ul>
      <div className="one-dots">
        {cards.map((card, position) => (
          <button key={card.art} aria-label={'第 ' + (position + 1) + ' 張'} aria-pressed={position === index}
            onClick={() => { setPlaying(false); setIndex(position) }} />
        ))}
        {!reduced && (
          <button aria-label={playing ? '暫停自動播放' : '自動播放'} onClick={() => setPlaying(!playing)}>
            {playing ? 'Ⅱ' : '▶'}
          </button>
        )}
      </div>
    </section>
  )
}
