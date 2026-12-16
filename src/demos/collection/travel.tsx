import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './travel.css'

export function Ridge() {
  const { cover, shot, subject, title, entries, article, story, facts, image, guide, drawing } = parts('ridge')

  return (
    <>
      <header>
        <div className="panorama">{cover}</div>
        <nav className="ed-row">
          <strong>△ RIDGE</strong>
          <button onClick={() => go('story')}>關於稜行</button>
          <button onClick={() => go('info')}>出發之前</button>
        </nav>
        <div className="ascent">
          <small>{subject}　/　南投仁愛</small>
          <h1>{title}</h1>
        </div>
        <div className="treks">
          <svg className="trail" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M0 87 L46 79 94 81 166 60 215 68 253 58 340 70 430 45 475 52 510 31 545 41 573 35 602 55 680 60 695 69 741 48 770 54 824 14 849 5 875 23 926 46 963 41 1000 59"
              fill="none"
              stroke="currentColor"
              pathLength="1"
            />
          </svg>
          {entries.map(([time, name], i) => (
            <button key={name} onClick={() => go('entry-' + i)}>
              {shot(i)}
              <span>
                <small>{time}</small>
                <br />
                {name}
              </span>
              <b>↗</b>
            </button>
          ))}
        </div>
      </header>
      <main id="reading">
        <div className="trailhead">
          {guide}
          <aside>
            {drawing}
            {facts}
          </aside>
        </div>
        <div className="field">
          {image}
          {article}
          {story}
        </div>
      </main>
    </>
  )
}

export function Sail() {
  const { cover, shot, title, entries, article, story, facts, image, guide } = parts('sail')
  const [leg, setLeg] = useState(1)
  return (
    <>
      <header>
        <div className="logbook">
          <small>澎湖　/　馬公港</small>
          <b>Vela　帆嶼</b>
          <button onClick={() => go('info')}>甲板生活</button>
        </div>
        <div className="voyage">
          {cover}
          <h1>{title}</h1>
        </div>
        <div className="log">
          <div className="clock">
            {entries.map(([time], i) => (
              <button key={time} aria-current={i === leg} onClick={() => setLeg(i)}>
                {time}
              </button>
            ))}
          </div>
          <figure key={leg}>
            {shot(leg)}
            <i aria-hidden="true">✦</i>
          </figure>
          <div key={'log-' + leg}>
            <small>Log 0{leg + 1}　/　船長日誌</small>
            <h2>{entries[leg][1]}</h2>
            <p>{entries[leg][2]}</p>
          </div>
        </div>
      </header>
      <main id="reading">
        {guide}
        <div className="porthole">
          {article}
          {image}
          {facts}
        </div>
        {story}
      </main>
    </>
  )
}

export function Dawn() {
  const { cover, closeup, subject, title, article, story, facts, image, guide } = parts('dawn')
  const [rise, setRise] = useState(false)
  return (
    <>
      <header>
        <nav className="ed-row">
          <button onClick={() => go('guide')}>認識機組</button>
          <b>Dawn</b>
          <button onClick={() => go('info')}>清晨到訪</button>
        </nav>
        <div className="daybreak">
          <section>
            <small>LUYE　✳　TAITUNG</small>
            <h1>{title}</h1>
            <p>{subject}</p>
            <button onClick={() => setRise(!rise)}>{rise ? '回到地面　↓' : '抬頭看球頂　↑'}</button>
          </section>
          <div>
            {cover}
            {rise && closeup}
          </div>
        </div>
      </header>
      <main id="reading">
        <div className="balloon">
          {facts}
          {image}
          {article}
        </div>
        <div className="flight">
          {guide}
          {story}
        </div>
      </main>
    </>
  )
}

export function Snow() {
  const { cover, title, entries, article, story, facts, image, guide } = parts('snow')
  const [level, setLevel] = useState(0)
  return (
    <>
      <header>
        <div className="snow-brand">
          <b>❄ SNØ</b>
          <button onClick={() => go('info')}>山腳服務　↘</button>
        </div>
        <div className="snowfield">
          <div>
            {cover}
            <h1>{title}</h1>
          </div>
          <section>
            <small>NISEKO ／ 雪線　二世谷</small>
            <h2>雪場分區圖</h2>
            <svg viewBox="0 0 360 185" aria-hidden="true">
              <path d="M0 144L85 69L131 93L222 5L360 148V179H0" fill="#aacce9" />
              <path d="M0 144L85 69L59 122L131 93L222 5L178 85L310 179H0" fill="#fff" />
              {[
                'M64 135L78 149L135 162L142 174',
                'M138 79L95 101L115 113L54 128L64 135',
                'M222 14L189 58L203 63L138 79',
              ].map((d, i) => (
                <path
                  d={d}
                  key={i + '-' + level}
                  pathLength="1"
                  fill="none"
                  stroke={level === i ? '#f44513' : '#143353'}
                  strokeWidth={level === i ? 7 : 3}
                  strokeLinecap="round"
                />
              ))}
            </svg>
            <div className="stations">
              {entries.map(([code], i) => (
                <button key={code} aria-current={level === i} onClick={() => setLevel(i)}>
                  {code}
                </button>
              ))}
            </div>
            <p aria-live="polite">{entries[level][2]}</p>
          </section>
        </div>
        <nav>
          {entries.map(([code, name], i) => (
            <button key={code} onClick={() => go('entry-' + i)}>
              0{i + 1}　{name}　↘
            </button>
          ))}
        </nav>
      </header>
      <main id="reading">
        <div className="ski-lifts">
          {guide}
          {facts}
        </div>
        <div className="ski-lodge">
          {article}
          {image}
        </div>
        {story}
      </main>
    </>
  )
}
