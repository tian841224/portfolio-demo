import { useState } from 'react'
import { profiles } from '../profiles.ts'
import { num, type Props } from './model.tsx'
import './sport.css'
export function Soma({ b }: Props) {
  const [day, set] = useState(0)
  return (
    <>
      <header>
        <h1>soma</h1>
        <small>{b.subject}</small>
        {b.journal('教室裡的日常')}
        {b.visit('課前須知與地址', 'slip')}
      </header>
      <div className="practice">
        <small>{b.guide[0]}</small>
        <h2>這週，練習什麼？</h2>
        <p>{b.guide[1]}</p>
      </div>
      <div className="petals">
        {b.entries.map(([time, name, copy], i) => (
          <button aria-current={i === day} key={time} onClick={() => set(i)}>
            <span>{b.img(i)}</span>
            <b>{time}</b>
            <h3>{name}</h3>
            {day === i && <p className="change">{copy}</p>}
          </button>
        ))}
      </div>
      <button
        className="breathe-in"
        onClick={() =>
          b.open(
            '在呼吸之間',
            <div className="inhale">
              {b.img('cover')}
              <p>
                慢慢吸氣，再吐氣。
                <br />
                讓肩膀跟著圓圈放鬆。
              </p>
            </div>,
            'book',
          )
        }
      >
        ◯　跟著圓圈呼吸
      </button>
    </>
  )
}
export function Crux({ b }: Props) {
  const [wall, set] = useState(2)
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        <h1 className="stamp">
          CRUX<span>.</span>
        </h1>
        {b.journal('定線員手記')}
        {b.visit('第一次來岩點 ↗')}
      </nav>
      <div className="holds">
        {b.entries.map(([code, name], i) => (
          <button key={name} aria-current={i === wall} onClick={() => set(i)}>
            <b>{code}</b>
            {name}
          </button>
        ))}
      </div>
      <aside key={wall} className="change">
        {b.img(wall)}
        <div>
          <small>WALL　/　{b.entries[wall][0]}</small>
          <h2>{b.entries[wall][1]}</h2>
          <p>{b.entries[wall][2]}</p>
        </div>
      </aside>
      <h2>{b.title}</h2>
    </>
  )
}
export function Velo({ b }: Props) {
  const [ride, set] = useState(1)
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        <h1>vélo</h1>
        <small className="stamp">輪界 / 新店公路車隊</small>
        {b.visit('集合前一晚')}
        {b.journal('車隊故事')}
      </nav>
      <div className="km">
        {b.entries.map(([km], i) => (
          <button key={km} aria-current={i === ride} onClick={() => set(i)}>
            {km}
          </button>
        ))}
      </div>
      <section key={ride} className="change">
        <small>THE SUNDAY RIDE　/　06:00</small>
        <h2>{b.entries[ride][1]}</h2>
        <p>{b.entries[ride][2]}</p>
      </section>
      <figure>
        <svg viewBox="0 0 300 95" aria-label="路線海拔示意" role="img" preserveAspectRatio="none">
          <polygon points={'0,95 ' + profiles[ride] + ' 300,95'} fill="currentColor" opacity=".1" />
          <polyline
            className="trace"
            key={ride}
            pathLength="1"
            points={profiles[ride]}
            stroke="currentColor"
            strokeWidth="1.25"
            fill="none"
          />
        </svg>
        <figcaption>爬升 +{[48, 485, 920][ride]} m　/　路線海拔示意</figcaption>
      </figure>
    </>
  )
}
export function Tide({ b }: Props) {
  const [step, show] = useState(-1)
  return (
    <>
      <div className="backdrop" key={step}>
        {b.img(step < 0 ? 'cover' : step)}
      </div>
      <nav>
        <h1 className="stamp">〰 Tide</h1>
        {b.journal('浪屋日誌')}
        {b.visit('行前準備與位置')}
      </nav>
      {step < 0 ? (
        <header>
          <h2>
            跟著浪走<i>Surf School</i>
          </h2>
          <button onClick={() => show(0)}>
            第一堂課
            <br />
            120 分鐘 ↗
          </button>
        </header>
      ) : (
        <article key={step} className="change">
          <button onClick={() => show(-1)}>← 回到烏石港</button>
          <small>LESSON　{num(step)}</small>
          <h2>{b.entries[step][1]}</h2>
          <p>{b.entries[step][2]}</p>
        </article>
      )}
      <div className="shore">
        <svg viewBox="0 0 1400 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 48 Q172 -23 350 48 T700 48 T1050 48 T1400 48 V90 H0Z" fill="var(--paper)" />
        </svg>
        {b.entries.map(([t, name], i) => (
          <button key={name} aria-current={step === i} onClick={() => show(i)}>
            <b>{t}</b>
            {name}　↗
          </button>
        ))}
      </div>
    </>
  )
}
