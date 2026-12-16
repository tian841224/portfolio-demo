import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './company.css'

export function Relay() {
  const { cover, entries, article, story, image, guide, drawing } = parts('relay')
  const [port, setPort] = useState(0)
  const routes = ['M180 98 Q126 54 84 100', 'M180 98 Q215 13 309 34', 'M180 98 Q176 209 49 219']
  return (
    <>
      <header>
        <nav className="ed-row">
          <b>▰ RELAY</b>
          <small>聯航物流 ／ 海運併櫃</small>
          <button onClick={() => go('info')}>出貨文件</button>
          <button onClick={() => go('contact')}>高雄辦公室</button>
        </nav>
        <div className="freight">
          {cover}
          <h1>從高雄出港</h1>
        </div>
        <div className="ports">
          <div>
            <small>航線索引 / FROM KHH</small>
            {entries.map(([code, name], i) => (
              <button
                key={code}
                className="ed-row"
                onClick={() => {
                  setPort(i)
                  go('entry-' + i)
                }}
              >
                {code}　{name}
                <span>↘</span>
              </button>
            ))}
          </div>
          <div>
            <small>亞洲港口示意圖　/　選擇目的港</small>
            <svg viewBox="0 0 360 240" aria-hidden="true">
              {routes.map((d, i) => (
                <path
                  key={d + port}
                  className={port === i ? 'shipping-route' : undefined}
                  pathLength={port === i ? 1 : undefined}
                  d={d}
                  fill="none"
                  stroke={port === i ? '#1047c3' : '#97b5cd'}
                  strokeDasharray={port === i ? '0' : '5 5'}
                  strokeWidth="2"
                />
              ))}
              <circle cx="180" cy="98" r="5" fill="#1047c3" />
              <text x="192" y="106">
                KHH
              </text>
            </svg>
            {entries.map(([code], i) => (
              <button key={code} aria-current={i === port} onClick={() => setPort(i)}>
                {code}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main id="reading">
        <div className="manifest">
          {guide}
          <aside>
            {drawing}
          </aside>
        </div>
        <div className="terminal">
          {article}
          {image}
          {story}
        </div>
      </main>
    </>
  )
}

export function Desk() {
  const { cover, shot, subject, title, entries, article, story, image, guide } = parts('desk')
  const [room, setRoom] = useState(-1)
  return (
    <>
      <header>
        <nav className="ed-row">
          <strong>Desk.</strong>
          <span>{subject}</span>
          <button onClick={() => go('info')}>一天的使用時間</button>
          <button onClick={() => go('contact')}>台中・草悟道 ↗</button>
        </nav>
        <div className="workspace">
          <section>
            <small>OPEN 09 – 19</small>
            <h1>{title}</h1>
            {['空間全景', ...entries.map((e) => e[1])].map((name, i) => (
              <button key={name} aria-current={room === i - 1} onClick={() => setRoom(i - 1)}>
                {name}
                <span>{i ? entries[i - 1][0] : '↗'}</span>
              </button>
            ))}
          </section>
          <figure key={room}>
            {cover}
            {room >= 0 && shot(room)}
            <figcaption>{room < 0 ? '鄰座　/　台中西區綠廊街 7 號 2 樓' : entries[room][2]}</figcaption>
          </figure>
        </div>
      </header>
      <main id="reading">
        <div className="spaces">
          {guide}
        </div>
        <div className="resident">
          {image}
          {article}
        </div>
        {story}
      </main>
    </>
  )
}
