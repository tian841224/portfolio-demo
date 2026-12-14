import type { MouseEvent } from 'react'
import { eyebrow, photo, pill, Reveal, scrollTo } from './shared.tsx'

type OpenDialog = (event: MouseEvent<HTMLButtonElement>, message: string) => void

const block = 'cursor-pointer bg-[#A9C4CB] px-10 py-4 text-xs font-bold tracking-[4px] text-[#17122B]'

export function Band() {
  return (
    <section className="relative flex min-h-[640px] items-center justify-center overflow-hidden bg-[#17122B] px-4 py-24">
      <img src={photo('band.webp')} alt="手上滴上精華油" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45" />
      <Reveal className="relative">
        <h2 className="flex flex-col items-center gap-4 text-[clamp(36px,8vw,96px)] font-light tracking-[0.3em] text-white">
          <span>滋養</span>
          <span className="text-white/70">保濕</span>
          <span className="text-white/45">修護</span>
        </h2>
      </Reveal>
    </section>
  )
}

const roles = [
  { name: '髮型設計師', note: '先聊你的作息與整理習慣，再決定剪法。' },
  { name: '美容師', note: '每次護理前重新看膚況，不套固定流程。' },
  { name: '彩妝師', note: '依場合調整濃淡，保留你原本的樣子。' },
]

export function Team() {
  return (
    <section id="team" className="scroll-mt-16 bg-linear-to-b from-[#F7ECF2] to-[#F3D9E6] px-5 py-28 sm:px-10">
      <div className="mx-auto grid max-w-[1080px] gap-12 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <img src={photo('room.webp')} alt="安靜的護理室" loading="lazy" className="aspect-[3/4] w-full object-cover" />
          <img src={photo('makeup.webp')} alt="彩妝師畫眼妝" loading="lazy" className="aspect-[3/4] w-full object-cover" />
        </div>
        <Reveal className="flex flex-col items-center gap-14 self-center text-center">
          <h2 className={`${eyebrow} text-[#3B2A6B]`}>團隊介紹</h2>
          {roles.map((role) => (
            <div key={role.name} className="flex max-w-xs flex-col items-center gap-3">
              <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border border-[#B77B9C] text-[#B77B9C]">
                ✦
              </span>
              <h3 className="text-2xl font-light tracking-[3px] text-[#3B2A6B]">{role.name}</h3>
              <p className="leading-loose text-[#4F4568]">{role.note}</p>
            </div>
          ))}
          <button type="button" className={block} onClick={() => scrollTo('intro')}>
            關於我們
          </button>
        </Reveal>
      </div>
    </section>
  )
}

// 虛構的示範內容，卡片上標明，也不搭配真人肖像
const reviews = [
  { text: '整個過程很安靜，做完肩膀輕了不少。', name: '王小姐', image: 'body.webp' },
  { text: '設計師有先問我平常怎麼整理，剪完很好照顧。', name: '林小姐', image: 'intro.webp' },
  { text: '環境乾淨，時間抓得很準，不會被一直推銷。', name: '陳先生', image: 'room.webp' },
]

export function Reviews() {
  return (
    <section id="reviews" className="scroll-mt-16 bg-[#F3D9E6] px-5 py-28 sm:px-10">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-12">
        <h2 className={`${eyebrow} text-[#3B2A6B]`}>顧客回饋</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * 0.15}>
              <figure
                className="flex aspect-[3/4] flex-col justify-end gap-4 bg-cover bg-center p-7 text-center text-white"
                style={{ backgroundImage: `linear-gradient(to top, rgb(23 18 43 / .95) 20%, rgb(23 18 43 / .25)), url(${photo(review.image)})` }}
              >
                <blockquote className="leading-loose">{review.text}</blockquote>
                <figcaption className="text-[#F6CFE3]">{review.name}</figcaption>
                <span className="self-center border border-white/50 px-3 py-0.5 text-xs">示範評價</span>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

const values = [
  { name: '植物配方', note: '挑選植萃成分為主的產品，氣味溫和。' },
  { name: '健康', note: '工具每次使用後清潔消毒。' },
  { name: '氣色', note: '讓改變看起來自然，而不是刻意。' },
  { name: '環境', note: '座位之間保有距離，可以安心休息。' },
]

export function Values() {
  return (
    <section className="bg-[#F7ECF2] px-5 py-28 sm:px-10">
      <div className="mx-auto flex max-w-[1080px] flex-col items-center gap-12 text-center">
        <h2 className={`${eyebrow} text-[#3B2A6B]`}>護理理念</h2>
        <p className="max-w-xl leading-loose">從放鬆按摩到臉部護理，每一項都依你當天的狀態調整。</p>
        <div className="grid w-full gap-px bg-[#E4C3D5] sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.name} className="flex flex-col gap-3 bg-[#F7ECF2] p-8">
              <h3 className="text-xl font-medium text-[#3B2A6B]">{value.name}</h3>
              <p className="leading-relaxed text-[#4F4568]">{value.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function BookNow() {
  return (
    <section className="bg-[#3B2A6B] px-6 py-28 text-center text-white">
      <Reveal className="flex flex-col items-center gap-8">
        <h2 className="text-[clamp(30px,5vw,60px)] font-light tracking-[4px]">留一段時間給自己</h2>
        <button type="button" className={`${pill} bg-[#F6CFE3] text-[#17122B]`} onClick={() => scrollTo('contact')}>
          預約時間
        </button>
      </Reveal>
    </section>
  )
}

export function Newsletter({ onDemo }: { onDemo: OpenDialog }) {
  return (
    <section className="bg-[#D9EAF0] px-6 py-24 text-center">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-5">
        <h2 className={`${eyebrow} text-[#17122B]`}>訂閱消息</h2>
        <p>新的護理項目與檔期，每月整理一次。</p>
        {/* 展示版不收集資料，所以不做 form 送出 */}
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <input type="email" aria-label="電子郵件" placeholder="your@email.com" className="h-14 min-w-0 flex-1 rounded-full border border-[#17122B]/20 bg-white px-6" />
          <button type="button" className={`${pill} bg-[#17122B] text-white`} onClick={(event) => onDemo(event, '展示版本，不會收集或寄送任何電子郵件。')}>
            訂閱
          </button>
        </div>
      </div>
    </section>
  )
}

const articles = [
  { title: '換季時，肌膚需要的三件事', image: 'article-serum.webp', alt: '手持精華瓶' },
  { title: '在家也能維持的髮絲光澤', image: 'article-tools.webp', alt: '吹風機與梳子' },
  { title: '第一次做臉前可以先知道的事', image: 'skin.webp', alt: '敷臉護理' },
]

export function Journal({ onDemo }: { onDemo: OpenDialog }) {
  return (
    <section id="journal" className="scroll-mt-16 bg-[#F7ECF2] px-5 py-28 sm:px-10">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-12">
        <h2 className={`${eyebrow} text-[#3B2A6B]`}>美學專欄</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {articles.map((article, index) => (
            <Reveal key={article.title} delay={index * 0.15} className="flex flex-col items-start gap-4">
              <img src={photo(article.image)} alt={article.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <h3 className="text-xl leading-relaxed font-medium">{article.title}</h3>
              <button
                type="button"
                aria-label={`閱讀：${article.title}`}
                className="cursor-pointer border-b border-[#17122B] pb-1 text-sm tracking-[3px]"
                onClick={(event) => onDemo(event, '展示版本，尚未提供文章內容。')}
              >
                閱讀 →
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
