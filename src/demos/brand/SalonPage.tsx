import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { Orbits, Showcase, Team } from './effects.tsx'
import { BookNow, Journal, Reviews, Values } from './sections.tsx'
import { eyebrow, photo, pill, Reveal, scrollTo } from './shared.tsx'

const categories = [
  { name: '髮型', note: '剪出好整理的弧度，染出耐看的光澤。', photo: 'hair.webp', alt: '柔順的長捲髮' },
  { name: '護膚', note: '依膚況調整手法，讓肌膚喝飽、睡飽。', photo: 'skin.webp', alt: '敷臉護理中的客人' },
  { name: '身體', note: '溫熱的精油與手技，把肩頸慢慢鬆開。', photo: 'body.webp', alt: '熱石按摩' },
]

// 示範地址只定位到行政區；正式網站換成店家完整地址
const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent('台北市大安區')}&z=15&output=embed`

// 示範資料：正式網站換成店家的號碼與 LINE 連結
const contacts = [
  { label: '手機 0900-000-000', message: '這是展示版本，不會撥打電話。', style: 'bg-[#17122B] text-[#F7ECF2]' },
  { label: 'LINE 諮詢', message: '這是展示版本，不會開啟 LINE。', style: 'bg-[#06C755] text-[#08210F]' },
]

const footerLinks = [
  ['intro', '介紹'],
  ['team', '團隊'],
  ['reviews', '顧客回饋'],
  ['journal', '美學專欄'],
  ['contact', '聯絡方式'],
]

export default function SalonPage() {
  const [message, setMessage] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const confirm = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])

  const openDialog = (event: MouseEvent<HTMLButtonElement>, text: string) => {
    trigger.current = event.currentTarget
    setMessage(text)
  }
  const closeDialog = () => {
    setMessage(null)
    trigger.current?.focus()
  }

  // 焦點可能因點擊空白處移到 body，按鍵要掛在 document
  useEffect(() => {
    if (!message) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDialog()
      // 彈窗只有一個按鈕：Tab 一律停在它上面，焦點不跑到背後頁面
      if (event.key === 'Tab') {
        event.preventDefault()
        confirm.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [message])

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#F7ECF2] text-[#17122B]">
        <div className="flex justify-between gap-4 bg-black px-5 py-2 text-xs text-white">
          <Link to="/">← 返回作品集</Link>
          <span>展示版，資料不會儲存</span>
        </div>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-center bg-[#17122B]/90 text-[#F7ECF2] backdrop-blur">
          <strong className="text-sm font-medium tracking-[6px] sm:text-lg sm:tracking-[10px]">霧白 ATELIER</strong>
        </header>

        <header className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[560px] flex-col items-center overflow-hidden pt-[6vh] bg-linear-to-b from-[#17122B] via-[#4B3A66] to-[#E9C9D9]">
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
          >
            <img src={photo('hero.webp')} alt="閉眼微笑的女性" className="h-full w-full object-cover object-[50%_6%]" />
            {/* 上方壓暗，標題在照片上才讀得清楚 */}
            <div className="absolute inset-0 bg-linear-to-b from-[#17122B]/85 via-[#17122B]/40 to-[#17122B]/10" />
          </motion.div>
          <Reveal className="relative flex flex-col items-center gap-6 px-4 text-center">
            <h1 className="text-[clamp(32px,8.5vw,88px)] leading-tight font-light tracking-[2px] whitespace-nowrap text-[#F6CFE3] drop-shadow-lg">
              與霧白一起，
              <br />
              綻放自然魅力
            </h1>
            <button
              type="button"
              aria-label="往下看介紹"
              className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border border-[#F6CFE3]/60 text-2xl text-[#F6CFE3] backdrop-blur-sm motion-safe:animate-bounce"
              onClick={() => scrollTo('intro')}
            >
              ↓
            </button>
          </Reveal>
        </header>

        <div className="relative z-10 bg-[#F7ECF2]">
          <div className="relative flex h-56 items-center justify-center gap-5 overflow-hidden bg-[#17122B] text-[#F7ECF2]">
            <Orbits className="top-1/2 left-1/2 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 text-[#7E6AA8]/40" />
            {['Instagram', 'Facebook'].map((name) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                className="relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#F7ECF2]/40 text-xs font-bold"
                onClick={(event) => openDialog(event, `展示版本，不會開啟 ${name}。`)}
              >
                {name === 'Instagram' ? 'IG' : 'FB'}
              </button>
            ))}
          </div>

          <section id="intro" className="scroll-mt-16 px-5 py-28 sm:px-10">
            <Reveal className="mx-auto flex max-w-[1080px] flex-col gap-12">
              <h2 className={`${eyebrow} text-[#3B2A6B]`}>服務介紹</h2>
              <div className="relative h-[560px] overflow-hidden bg-[#17122B] md:h-[520px]">
                <motion.img
                  src={photo('intro.webp')}
                  alt="設計師正在為客人剪髮"
                  loading="lazy"
                  className="h-full w-full object-cover"
                  initial={{ scale: 1.25 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.4, ease: 'easeOut' }}
                />
                {/* 毛玻璃文字板壓在圖片右側 */}
                <div className="absolute inset-x-3 bottom-3 flex flex-col justify-center gap-5 bg-[#F7ECF2]/70 p-8 backdrop-blur-xl md:inset-y-4 md:right-4 md:left-auto md:w-[38%]">
                  <p className="text-3xl font-light">安靜地變美</p>
                  <p className="leading-loose">
                    霧白是一間預約制的小型沙龍。一次只接待少數客人，從諮詢、洗護到完成，都由同一位夥伴陪你。
                  </p>
                  <button type="button" className="cursor-pointer self-start bg-[#A9C4CB] px-8 py-3 text-xs font-bold tracking-[4px]" onClick={() => scrollTo('care')}>
                    了解更多
                  </button>
                </div>
              </div>
            </Reveal>
          </section>

          <section id="care" className="scroll-mt-16 bg-[#17122B] px-5 py-28 sm:px-10">
            <div className="mx-auto flex max-w-[1080px] flex-col gap-12">
              <h2 className={`${eyebrow} text-[#F6CFE3]`}>護理項目</h2>
              <div className="grid gap-8 md:grid-cols-3">
                {categories.map((category, index) => (
                  <Reveal key={category.name} delay={index * 0.15}>
                    <div className="group relative h-[480px] overflow-hidden bg-[#2A2140] text-center text-[#F7ECF2]">
                      <img
                        src={photo(category.photo)}
                        alt={category.alt}
                        loading="lazy"
                        className="h-full w-full object-cover duration-1000 motion-safe:transition motion-safe:group-hover:scale-110"
                      />
                      <div className="absolute inset-0 flex flex-col justify-end gap-4 bg-linear-to-t from-[#17122B] via-[#17122B]/40 to-transparent p-7">
                        <h3 className="text-2xl font-light tracking-[6px]">{category.name}</h3>
                        <p className="leading-relaxed text-[#E3D8EE]">{category.note}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          <Showcase />
          <Team />
          <Reviews />
          <Values />
          <BookNow />
          <Journal onDemo={openDialog} />

          <section id="contact" className="scroll-mt-16 px-6 py-32 text-center">
            <Reveal className="flex flex-col items-center gap-8">
              <h2 className={`${eyebrow} text-[#3B2A6B]`}>聯絡我們</h2>
              <p className="leading-loose">
                台北市大安區示範路 18 號
                <br />
                週二至週日 11:00–20:00
              </p>
              <div className="flex w-full max-w-md flex-col gap-4 sm:max-w-none sm:flex-row sm:justify-center">
                {contacts.map((contact) => (
                  <button
                    key={contact.label}
                    type="button"
                    className={`${pill} ${contact.style}`}
                    onClick={(event) => openDialog(event, contact.message)}
                  >
                    {contact.label}
                  </button>
                ))}
              </div>
            </Reveal>
            <iframe
              title="店家位置地圖"
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mx-auto mt-14 block h-[420px] w-full max-w-[1080px] border-0"
            />
          </section>

          <footer className="flex flex-col items-center gap-8 bg-[#17122B] px-6 py-16 text-center text-sm tracking-[3px] text-[#C9BFDD]">
            <strong className="text-lg font-medium tracking-[10px] text-[#F7ECF2]">霧白 ATELIER</strong>
            <nav aria-label="頁尾選單" className="flex flex-wrap justify-center gap-6">
              {footerLinks.map(([id, label]) => (
                <button key={id} type="button" className="cursor-pointer" onClick={() => scrollTo(id)}>
                  {label}
                </button>
              ))}
            </nav>
            <span>霧白 ATELIER（示範品牌）</span>
          </footer>
        </div>

        {message && (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-6">
            <div role="dialog" aria-modal="true" aria-label="展示版說明" className="flex max-w-sm flex-col items-center gap-5 rounded-3xl bg-white p-8 text-center">
              <p className="text-lg">{message}</p>
              <button ref={confirm} type="button" autoFocus className={`${pill} bg-[#17122B] text-white`} onClick={closeDialog}>
                知道了
              </button>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  )
}
