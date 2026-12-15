import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './luma.css'

const rooms = [
  { name: '潮聲雙人房', art: 'ocean', area: 14, detail: '落地弧窗正對海面。拉開窗簾，就能從床邊看清晨的第一道光。' },
  { name: '樹影雙人房', art: 'garden', area: 11, detail: '木窗外是棕櫚樹與中庭，適合讀書、午睡，或是安靜工作一陣。' },
  { name: '暖木家庭套房', art: 'suite', area: 22, detail: '臥房外另有獨立起居空間，家人可以在長桌玩桌遊，也可以各自找個角落讀書。' },
]

export default function Luma() {
  return (
    <Site brand="luma" note="澄隅海岸旅宿　入住 15:00　退房 11:00">
      <header>
        <img src={photo('luma', 'terrace')} alt="面向大海的露台、泳池與棕櫚樹" fetchPriority="high" />
        <nav aria-label="澄隅導覽">
          <Wordmark brand="luma" />
          <button onClick={() => scrollTo('luma-rooms')}>海岸客房</button>
          <button onClick={() => scrollTo('luma-day')}>島上日常</button>
          <button onClick={() => scrollTo('contact')}>旅宿資訊</button>
        </nav>
        <div className="luma-title">
          <p>LUMA　/　ISLAND RETREAT</p>
          <h1>醒來，海就在這裡。</h1>
          <button onClick={() => scrollTo('luma-rooms')}>探索澄隅　↓</button>
        </div>
      </header>
      <main>
        <section id="luma-rooms">
          <p>01　/　THE ROOMS</p>
          <h2>在海邊住幾晚</h2>
          <div className="luma-gallery">
            {rooms.map((room, index) => (
              <Reveal key={room.art} delay={index * .1}>
                <img src={photo('luma',room.art)} alt={room.name} loading="lazy" />
                <h3>{room.name}　<small>{room.area} 坪</small></h3>
                <p>{room.detail}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <Reveal>
          <section id="luma-day">
            <img src={photo('luma','shore')} loading="lazy" alt="清晨海邊的浪花" />
            <div><p>02　/　SLOW MORNINGS</p><h2>日出前的沙灘</h2>
              <p>早上六點，在露台取一壺冰茶。沿著木棧道走三分鐘，就能赤腳走進潮間帶。回程的早餐桌上，已準備好當季水果與熱麵包。</p>
            </div>
          </section>
        </Reveal>
      </main>
    </Site>
  )
}
