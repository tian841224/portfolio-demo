import { useState } from 'react'
import { profiles } from '../profiles.ts'
import { num, type Props } from './model.tsx'
import './sport.css'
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
