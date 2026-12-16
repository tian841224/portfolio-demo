import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './travel.css'

export function Ridge() {
  const { cover, shot, subject, title, entries, article, story, image, guide, drawing } = parts('ridge')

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
  const { cover, shot, title, entries, article, story, image, guide } = parts('sail')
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
        </div>
        {story}
      </main>
    </>
  )
}
