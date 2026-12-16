import { useState } from 'react'
import { num, type Props } from './model.tsx'
import './company.css'

const destinations = [
  [24, 46],
  [81, 18],
  [21, 83],
]
export function Relay({ b }: Props) {
  const [port, select] = useState(1)
  const [code, name, text] = b.entries[port]
  return (
    <>
      <div className="lanes">
        <h1>▰ RELAY</h1>
        <small>聯航物流　/　亞洲航線示意</small>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="#b5d3e3"
            d="M0 0H69L59 13 47 10 50 23 42 25 44 32 28 38 15 55 18 63 11 65 5 55 0 56ZM0 72L16 82 39 87 50 91 27 89 7 84ZM47 39L49 36 48 42 46 43ZM68 27L82 15 88 7 84 19 72 29ZM42 54L45 50 49 59 45 66Z"
          />
          {['M48 40 Q35 32 24 46', 'M48 40 Q55 11 81 18', 'M48 40 Q52 76 21 83'].map((d, i) => (
            <path
              key={d + port}
              className={i === port ? 'trace' : ''}
              d={d}
              fill="none"
              pathLength="1"
              stroke={i === port ? '#1047c3' : '#758fa9'}
              strokeWidth={i === port ? 0.5 : 0.24}
              strokeDasharray={i === port ? '1' : '.02 .025'}
            />
          ))}
        </svg>
        <strong>高雄　KHH</strong>
        {b.entries.map(([id, title], i) => (
          <button
            key={id}
            aria-current={port === i}
            onClick={() => select(i)}
            style={{ left: destinations[i][0] + '%', top: destinations[i][1] + '%' }}
          >
            {id} · {title.split('・')[0]}
          </button>
        ))}
      </div>
      <aside>
        {b.img('cover')}
        <div key={port} className="change">
          <small>聯航物流　/　海運併櫃</small>
          <h2>KHH → {code}</h2>
          <h3>{name}</h3>
          <p>{text}</p>
        </div>
        <nav>
          {b.index('所有航線')}
          {b.visit('出貨文件')}
          {b.journal('貨運故事')}
        </nav>
      </aside>
    </>
  )
}
export function Desk({ b }: Props) {
  const [space, select] = useState(-1)
  return (
    <>
      <nav>
        <h1>Desk.</h1>
        <span className="stamp">鄰座　/　共享辦公室</span>
        {b.journal('鄰居故事')}
        {b.visit('開放時間與交通')}
      </nav>
      <section>
        <small>2F　／　Floor plan</small>
        <h2>{b.title}</h2>
        <div className="floor">
          {b.entries.map(([size, name], i) => (
            <button key={name} aria-current={space === i} onClick={() => select(i)}>
              <span>
                {num(i)}　{name}
              </span>
              <b>{size}</b>
              <i aria-hidden="true">
                {Array.from({ length: [12, 8, 6][i] }, (_, j) => (
                  <em key={j} />
                ))}
              </i>
            </button>
          ))}
          <button aria-current={space < 0} onClick={() => select(-1)}>
            ↗　空間全景
          </button>
        </div>
        <p>↑ 入口　　　平面示意圖　/　點選區域看實景</p>
      </section>
      <figure key={space} className="expose">
        {b.img(space < 0 ? 'cover' : space)}
        <figcaption>
          <b>{space < 0 ? 'OPEN 09 – 19' : b.entries[space][1]}</b>
          <p>{space < 0 ? b.guide[1] : b.entries[space][2]}</p>
        </figcaption>
      </figure>
    </>
  )
}
