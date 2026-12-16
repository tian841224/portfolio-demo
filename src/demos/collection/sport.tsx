import { profiles } from './profiles.ts'
import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './sport.css'

export function Crux() {
  const { cover, shot, subject, entries, article, story, image, guide } = parts('crux')
  const [wall, setWall] = useState(2)
  return (
    <>
      <header>
        <div className="ed-row">
          <h1>
            CRUX<span>.</span>
          </h1>
          <button onClick={() => go('info')}>↘ 第一次來岩點</button>
        </div>
        <div className="wall">
          {cover}
          <div>
            <small>{subject}　 /　 WALL GUIDE</small>
            {entries.map(([letter, name], i) => (
              <button aria-current={wall === i} key={letter} onClick={() => setWall(i)}>
                <b>{letter}</b>
                {name}
                <span>↗</span>
              </button>
            ))}
          </div>
          <figure key={wall}>
            {shot(wall)}
            <figcaption aria-live="polite">{entries[wall][2]}</figcaption>
          </figure>
        </div>
      </header>
      <main id="reading">
        <div className="boulder">
          {guide}
        </div>
        <div className="chalk">
          {image}
          {article}
        </div>
        {story}
      </main>
    </>
  )
}

export function Tide() {
  const { cover, shot, title, entries, article, story, image, guide } = parts('tide')
  const [step, setStep] = useState(0)
  return (
    <>
      <header>
        <nav className="ed-row">
          <strong>〰 Tide</strong>
          <button onClick={() => go('info')}>行前準備</button>
          <button onClick={() => go('contact')}>找到浪屋</button>
        </nav>
        <div className="surf">
          {cover}
          <h1>
            {title}
            <i>Surf School</i>
          </h1>
          <button onClick={() => go('lesson')}>
            第一堂
            <br />
            120 分鐘
            <br />↓
          </button>
          <svg viewBox="0 0 1440 90" aria-hidden="true">
            <path d="M0 43Q180 -20 360 43 T720 43 T1080 43 T1440 43 V90 H0Z" fill="var(--paper)" />
          </svg>
        </div>
      </header>
      <main id="reading">
        <div id="lesson">
          {shot(step)}
          <section>
            <small>烏石港　/　下水的第一天</small>
            <h2>從沙灘開始</h2>
            <div className="ed-row">
              {entries.map(([time], i) => (
                <button aria-current={step === i} onClick={() => setStep(i)} key={time}>
                  {time}
                </button>
              ))}
            </div>
            <h3>{entries[step][1]}</h3>
            <p>{entries[step][2]}</p>
          </section>
        </div>

        <div className="breaks">
          {guide}
        </div>
        <div className="beach">
          {image}
          {article}
        </div>
        {story}
      </main>
    </>
  )
}
