import { motion } from 'motion/react'
import { useState } from 'react'
import { colors, headline, image } from './assets.ts'

const parts = [
  { id: 'color', name: '顏色', note: '三種低彩度配色，和日常穿搭都好配。', art: '', alt: '' },
  { id: 'crown', name: '控制旋鈕', note: '轉動調整音量，按一下播放或暫停，按兩下跳下一首。', art: 'crown', alt: '耳罩上的控制旋鈕' },
  { id: 'canopy', name: '頭帶', note: '透氣的編織網橫跨頭頂，把重量分散開。', art: 'canopy', alt: '頭帶的編織網' },
  { id: 'cushion', name: '耳墊', note: '織布包覆的記憶泡棉貼合耳周，隔開外界聲音。', art: 'cushion', alt: '耳墊內側' },
  { id: 'cup', name: '耳罩', note: '一體成形的外殼，外側是帶髮絲紋的金屬飾板。', art: 'detail', alt: '耳罩外側' },
  { id: 'arm', name: '伸縮臂', note: '依頭型拉到合適長度後會固定住。', art: 'arm', alt: '耳罩上方的伸縮臂' },
]

export function CloserLook() {
  const [open, setOpen] = useState('color')
  const [color, setColor] = useState(colors[0])
  const part = parts.find((item) => item.id === open)!
  const art = part.art || `hero-${color.id}`
  const alt = part.art ? part.alt : `聆 One ${color.name}`

  return (
    <section id="closer" className="scroll-mt-14 bg-white px-4 py-28">
      <h2 className={`${headline} mx-auto max-w-[1080px] px-2 pb-12`}>仔細看看。</h2>
      <div className="mx-auto flex max-w-[1240px] flex-col-reverse gap-6 rounded-[28px] bg-[#F5F5F7] p-4 md:min-h-[680px] md:flex-row md:items-center md:p-10">
        <div className="flex flex-col items-start gap-3 md:w-[320px] md:shrink-0">
          {parts.map((item) => {
            const active = item.id === open
            return (
              <div key={item.id} className={`rounded-[28px] bg-[#E8E8ED]/90 transition-all duration-500 ${active ? 'w-full' : ''}`}>
                <button type="button" aria-expanded={active} className="flex min-h-14 cursor-pointer items-center gap-3 px-5 text-[17px] font-semibold" onClick={() => setOpen(item.id)}>
                  <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-current text-sm leading-none">
                    {active ? '−' : '+'}
                  </span>
                  {item.name}
                </button>
                {active && (
                  <div className="flex flex-col gap-4 px-5 pb-5">
                    <p className="leading-relaxed text-[#424245]">{item.note}</p>
                    {item.id === 'color' && (
                      <div className="flex gap-3">
                        {colors.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            aria-label={option.name}
                            aria-pressed={option.id === color.id}
                            className={`h-9 w-9 cursor-pointer rounded-full border-2 border-white ring-2 ${option.id === color.id ? 'ring-[#0071E3]' : 'ring-transparent'}`}
                            style={{ background: option.swatch }}
                            onClick={() => setColor(option)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <motion.div key={art} className="flex flex-1 justify-center" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
          <img {...image(art)} alt={alt} className="h-auto max-h-[620px] w-full object-contain" />
        </motion.div>
      </div>
    </section>
  )
}
