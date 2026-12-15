import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './hanahi.css'

const collection = [
  { title: '暮粉', en: 'Rosé', art: 'rose', detail: '豆沙玫瑰、蜜桃康乃馨，搭一條柔軟的裸粉緞帶。花頭收得低，從上方也能看見玫瑰一圈圈朝中心捲起的花瓣。' },
  { title: '朝陽', en: 'Soleil', art: 'sun', detail: '香檳橘與淡黃交錯，留幾片清新的綠葉在花束邊緣。把枝條的高度錯開，讓細長的小花從葉子之間探出來，隨著腳步輕輕擺動。' },
  { title: '莓果', en: 'Cassis', art: 'berry', detail: '深紫與酒紅花朵之間，點綴小朵奶白與霧綠枝葉。最深的一朵放在中心偏下，旁邊留一點空隙，整束花看起來更輕。' },
]

export default function Hanahi() {
  return (
    <Site brand="hanahi" note="枝日花室　台南中西區　週二休息">
      <header>
        <nav aria-label="枝日導覽">
          <Wordmark brand="hanahi" />
          <button onClick={() => scrollTo('hanahi-story')}>關於花室</button>
          <button onClick={() => scrollTo('contact')}>花室資訊</button>
        </nav>
        <div className="hanahi-cover">
          <img src={photo('hanahi','rose')} alt="粉色玫瑰與柔軟緞帶" fetchPriority="high" />
          <div>
            <small>枝 日 花 室　·　TAINAN</small>
            <h1>Flowers<br /><i>for you</i></h1>
            <p>把沒說出口的話，紮成一束。</p>
            <button onClick={() => scrollTo('hanahi-works')}>看花藝作品　↓</button>
          </div>
          <img src={photo('hanahi','petals')} alt="淺粉色花瓣層層綻開" />
        </div>
      </header>
      <main>
        <section id="hanahi-works">
          <div><small>SEASONAL FLOWERS</small><h2>季節花束</h2></div>
          <div className="hanahi-album">
            {collection.map((bouquet, index) => (
              <Reveal key={bouquet.art} delay={index * .12}>
                <img src={photo('hanahi',bouquet.art)} alt={bouquet.title + '花束'} loading="lazy" />
                <h3>{bouquet.title}　<i>{bouquet.en}</i></h3>
                <p>{bouquet.detail}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <Reveal>
          <section id="hanahi-story">
            <div><small>THE FLOWER ROOM</small><h2>在巷裡，等花醒來。</h2>
              <p>早上六點去花市，回來剪枝、換水，等每一枝花舒展。看過當天的花色，再決定這一束該從哪一枝開始。</p>
              <p>工作桌上有一本剪貼簿，貼的是前幾季留下來的包裝紙和壓花。遇見以前用過的花材，我們就翻回那一頁，看看今年的顏色深了多少。</p>
              <p>花室開放時間　12:00 – 18:00</p>
            </div>
            <img loading="lazy" src={photo('hanahi','florist')} alt="花藝師在窗邊整理花材" />
          </section>
        </Reveal>
        <section className="hanahi-care">
          <div><small>AFTER THE RIBBON</small><h2>緞帶拆開以後</h2></div>
          <div>
            <p>花束帶回家的那天，先把花瓶洗乾淨。選一只瓶口能輕輕托住花枝的容器，拆掉包裝紙，留著綁束的棉線，就能保留花藝師安排的方向。</p>
            <p>剪去會泡到水裡的葉子，花腳斜剪一小段，放進乾淨的水中。每天換水，避開午後的直射陽光和冷氣出風口。</p>
            <p>過幾天，先謝的花可以單獨抽走。把還精神的枝葉分裝進小玻璃瓶，一瓶留在早餐桌，一瓶放在床邊。</p>
          </div>
        </section>
      </main>
    </Site>
  )
}
