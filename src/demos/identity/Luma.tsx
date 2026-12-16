import { useState } from 'react'
import { Reveal, useShowroom, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './luma.css'

const rooms = [
  { name: '潮聲雙人房', art: 'ocean', area: 14, detail: '落地弧窗正對海面。拉開窗簾，就能從床邊看清晨的第一道光。' },
  { name: '樹影雙人房', art: 'garden', area: 11, detail: '木窗外是棕櫚樹與中庭，適合讀書、午睡，或是安靜工作一陣。' },
  {
    name: '暖木家庭套房',
    art: 'suite',
    area: 22,
    detail: '臥房外另有獨立起居空間，家人可以在長桌玩桌遊，也可以各自找個角落讀書。',
  },
]

export default function Luma() {
  const [slide, setSlide] = useState(0)
  const scenes = [{ art: 'terrace', name: '醒來，海就在這裡。', detail: '恆春半島　／　澄隅海岸旅宿' }, ...rooms]
  const room = scenes[slide]
  const hours = '澄隅海岸旅宿　入住 15:00　退房 11:00'
  const { wide, page, link, contact } = useShowroom('luma', hours)
  const origin = (
    <>
      <h2>一棟朝海的老房子</h2>
      <div>
        <p>恆春半島的風</p>
        <p>
          第一次來看這棟房子，是落山風最強的一天。推開院門，路上的風聲忽然小了，兩排屋舍之間的中庭裡，有人正安安穩穩地曬著床單。
        </p>
        <p>
          改建時，我們保留了這座避風的院子。客房之間的走廊向它敞開，早上端著咖啡走過去，總能聞到廚房裡剛出爐的麵包。
        </p>
      </div>
    </>
  )
  const day = (
    <>
      <img src={photo('luma', 'shore')} loading="lazy" alt="清晨海邊的浪花" />
      <div>
        <p>02　/　SLOW MORNINGS</p>
        <h2>日出前的沙灘</h2>
        <p>
          早上六點，在露台取一壺冰茶。沿著木棧道走三分鐘，就能赤腳走進潮間帶。回程的早餐桌上，已準備好當季水果與熱麵包。
        </p>
      </div>
    </>
  )
  const stay = (
    <>
      <div>
        <p>03　/　A DAY AT LUMA</p>
        <h2>從早餐到晚風</h2>
      </div>
      <dl>
        <div>
          <dt>07:30</dt>
          <dd>
            <h3>中庭早餐</h3>長桌供餐到十點。果醬用鄰近果園的當季水果熬製，麵包和煎蛋則從一旁的開放廚房端出來。
          </dd>
        </div>
        <div>
          <dt>15:00</dt>
          <dd>
            <h3>露台與水池</h3>入住後可在一樓領取浴巾。露台向西，太陽移到屋簷外時，靠近棕櫚樹的躺椅仍有一片樹蔭。
          </dd>
        </div>
        <div>
          <dt>19:30</dt>
          <dd>
            <h3>半島散步圖</h3>
            客廳有一疊手繪地圖，標出漁港邊的麵攤和回程的老冰店。晚上十點以後，中庭留給房客安靜休息。
          </dd>
        </div>
      </dl>
    </>
  )

  if (wide)
    return page(
      <>
        <div className="ocean-view">
          <img src={photo('luma', room.art)} alt={slide === 0 ? '面海露台、泳池與棕櫚樹' : room.name} key={room.art} />
          <nav>
            {link('老屋與海')}
            <Wordmark brand="luma" />
            {contact('旅宿位置')}
          </nav>
          <div className="shore-text" key={slide}>
            <small>{slide === 0 ? '澄隅海岸旅宿　/　恆春半島' : '客房　/　' + rooms[slide - 1].area + ' 坪'}</small>
            <h1>{room.name}</h1>
            <p>{room.detail}</p>
          </div>
          <div className="room-nav">
            <button aria-label="上一個空間" onClick={() => setSlide((slide + scenes.length - 1) % scenes.length)}>
              ←
            </button>
            <span>0{slide + 1}　／　04</span>
            <button aria-label="下一個空間" onClick={() => setSlide((slide + 1) % scenes.length)}>
              →
            </button>
          </div>
        </div>
        <aside>
          <h2>住在海邊</h2>
          {scenes.map((s, i) => (
            <button key={s.art} onClick={() => setSlide(i)} aria-pressed={i === slide}>
              <img src={photo('luma', s.art)} alt="" />
              {i === 0 ? '海岸露台' : s.name}
            </button>
          ))}
          {link('島上日常　↓', 'second')}
        </aside>
      </>,
      <>
        <section id="chapter" tabIndex={-1} className="coast-history">
          {origin}
        </section>
        <section id="second" tabIndex={-1} className="coast-day">
          {day}
          <article>{stay}</article>
        </section>
      </>,
    )
  return (
    <Site brand="luma" note={hours}>
      <header>
        <nav>
          <button onClick={() => scrollTo('luma-day')}>島上日常</button>
          <Wordmark brand="luma" />
          <button onClick={() => scrollTo('contact')}>旅宿位置</button>
        </nav>
        <figure>
          <img
            key={room.art}
            src={photo('luma', room.art)}
            alt={slide === 0 ? '面海露台、泳池與棕櫚樹' : room.name}
            fetchPriority="high"
          />
        </figure>
        <div className="luma-view">
          <button aria-label="上一個空間" onClick={() => setSlide((slide + scenes.length - 1) % scenes.length)}>
            ←
          </button>
          <div aria-live="polite">
            <h1>{room.name}</h1>
            <p>{room.detail}</p>
          </div>
          <button aria-label="下一個空間" onClick={() => setSlide((slide + 1) % scenes.length)}>
            →
          </button>
        </div>
        <div className="luma-scenes">
          {scenes.map((s, i) => (
            <button key={s.art} onClick={() => setSlide(i)} aria-current={i === slide}>
              {i === 0 ? '海岸露台' : s.name}
            </button>
          ))}
        </div>
      </header>
      <main>
        <section id="luma-rooms">
          <p>01　/　THE ROOMS</p>
          <h2>在海邊住幾晚</h2>
          <div className="luma-gallery">
            {rooms.map((room, index) => (
              <Reveal key={room.art} delay={index * 0.1}>
                <img src={photo('luma', room.art)} alt={room.name} loading="lazy" />
                <h3>
                  {room.name}　<small>{room.area} 坪</small>
                </h3>
                <p>{room.detail}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <section className="luma-origin">{origin}</section>
        <Reveal>
          <section id="luma-day">{day}</section>
        </Reveal>
        <section id="luma-stay">{stay}</section>
      </main>
    </Site>
  )
}
