import { useState } from 'react'
import { image } from './assets.ts'

const parts = [
  { id: 'crown', name: '控制旋鈕', note: '轉動調整音量，按一下播放或暫停，按兩下跳下一首。', art: 'crown', alt: '耳罩上的控制旋鈕' },
  { id: 'canopy', name: '頭帶', note: '透氣的編織網橫跨頭頂，把重量分散開。', art: 'canopy', alt: '頭帶的編織網' },
  { id: 'cushion', name: '耳墊', note: '織布包覆的記憶泡棉貼合耳周，隔開外界聲音。', art: 'cushion', alt: '耳墊內側' },
  { id: 'cup', name: '耳罩', note: '一體成形的外殼，外側是帶髮絲紋的金屬飾板。', art: 'detail', alt: '耳罩外側' },
  { id: 'arm', name: '伸縮臂', note: '依頭型拉到合適長度後會固定住。', art: 'arm', alt: '耳罩上方的伸縮臂' },
]

export function CloserLook() {
  const [open, setOpen] = useState<string | null>(null)
  const part = parts.find(item => item.id === open)
  const art = part?.art ?? 'hero-silver'
  const alt = part?.alt ?? '聆 One 月光銀'

  return (
    <section id="closer">
      <div className="one-inspector">
        <span className="one-kicker">Materials & finish</span>
        <h2>仔細看看。</h2>
        {parts.map(item => {
          const active = item.id === open
          return (
            <div key={item.id} className="one-part">
              <button aria-expanded={active} onClick={() => setOpen(active ? null : item.id)}>
                {item.name}<span aria-hidden="true">{active ? '−' : '+'}</span>
              </button>
              {active && <p>{item.note}</p>}
            </div>
          )
        })}
      </div>
      <div className="one-model">
        <img key={art} {...image(art)} alt={alt} loading="lazy" />
      </div>
    </section>
  )
}
