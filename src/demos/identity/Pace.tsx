import { useState } from 'react'
import { Choices, Site, Wordmark, photo, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './pace.css'

const sessions = [
  { name: '日落輕鬆跑', day: 2, level: 1, time: '18:30', image: 'road', alt: '夕陽下的跑者', distance: '3 KM', location: '大稻埕碼頭', plan: '從快走開始，交替慢跑與快走，每公里約 8 分鐘。' },
  { name: '操場間歇跑', day: 4, level: 2, time: '19:30', image: 'relay', alt: '跑道上的起跑練習', distance: '6 KM', location: '臺北田徑場', plan: '兩公里暖身，接著八組 400 公尺加速跑，最後緩跑收操。' },
  { name: '晨光跑姿課', day: 6, level: 1, time: '07:00', image: 'track', alt: '俯視紅色田徑場上的跑者', distance: '4 KM', location: '臺北田徑場', plan: '分組練習擺臂和落地節奏，再用輕鬆配速完成四公里。' },
  { name: '長坡耐力跑', day: 0, level: 2, time: '06:30', image: 'hills', alt: '沿著山路慢跑的跑者', distance: '12 KM', location: '劍南路站 1 號出口', plan: '沿山路往返，爬升約 250 公尺。中途兩處補水，請自備水壺。' },
]
const levels = ['全部課程', '新手', '進階']

export default function Pace() {
  const [level, setLevel] = useState(0)
  const [active, setActive] = useState(sessions[0])
  const [week, setWeek] = useState(0)
  const days = useDays().filter(item => item.day === active.day)
  const { openDialog, dialogElement } = useDemoDialog('bg-black text-white', 'text-black')
  return (
    <Site brand="pace" note="台北城市跑團　體驗課免費，場次均為示範">
      <header>
        <nav aria-label="序速導覽">
          <Wordmark brand="pace" />
          <button onClick={() => scrollTo('pace-list')}>每週課表</button>
          <button onClick={() => scrollTo('pace-detail')}>體驗報名 ↗</button>
        </nav>
        <div className="pace-poster">
          <img src={photo('pace','start')} alt="穿著釘鞋的選手在紅色跑道上準備起跑" fetchPriority="high" />
          <h1>RUN<br />WITH US<span>.</span></h1>
          <div><p>序速跑團　台北</p><button onClick={() => scrollTo('pace-list')}>找一場一起跑　↓</button></div>
        </div>
      </header>
      <main>
        <div className="pace-line">TUE　/　THU　/　SAT　/　SUN <span>TAIPEI CITY RUNNING CLUB</span></div>
        <section id="pace-list">
          <div className="pace-head">
            <h2>每週課表</h2>
            <Choices label="課程強度" options={levels} value={level} onChange={i => {
              setLevel(i)
              if (i && active.level !== i) setActive(sessions.find(s => s.level === i)!)
            }} />
          </div>
          {sessions.filter(s => !level || s.level === level).map(s =>
            <button className="pace-row" key={s.name} aria-pressed={s === active} onClick={() => {
              setActive(s)
              scrollTo('pace-detail')
            }}>
              <span>週{'日一二三四五六'[s.day]}　{s.time}</span><b>{s.name}</b><span>{levels[s.level]}</span>
              <strong>{s.distance}</strong><span aria-hidden="true">↘</span>
            </button>
          )}
        </section>
        <section id="pace-detail">
          <img src={photo('pace',active.image)} className="id-switch" key={active.name} alt={active.alt} loading="lazy" />
          <div>
            <small>FREE TRIAL　/　{active.distance}</small>
            <h2>{active.name}</h2>
            <p>{active.plan}</p><p>集合地點　{active.location}</p>
            <Choices label="開跑日期" options={days.map(d => d.label + ' ' + active.time)} value={week} onChange={setWeek} />
            <button className="pace-join" onClick={e => openDialog(e, `${days[week].label} ${active.time}，${active.location}集合。${active.name}，${active.distance}。這是報名體驗，不會實際佔用名額。`, '試跑報名預覽')}>報名試跑　↗</button>
          </div>
        </section>
      </main>
      {dialogElement}
    </Site>
  )
}
