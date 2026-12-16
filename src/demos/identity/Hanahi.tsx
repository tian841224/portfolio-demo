import { useState } from 'react'
import { Reveal, useShowroom, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './hanahi.css'

const collection = [
  {
    title: '暮粉',
    en: 'Rosé',
    art: 'rose',
    detail: '豆沙玫瑰、蜜桃康乃馨，搭一條柔軟的裸粉緞帶。花頭收得低，從上方也能看見玫瑰一圈圈朝中心捲起的花瓣。',
  },
  {
    title: '朝陽',
    en: 'Soleil',
    art: 'sun',
    detail:
      '香檳橘與淡黃交錯，留幾片清新的綠葉在花束邊緣。把枝條的高度錯開，讓細長的小花從葉子之間探出來，隨著腳步輕輕擺動。',
  },
  {
    title: '莓果',
    en: 'Cassis',
    art: 'berry',
    detail: '深紫與酒紅花朵之間，點綴小朵奶白與霧綠枝葉。最深的一朵放在中心偏下，旁邊留一點空隙，整束花看起來更輕。',
  },
]

export default function Hanahi() {
  const [bloom, setBloom] = useState(0)
  const bouquet = collection[bloom]
  const hours = '枝日花室　台南中西區　週二休息'
  const { wide, page, link, contact } = useShowroom('hanahi', hours)
  const story = (
    <>
      <div>
        <small>THE FLOWER ROOM</small>
        <h2>在巷裡，等花醒來。</h2>
        <p>早上六點去花市，回來剪枝、換水，等每一枝花舒展。看過當天的花色，再決定這一束該從哪一枝開始。</p>
        <p>
          工作桌上有一本剪貼簿，貼的是前幾季留下來的包裝紙和壓花。遇見以前用過的花材，我們就翻回那一頁，看看今年的顏色深了多少。
        </p>
        <p>花室開放時間　12:00 – 18:00</p>
      </div>
      <img loading="lazy" src={photo('hanahi', 'florist')} alt="花藝師在窗邊整理花材" />
    </>
  )
  const care = (
    <>
      <div>
        <small>AFTER THE RIBBON</small>
        <h2>緞帶拆開以後</h2>
      </div>
      <div>
        <p>
          花束帶回家的那天，先把花瓶洗乾淨。選一只瓶口能輕輕托住花枝的容器，拆掉包裝紙，留著綁束的棉線，就能保留花藝師安排的方向。
        </p>
        <p>剪去會泡到水裡的葉子，花腳斜剪一小段，放進乾淨的水中。每天換水，避開午後的直射陽光和冷氣出風口。</p>
        <p>過幾天，先謝的花可以單獨抽走。把還精神的枝葉分裝進小玻璃瓶，一瓶留在早餐桌，一瓶放在床邊。</p>
      </div>
    </>
  )

  if (wide)
    return page(
      <>
        <nav>
          <Wordmark brand="hanahi" />
          {link('枝日花室')}
          {link('花束照顧', 'second')}
          {contact('台南・中西區')}
        </nav>
        <section data-flower={bouquet.art}>
          <h1>季 節 花 束　／　Seasonal Flowers</h1>
          <div>
            {collection.map((c, i) => (
              <button key={c.en} aria-pressed={i === bloom} onClick={() => setBloom(i)}>
                <img src={photo('hanahi', c.art)} alt={c.title + '花束'} />
                <span>
                  {c.title}　<i>{c.en}</i>
                </span>
              </button>
            ))}
          </div>
          <article key={bloom}>
            <h2>{bouquet.en}</h2>
            <p>{bouquet.detail}</p>
          </article>
        </section>
      </>,
      <>
        <section className="floral-story" id="chapter" tabIndex={-1}>
          {story}
        </section>
        <section id="second" className="floral-care" tabIndex={-1}>
          {care}
        </section>
      </>,
    )
  return (
    <Site brand="hanahi" note={hours}>
      <header data-bloom={bouquet.art}>
        <div className="hanahi-florist">
          <Wordmark brand="hanahi" />
          <button onClick={() => scrollTo('hanahi-story')}>枝日花室</button>
          <button onClick={() => scrollTo('contact')}>台南・中西區</button>
        </div>
        <div className="hanahi-window">
          <figure>
            <img src={photo('hanahi', bouquet.art)} key={bouquet.art} alt={bouquet.title + ' 季節花束'} />
          </figure>
          <div>
            <small>季 節 花 束　/　0{bloom + 1}</small>
            <h1 key={bouquet.en}>{bouquet.en}</h1>
            <p>{bouquet.detail}</p>
            <div className="hanahi-tones">
              {collection.map(({ title }, i) => (
                <button key={title} onClick={() => setBloom(i)} aria-current={i === bloom}>
                  <i />
                  {title}
                </button>
              ))}
            </div>
            <button onClick={() => scrollTo('hanahi-works')}>作品全覽　↓</button>
          </div>
        </div>
      </header>
      <main>
        <section id="hanahi-works">
          <div>
            <small>SEASONAL FLOWERS</small>
            <h2>季節花束</h2>
          </div>
          <div className="hanahi-album">
            {collection.map((bouquet, index) => (
              <Reveal key={bouquet.art} delay={index * 0.12}>
                <img src={photo('hanahi', bouquet.art)} alt={bouquet.title + '花束'} loading="lazy" />
                <h3>
                  {bouquet.title}　<i>{bouquet.en}</i>
                </h3>
                <p>{bouquet.detail}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <Reveal>
          <section id="hanahi-story">{story}</section>
        </Reveal>
        <section className="hanahi-care">{care}</section>
      </main>
    </Site>
  )
}
