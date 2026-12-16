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
export function Dawn({ b }: Props) {
  const [rise, set] = useState(false),
    [crew, select] = useState(-1)
  return (
    <>
      <div className="sky" key={String(rise)}>
        {b.img(rise ? 'detail' : 'cover')}
      </div>
      <nav>
        {b.journal('飛行手記')}
        <h1>Dawn</h1>
        {b.visit('清晨到訪', 'slip')}
      </nav>
      <header>
        <small>LUYE　✳　TAITUNG</small>
        <h2>{b.title}</h2>
      </header>
      <button className="ascend" onClick={() => set(!rise)}>
        {rise ? '回到地面　↓' : '抬頭看球頂　↑'}
      </button>
      <aside>
        <div>
          <b>認識機組</b>
          {b.entries.map(([, name], i) => (
            <button key={name} aria-expanded={i === crew} onClick={() => select(crew === i ? -1 : i)}>
              {name}
            </button>
          ))}
        </div>
        {crew >= 0 && (
          <p className="change" key={crew}>
            {b.entries[crew][2]}
          </p>
        )}
      </aside>
    </>
  )
}
export function Snow({ b }: Props) {
  const [zone, set] = useState(1)
  const lines = [
    'M160 330L224 338L211 360L280 386L249 409',
    'M335 196L265 227L289 250L200 269L160 330',
    'M515 54L443 101L466 122L412 138L335 196',
  ]
  return (
    <>
      <header>
        <h1>❄ SNØ</h1>
        <small>雪線　二世谷　/　NISEKO</small>
        {b.journal('雪場日記')}
        {b.visit('山腳服務')}
      </header>
      <div className="piste">
        <svg viewBox="0 0 720 480" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 320L162 149 267 197 518 40 720 293V480H0Z" fill="#9dc7e5" />
          <path d="M0 320L162 149 93 283 267 197 518 40 442 174 490 237 455 248 620 480H0Z" fill="#fff" />
          <path d="M332 458L557 132" stroke="#718da7" fill="none" strokeWidth="3" strokeDasharray="8 8" />
          {lines.map((d, i) => (
            <path
              key={i + '-' + zone}
              d={d}
              className={zone === i ? 'trace' : ''}
              pathLength="1"
              strokeLinecap="round"
              fill="none"
              stroke={zone === i ? '#f54a18' : '#193452'}
              strokeWidth={zone === i ? 9 : 4}
            />
          ))}{' '}
        </svg>
        {b.entries.map(([code, t], i) => (
          <button key={code} onClick={() => set(i)} aria-current={zone === i}>
            {code}　{t}
          </button>
        ))}
        <small>滑雪場分區示意圖　／　非實際雪道</small>
      </div>
      <article>
        <div>
          {b.img('cover')}
          <h2>{b.title}</h2>
        </div>
        <section key={zone} className="change">
          <small>Station　/　{b.entries[zone][0]}</small>
          <h3>{b.entries[zone][1]}</h3>
          <p>{b.entries[zone][2]}</p>
        </section>
        <Stepper value={zone} select={set} count={3} noun="站" />
      </article>
    </>
  )
}
