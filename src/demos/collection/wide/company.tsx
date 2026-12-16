import { useState } from 'react'
import { num, type Props } from './model.tsx'
import './company.css'

export function Axis({ b }: Props) {
  const [issue, set] = useState(1)
  const questions = ['驗收標準應該怎麼寫？', '插畫可以給海外門市使用嗎？', '誰來整理每月收到的合約？']
  const answers = [
    '先列出交付格式和數量，接著約定驗收期限、修改輪次與通知方式。',
    '要看授權的地區、媒介和使用對象。海外分店或加盟商可能需要另外取得授權。',
    '可依部門指定窗口，將收件日、回覆期限與審閱結果放在同一份追蹤清單中。',
  ]
  return (
    <>
      <header>
        <h1>AXIS</h1>
        <span>
          衡理法律事務所
          <br />
          <small>Commercial Law Review</small>
        </span>
        {b.index('企業服務')}
        {b.visit('審閱成果與聯絡')}
      </header>
      <article>
        <small>衡理專欄　/　契約實務</small>
        <h2>{b.title}</h2>
        {b.img('cover')}
        <div>
          {b.chapters.map(([title, text]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </article>
      <aside>
        <h2>企業常見問題</h2>
        {b.entries.map(([no, name, copy], i) => (
          <section key={no}>
            <button aria-expanded={issue === i} onClick={() => set(issue === i ? -1 : i)}>
              <small>
                § {no}　{name}
              </small>
              {questions[i]} <i>{i === issue ? '−' : '＋'}</i>
            </button>
            {issue === i && (
              <div className="change">
                <p>{answers[i]}</p>
                <p>{copy}</p>
              </div>
            )}
          </section>
        ))}
        {b.journal('讀案例　／　' + b.essay[0] + ' ↗')}
      </aside>
    </>
  )
}
export function Helios({ b }: Props) {
  const [hour, set] = useState(2),
    [phase, pick] = useState(0),
    [site, toggle] = useState(true)
  const output = [8, 53, 88, 65, 17]
  return (
    <>
      <nav>
        <h1 className="stamp">☼ Helios</h1>
        {b.journal('鹿港案場紀實')}
        {b.visit('維運報告與聯絡')}
      </nav>
      <figure>
        {b.img(site ? 'cover' : 'detail')}
        <h2>
          日禾能源
          <br />
          {b.title}
        </h2>
        <button aria-label="切換情境照" onClick={() => toggle(!site)}>
          {site ? '看工程師巡檢' : '看案場全景'}　⇄
        </button>
      </figure>
      <section>
        <small>鹿港　 /　 晴天發電示意</small>
        <output aria-live="polite">
          {6 + hour * 3}:00 <b>{output[hour]}</b> kW
        </output>
        <div className="power-bars">
          {output.map((v, i) => (
            <button aria-current={hour === i} onClick={() => set(i)} key={v}>
              <i style={{ height: v + '%' }} />
              {6 + i * 3} 時
            </button>
          ))}
        </div>
      </section>
      <article>
        <small>太陽能案場服務</small>
        <div>
          {b.entries.map(([, name], i) => (
            <button aria-current={phase === i} key={i} onClick={() => pick(i)}>
              {name}
            </button>
          ))}
        </div>
        <p key={phase} className="change">
          {b.entries[phase][2]}
        </p>
      </article>
    </>
  )
}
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
