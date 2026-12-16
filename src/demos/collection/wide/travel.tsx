import { useState } from 'react'
import { num, Stepper, type Props } from './model.tsx'
import './travel.css'

export function Ridge({ b }: Props) {
  const [route, set] = useState(0)
  const [hours, name, copy] = b.entries[route]
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        <h1 className="stamp">△ RIDGE</h1>
        {b.journal('嚮導的背包')}
        {b.visit('出發之前')}
      </nav>
      <div className="ridge-map">
        <svg viewBox="0 0 640 440" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <path
              key={i}
              d="M-80 340 C100 400 10 230 168 272 S398 255 371 144 S500 10 694 120"
              stroke="currentColor"
              opacity=".17"
              fill="none"
              transform={'translate(0 ' + (i - 12) * 12 + ')'}
            />
          ))}
          <path
            d="M20 409 L90 370 110 295 220 252 273 207 309 220 351 155 427 165 449 95 525 88 612 32"
            fill="none"
            stroke="currentColor"
            strokeDasharray="6 5"
            strokeWidth="2"
          />
        </svg>
        {b.entries.map(([length, t], i) => (
          <button key={t} aria-current={route === i} onClick={() => set(i)}>
            <i>{num(i)}</i>
            <span>
              {t}
              <small>{length}</small>
            </span>
          </button>
        ))}
        <small>南投仁愛　 /　 路線示意</small>
      </div>
      <article className="change" key={route}>
        {b.img(route)}
        <small>
          TRAIL　{num(route)}　/　{hours}
        </small>
        <h2>{name}</h2>
        <p>{copy}</p>
      </article>
    </>
  )
}
export function Sail({ b }: Props) {
  const [leg, set] = useState(1)
  return (
    <>
      <div className="backdrop" key={leg}>
        {b.img(leg === 1 ? 'cover' : leg)}
      </div>
      <header>
        <h1>Vela</h1>
        <small>帆嶼　/　馬公港</small>
        <h2>{b.title}</h2>
        {b.journal('船長的第二張海圖')}
        {b.visit('甲板生活與聯絡')}
      </header>
      <div className="sextant">
        <svg viewBox="0 0 320 320" aria-hidden="true">
          <circle cx="160" cy="160" r="142" stroke="currentColor" fill="none" opacity=".6" />
          {Array.from({ length: 72 }, (_, i) => (
            <path
              key={i}
              d={i % 6 ? 'M160 6v6' : 'M160 6v15'}
              stroke="currentColor"
              transform={'rotate(' + i * 5 + ' 160 160)'}
            />
          ))}
        </svg>
        {b.entries.map(([t], i) => (
          <button key={t} aria-current={i === leg} onClick={() => set(i)}>
            {t}
          </button>
        ))}
        <div key={leg} className="change">
          {b.img(leg)}
          <small>LOG {num(leg)}　/　船長日誌</small>
          <h2>{b.entries[leg][1]}</h2>
          <p>{b.entries[leg][2]}</p>
        </div>
      </div>
    </>
  )
}