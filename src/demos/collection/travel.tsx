import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts, Spread } from './Reading.tsx'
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
        <Spread treatment="trail">
          <div>
            {drawing}
            {article}
          </div>
          {guide}
        </Spread>
        {facts}
        <Spread treatment="edge">
          {image}
          {story}
        </Spread>
      </main>
    </>
  )
}

export function Sail() {
  const { cover, shot, title, entries, article, story, facts, image, guide, drawing } = parts('sail')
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
          {shot(leg)}
          <div>
            <small>Log 0{leg + 1}　/　船長日誌</small>
            <h2>{entries[leg][1]}</h2>
            <p>{entries[leg][2]}</p>
          </div>
        </div>
      </header>
      <main id="reading">
        {guide}
        <Spread treatment="captain">
          <div>
            {article}
            {story}
          </div>
          {image}
        </Spread>
        <Spread treatment="quiet">
          {drawing}
          {facts}
        </Spread>
      </main>
    </>
  )
}

export function Dawn() {
  const { cover, closeup, subject, title, article, story, facts, image, guide, drawing } = parts('dawn')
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
        <div className="wind">
          {drawing}
          {article}
        </div>
        {guide}
        <Spread treatment="edge">
          {image}
          <div>
            {facts}
            {story}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Snow() {
  const { cover, title, entries, article, story, facts, image, guide, drawing } = parts('snow')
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
                  key={i}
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
        <Spread treatment="ski-map">
          {guide}
          <div>
            {drawing}
            {facts}
          </div>
        </Spread>
        <Spread treatment="edge">
          <div>
            {story}
            {article}
          </div>
          {image}
        </Spread>
      </main>
    </>
  )
}
