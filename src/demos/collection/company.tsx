import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts, Spread } from './Reading.tsx'
import './company.css'

export function Axis() {
  const { cover, subject, title, entries, article, story, facts, image, guide, drawing } = parts('axis')
  const issues = ['驗收標準應該怎麼寫？', '插畫可以給海外門市使用嗎？', '誰來整理每月收到的合約？']
  return (
    <>
      <header>
        <nav className="ed-row">
          <b>AXIS</b>
          <span>{subject}</span>
          <button onClick={() => go('guide')}>企業服務</button>
          <button onClick={() => go('contact')}>聯絡本所</button>
        </nav>
        <div className="opinion">
          <div>
            <small>衡理專欄　/　契約實務</small>
            <h1>{title}</h1>
            <p>從工作範圍到驗收條件，一份合作契約應該記下哪些事？</p>
            <button onClick={() => go('story')}>閱讀專欄　⟶</button>
          </div>
          {cover}
        </div>
      </header>
      <main id="reading">
        <section className="cases">
          <h2>企業常見問題</h2>
          {entries.map(([, name], i) => (
            <details key={name} name="business">
              <summary>{issues[i]}</summary>
              <p>
                {
                  [
                    '先列出交付格式和數量，接著約定驗收期限、修改輪次與通知方式。',
                    '要看授權的地區、媒介和使用對象。海外分店或加盟商可能需要另外取得授權。',
                    '可依部門指定窗口，將收件日、回覆期限與審閱結果放在同一份追蹤清單中。',
                  ][i]
                }
              </p>
              <button onClick={() => go('entry-' + i)}>了解{name} →</button>
            </details>
          ))}
        </section>
        {guide}
        <Spread treatment="counsel">
          <div>
            {article}
            {story}
          </div>
          {image}
        </Spread>
        <Spread treatment="quiet">
          {facts}
          {drawing}
        </Spread>
      </main>
    </>
  )
}

export function Helios() {
  const { cover, closeup, subject, title, article, story, facts, image, guide, drawing } = parts('helios')
  const [detail, setDetail] = useState(false)
  const [hour, setHour] = useState(2)
  const watts = [8, 53, 88, 65, 17]
  return (
    <>
      <header>
        <div className="solar">
          <b>☼ Helios</b>
          <nav>
            <button onClick={() => go('guide')}>案場服務</button>
            <button onClick={() => go('info')}>維運報告</button>
          </nav>
        </div>
        <div className="plant">
          {detail ? closeup : cover}
          <h1>
            {subject}
            <br />
            {title}
          </h1>
          <button aria-label="切換情境照" onClick={() => setDetail(!detail)}>
            {detail ? '看案場全景' : '看工程師巡檢'}　⇄
          </button>
        </div>
        <div className="power">
          <section>
            <small>鹿港　／　晴天發電示意</small>
            <h2>{hour * 3 + 6}:00</h2>
            <output>
              {watts[hour]} <small>kW</small>
            </output>
          </section>
          <div>
            {watts.map((value, i) => (
              <button key={i} aria-current={i === hour} onClick={() => setHour(i)}>
                <span style={{ height: value + '%' }} />
                {6 + 3 * i} 時
              </button>
            ))}
          </div>
        </div>
      </header>
      <main id="reading">
        <Spread treatment="edge">
          {image}
          {guide}
        </Spread>
        {facts}
        <Spread>
          {article}
          <div>
            {drawing}
            {story}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Relay() {
  const { cover, entries, article, story, facts, image, guide, drawing } = parts('relay')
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
                  key={d}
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
        <Spread treatment="logistics">
          {guide}
          {facts}
        </Spread>
        {story}
        <Spread treatment="edge">
          <div>
            {drawing}
            {article}
          </div>
          {image}
        </Spread>
      </main>
    </>
  )
}

export function Desk() {
  const { cover, shot, subject, title, entries, article, story, facts, image, guide, drawing } = parts('desk')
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
          <figure>
            {cover}
            {room >= 0 && shot(room)}
            <figcaption>{room < 0 ? '鄰座　/　台中西區綠廊街 7 號 2 樓' : entries[room][2]}</figcaption>
          </figure>
        </div>
      </header>
      <main id="reading">
        {guide}
        <Spread treatment="office-day">
          {image}
          <div>
            {article}
            {facts}
          </div>
        </Spread>
        <Spread treatment="band">
          {drawing}
          {story}
        </Spread>
      </main>
    </>
  )
}
