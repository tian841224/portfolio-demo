import { useState } from 'react'
import { Reveal, useShowroom, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './pace.css'

const sessions = [
  {
    name: '日落輕鬆跑',
    day: 2,
    time: '18:30',
    image: 'road',
    alt: '夕陽下的跑者',
    distance: '3 KM',
    location: '大稻埕碼頭',
    plan: '從快走開始，交替慢跑與快走，每公里約 8 分鐘。',
  },
  {
    name: '操場間歇跑',
    day: 4,
    time: '19:30',
    image: 'relay',
    alt: '跑道上的起跑練習',
    distance: '6 KM',
    location: '臺北田徑場',
    plan: '兩公里暖身，接著八組 400 公尺加速跑，最後緩跑收操。',
  },
  {
    name: '晨光跑姿課',
    day: 6,
    time: '07:00',
    image: 'track',
    alt: '俯視紅色田徑場上的跑者',
    distance: '4 KM',
    location: '臺北田徑場',
    plan: '分組練習擺臂和落地節奏，再用輕鬆配速完成四公里。',
  },
  {
    name: '長坡耐力跑',
    day: 0,
    time: '06:30',
    image: 'hills',
    alt: '沿著山路慢跑的跑者',
    distance: '12 KM',
    location: '劍南路站 1 號出口',
    plan: '沿山路往返，爬升約 250 公尺。中途兩處補水，請自備水壺。',
  },
]

export default function Pace() {
  const [day, setDay] = useState(0)
  const session = sessions[day]
  const hours = '序速跑團　台北城市跑步社群'
  const { wide, page, link, contact } = useShowroom('pace', hours)
  const intro = (
    <>
      <h2>
        第一公里，
        <br />
        一起暖身。
      </h2>
      <div>
        <p>
          序速從大稻埕碼頭的週二夜跑開始。最早只有四個人，跑到第一座橋就停下來等剛下班的朋友。現在多了操場課和週末山路，週二的集合點還在老地方。
        </p>
        <p>每次出發都有人領跑、有人在隊尾陪跑。前段跑得快的夥伴會在折返點回頭，陪後面的隊友一起跑完最後一段。</p>
      </div>
    </>
  )
  const crew = (
    <>
      <h2>在隊伍的兩端</h2>
      <div>
        <Reveal>
          <small>LEAD　/　領跑員</small>
          <h3>阿岑的路線筆記</h3>
          <p>
            出發前半小時，我會先沿河堤走一段，看哪個轉角在施工，哪座飲水台有開。帶第一次來的朋友跑，我最常問的是「還能跟我聊晚餐嗎？」
          </p>
        </Reveal>
        <Reveal>
          <small>SWEEP　/　壓隊員</small>
          <h3>小柏的最後一圈</h3>
          <p>
            以前我也常在第二圈停下來。現在遇到想走一段的夥伴，我們就一起走到下一盞路燈，再看看要不要跑起來。收操前，大家都會回到集合點。
          </p>
        </Reveal>
      </div>
    </>
  )
  const kit = (
    <>
      <strong>第一次跟跑</strong>
      <p>
        週二最適合熟悉隊伍。提前十分鐘到碼頭廣場找螢光黃隊旗，穿反光衣物、帶飲水。現場沒有寄物服務，河濱封閉或雷雨時休跑。
      </p>
    </>
  )

  if (wide)
    return page(
      <>
        <div className="race-head">
          <Wordmark brand="pace" />
          <span>序速跑團　/　TAIPEI</span>
          {link('跑團故事')}
          {link('第一次跟跑', 'second')}
          {contact('聯絡跑團')}
        </div>
        <figure key={day}>
          <img src={photo('pace', session.image)} alt={session.alt} />
          <h1>{session.distance}</h1>
        </figure>
        <div className="bib" key={session.name}>
          <small>週{'日一二三四五六'[session.day]}　/　集合地點</small>
          <h2>{session.name}</h2>
          <b>
            {session.time}　{session.location}
          </b>
          <p>{session.plan}</p>
        </div>
        <div className="lanes-list">
          {sessions.map((run, i) => (
            <button key={run.day} aria-pressed={day === i} onClick={() => setDay(i)}>
              <small>週{'日一二三四五六'[run.day]}</small>
              <span>{run.time}</span>
              {run.name}
              <b>{run.distance}　↗</b>
            </button>
          ))}
        </div>
      </>,
      <>
        <section className="pace-history" id="chapter" tabIndex={-1}>
          {intro}
        </section>
        <div className="race-notes">{crew}</div>
        <aside id="second" tabIndex={-1} className="pace-arrival">
          {kit}
        </aside>
      </>,
    )
  return (
    <Site brand="pace" note={hours}>
      <header>
        <div className="pace-stub">
          <Wordmark brand="pace" />
          <small>台北　/　序速跑團</small>
          <button onClick={() => scrollTo('pace-list')}>每週課表 ↓</button>
        </div>
        <div className="pace-track">
          <div>
            <h1 key={session.image}>{session.distance}</h1>
            <p>
              週{'日一二三四五六'[session.day]} ・ {session.time}　{session.location}
            </p>
            <strong>{session.name}</strong>
            <p aria-live="polite">{session.plan}</p>
            <div>
              {sessions.map(({ distance }, i) => (
                <button key={distance} aria-current={day === i} onClick={() => setDay(i)}>
                  {distance}
                </button>
              ))}
            </div>
          </div>
          <img key={session.image} src={photo('pace', session.image)} alt={session.alt} fetchPriority="high" />
        </div>
      </header>
      <main>
        <div className="pace-line">
          {sessions.map((run) => (
            <button key={run.day} onClick={() => scrollTo('run-' + run.day)}>
              週{'日一二三四五六'[run.day]} <b>{run.time}</b> <span>{run.distance}　↘</span>
            </button>
          ))}
        </div>
        <section id="pace-list">
          <h2>每週課表</h2>
          {sessions.map((run, index) => (
            <Reveal key={run.name} className="pace-row">
              <img src={photo('pace', run.image)} alt={run.alt} loading="lazy" />
              <div>
                <small>
                  0{index + 1}　/　週{'日一二三四五六'[run.day]}　{run.time}　{run.location}
                </small>
                <h3 id={'run-' + run.day}>{run.name}</h3>
                <p>{run.plan}</p>
              </div>
              <strong>{run.distance}</strong>
            </Reveal>
          ))}
        </section>
        <section className="pace-intro">{intro}</section>
        <section className="pace-crew">{crew}</section>
        <aside className="pace-kit">{kit}</aside>
      </main>
    </Site>
  )
}
