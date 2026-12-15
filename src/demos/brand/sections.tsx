import { Reveal, type OpenDialog } from '../shared.tsx'
import { Arrow, SectionTitle } from './shared.tsx'


// 虛構的示範內容，卡片上標明，也不搭配真人肖像
const reviews = [
  { text: '整個過程很安靜，做完肩膀輕了不少。', name: '王小姐' },
  { text: '設計師有先問我平常怎麼整理，剪完很好照顧。', name: '林小姐' },
  { text: '環境乾淨，時間抓得很準，不會被一直推銷。', name: '陳先生' },
]

export function Reviews() {
  return (
    <section id="reviews" className="atelier-tint">
      <div className="atelier-wrap">
        <SectionTitle en="Kind words">顧客回饋</SectionTitle>
        <div className="atelier-columns">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * .1}>
              <figure>
                <blockquote>「{review.text}」</blockquote>
                <figcaption>{review.name}　<span>示範評價</span></figcaption>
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
    <section className="atelier-wrap atelier-values">
      <SectionTitle en="Philosophy">護理理念</SectionTitle>
      <div className="grid gap-8 sm:grid-cols-2">
        {values.map((value, index) => (
          <Reveal key={value.name}>
            <h3><em>0{index+1}.</em> {value.name}</h3>
            <p className="atelier-text">{value.note}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const articles = [
  { title: '換季時，肌膚需要的三件事', tag: '護膚', summary: '先加強保濕、暫停去角質，白天記得防曬。皮膚穩定後再慢慢加回原本的保養。' },
  { title: '在家也能維持的髮絲光澤', tag: '髮型', summary: '洗髮水溫不要太高，吹乾時由髮根往髮尾，最後用少量髮油收尾。' },
  { title: '第一次做臉前可以先知道的事', tag: '新客', summary: '前三天避免去角質與曬傷，當天素顏或淡妝前來，有過敏史請先告訴我們。' },
]

export function Journal({ onDemo }: { onDemo: OpenDialog }) {
  return (
    <section id="journal" className="atelier-journal">
      <div className="atelier-wrap">
        <SectionTitle en="Journal">美學專欄</SectionTitle>
        {articles.map((article, index) => (
          <Reveal key={article.title} delay={index * .08} className="atelier-article">
            <span>0{index+1}　/　{article.tag}</span>
            <h3>{article.title}</h3>
            <button aria-label={'閱讀：' + article.title} onClick={event => onDemo(event, article.summary, article.title)}>
              <Arrow angle={-40} />
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
