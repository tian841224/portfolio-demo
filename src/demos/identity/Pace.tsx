import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './pace.css'

const sessions = [
  { name: '日落輕鬆跑', day: 2, time: '18:30', image: 'road', alt: '夕陽下的跑者', distance: '3 KM', location: '大稻埕碼頭', plan: '從快走開始，交替慢跑與快走，每公里約 8 分鐘。' },
  { name: '操場間歇跑', day: 4, time: '19:30', image: 'relay', alt: '跑道上的起跑練習', distance: '6 KM', location: '臺北田徑場', plan: '兩公里暖身，接著八組 400 公尺加速跑，最後緩跑收操。' },
  { name: '晨光跑姿課', day: 6, time: '07:00', image: 'track', alt: '俯視紅色田徑場上的跑者', distance: '4 KM', location: '臺北田徑場', plan: '分組練習擺臂和落地節奏，再用輕鬆配速完成四公里。' },
  { name: '長坡耐力跑', day: 0, time: '06:30', image: 'hills', alt: '沿著山路慢跑的跑者', distance: '12 KM', location: '劍南路站 1 號出口', plan: '沿山路往返，爬升約 250 公尺。中途兩處補水，請自備水壺。' },
]

export default function Pace() {
  return (
    <Site brand="pace" note="序速跑團　台北城市跑步社群">
      <header>
        <nav aria-label="序速導覽">
          <Wordmark brand="pace" />
          <button onClick={() => scrollTo('pace-list')}>每週課表</button>
          <button onClick={() => scrollTo('contact')}>聯絡跑團</button>
        </nav>
        <div className="pace-poster">
          <img src={photo('pace','start')} alt="穿著釘鞋的選手在紅色跑道上準備起跑" fetchPriority="high" />
          <h1>RUN<br />WITH US<span>.</span></h1>
          <div><p>序速跑團　台北</p><button onClick={() => scrollTo('pace-list')}>看看我們怎麼跑　↓</button></div>
        </div>
      </header>
      <main>
        <div className="pace-line">TUE　/　THU　/　SAT　/　SUN <span>TAIPEI CITY RUNNING CLUB</span></div>
        <section id="pace-list">
          <h2>每週課表</h2>
          {sessions.map((run, index) => (
            <Reveal key={run.name} className="pace-row">
              <img src={photo('pace',run.image)} alt={run.alt} loading="lazy" />
              <div>
                <small>0{index + 1}　/　週{'日一二三四五六'[run.day]}　{run.time}　{run.location}</small>
                <h3>{run.name}</h3>
                <p>{run.plan}</p>
              </div>
              <strong>{run.distance}</strong>
            </Reveal>
          ))}
        </section>
      </main>
    </Site>
  )
}
