import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts, Spread } from './Reading.tsx'
import './sport.css'

export function Soma() {
  const { cover, shot, title, entries, article, story, facts, image, guide, drawing } = parts('soma')
  const [practice, setPractice] = useState(0)
  return (
    <>
      <header>
        <div className="studio-light">
          {cover}
          <h1>{title}</h1>
        </div>
        <div className="soma-day">
          <nav className="ed-row">
            <b>soma</b>
            <button onClick={() => go('story')}>緩身瑜珈</button>
            <button onClick={() => go('info')}>課前須知</button>
          </nav>
          <h2>這週，練習什麼？</h2>
          <div className="days">
            {entries.map(([day], i) => (
              <button key={day} aria-current={i === practice} onClick={() => setPractice(i)}>
                {day.slice(0, 2)}
              </button>
            ))}
          </div>
          <div className="pose">
            {shot(practice)}
            <div>
              <small>{entries[practice][0]}</small>
              <h3>{entries[practice][1]}</h3>
            </div>
          </div>
          <p aria-live="polite">{entries[practice][2]}</p>
          <button onClick={() => go('guide')}>看完整的一週　↓</button>
        </div>
      </header>
      <main id="reading">
        <div className="ed-letter">
          {drawing}
          {article}
        </div>
        {guide}
        <Spread treatment="soft">
          <div>
            {story}
            {facts}
          </div>
          {image}
        </Spread>
      </main>
    </>
  )
}

export function Crux() {
  const { cover, shot, subject, entries, article, story, facts, image, guide, drawing } = parts('crux')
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
          <figure>
            {shot(wall)}
            <figcaption aria-live="polite">{entries[wall][2]}</figcaption>
          </figure>
        </div>
      </header>
      <main id="reading">
        {guide}
        <Spread treatment="edge">
          <div>
            {facts}
            {story}
          </div>
          {image}
        </Spread>
        <Spread treatment="band">
          {article}
          {drawing}
        </Spread>
      </main>
    </>
  )
}

export function Velo() {
  const { cover, title, entries, article, story, facts, image, guide, drawing } = parts('velo')
  const [ride, setRide] = useState(1)
  const profiles = [
    '0,81 36,80 46,83 59,80 90,82 120,79 140,83 180,81 220,83 233,77 260,82 300,81',
    '0,84 24,79 50,75 66,60 82,61 106,53 134,22 146,27 159,16 175,34 186,32 212,59 242,65 273,81 300,84',
    '0,85 35,68 44,72 80,25 93,40 124,33 139,15 155,28 167,20 178,42 193,37 219,53 246,41 270,71 300,85',
  ]
  return (
    <>
      <header>
        <nav className="ed-row">
          <i>vélo</i>
          <small>輪界　/　新店公路車隊</small>
          <button onClick={() => go('story')}>關於車隊</button>
          <button onClick={() => go('guide')}>騎乘路線</button>
        </nav>
        <div className="cycling">
          {cover}
          <h1>
            {title}
            <small>THE SUNDAY RIDE　/　06:00</small>
          </h1>
        </div>
        <div className="profile">
          <div>
            <small>週末團騎・路線海拔示意</small>
            <h2>{entries[ride][1]}</h2>
          </div>
          <svg viewBox="0 0 300 95" aria-hidden="true">
            <polyline fill="none" stroke="currentColor" strokeWidth="2" points={profiles[ride]} />
          </svg>
          <div>
            {entries.map(([km], i) => (
              <button key={km} aria-current={ride === i} onClick={() => setRide(i)}>
                {km}
              </button>
            ))}
            <p>累積爬升　+{[48, 485, 920][ride]} m</p>
          </div>
        </div>
      </header>
      <main id="reading">
        <Spread treatment="route-book">
          {guide}
          <div>
            {drawing}
            {facts}
          </div>
        </Spread>
        <Spread treatment="edge">
          {image}
          <div>
            {article}
            {story}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Tide() {
  const { cover, shot, title, entries, article, story, facts, image, guide, drawing } = parts('tide')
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
        <Spread treatment="lesson">
          {article}
          {drawing}
        </Spread>
        <Spread treatment="edge">
          {guide}
          {image}
        </Spread>
        {story}
        {facts}
      </main>
    </>
  )
}
