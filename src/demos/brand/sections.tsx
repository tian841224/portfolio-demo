import type { MouseEvent } from 'react'
import { Orbits } from './effects.tsx'
import { eyebrow, Reveal } from './shared.tsx'

type OpenDialog = (event: MouseEvent<HTMLButtonElement>, message: string, title?: string) => void

// 虛構的示範內容，卡片上標明，也不搭配真人肖像
const reviews = [
  { text: '整個過程很安靜，做完肩膀輕了不少。', name: '王小姐' },
  { text: '設計師有先問我平常怎麼整理，剪完很好照顧。', name: '林小姐' },
  { text: '環境乾淨，時間抓得很準，不會被一直推銷。', name: '陳先生' },
]

export function Reviews() {
  return (
    <section id="reviews" className="relative scroll-mt-16 overflow-hidden bg-[#F3D9E6] px-5 py-28 sm:px-10">
      <Orbits className="top-1/2 left-1/2 w-[1200px] max-w-none -translate-x-1/2 -translate-y-1/2 text-[#C98BAE]/30" />
      <div className="relative mx-auto flex max-w-[1080px] flex-col gap-12">
        <h2 className={`${eyebrow} text-[#3B2A6B]`}>顧客回饋</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * 0.15}>
              <figure className="flex h-full flex-col items-center justify-between gap-6 bg-[#2A2140] p-8 text-center text-white">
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
  { name: '植物成分', note: '挑選植萃成分為主的產品，氣味溫和。' },
  { name: '衛生', note: '工具每次使用後清潔消毒。' },
  { name: '自然氣色', note: '讓改變看起來自然，而不是刻意。' },
  { name: '舒適空間', note: '座位之間保有距離，可以安心休息。' },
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

// 文章卡照參考版型只放標籤與標題，不放圖
const articles = [
  { title: '換季時，肌膚需要的三件事', tag: '護膚', summary: '先加強保濕、暫停去角質，白天記得防曬。皮膚穩定後再慢慢加回原本的保養。' },
  { title: '在家也能維持的髮絲光澤', tag: '髮型', summary: '洗髮水溫不要太高，吹乾時由髮根往髮尾，最後用少量髮油收尾。' },
  { title: '第一次做臉前可以先知道的事', tag: '新客', summary: '前三天避免去角質與曬傷，當天素顏或淡妝前來，有過敏史請先告訴我們。' },
]

export function Journal({ onDemo }: { onDemo: OpenDialog }) {
  return (
    <section id="journal" className="scroll-mt-16 bg-[#20193D] px-5 py-28 text-[#F6CFE3] sm:px-10">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-12">
        <h2 className={eyebrow}>美學專欄</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {articles.map((article, index) => (
            <Reveal key={article.title} delay={index * 0.15} className="flex">
              <div className="flex min-h-64 flex-1 flex-col items-center justify-center gap-6 border border-[#F6CFE3]/20 p-8 text-center duration-500 hover:bg-[#F6CFE3]/10 motion-safe:transition">
                <span className="text-xs tracking-[4px] text-[#C9BFDD]">{article.tag}</span>
                <h3 className="text-xl leading-loose font-light">{article.title}</h3>
                <button
                  type="button"
                  aria-label={`閱讀：${article.title}`}
                  className="cursor-pointer border-b border-current pb-1 text-sm tracking-[3px]"
                  onClick={(event) => onDemo(event, article.summary, article.title)}
                >
                  閱讀 →
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
