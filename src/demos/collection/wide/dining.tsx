import { useState } from 'react'
import { num, Stepper, type Props } from './model.tsx'
import './dining.css'

export function Rill({ b }: Props) {
  const [bean, pick] = useState(0),
    [cups, pour] = useState(1)
  return (
    <>
      <header>
        <h1>
          Rill<sup>®</sup>
        </h1>
        <small>{b.subject}</small>
        {b.journal('烘豆日記')}
        {b.visit('手沖小抄與店址')}
      </header>
      <div className="coffee-photo">
        {b.img('cover')}
        <em>{b.title}</em>
      </div>
      <article className="coffee-list">
        <small>Today’s beans　/　{b.place}</small>
        <h2>本月豆單</h2>
        {b.entries.map(([label, name, copy], i) => (
          <div key={name}>
            <button aria-expanded={bean === i} onClick={() => pick(i)}>
              <span>{label}</span>
              {name}
              <i>{i === bean ? '−' : '＋'}</i>
            </button>
            {bean === i && <p className="change">{copy}</p>}
          </div>
        ))}
      </article>
      <aside>
        <small>早班配方　/　手沖筆記</small>
        <div>
          {[1, 2, 3].map((v) => (
            <button key={v} aria-current={v === cups} onClick={() => pour(v)}>
              {v} 杯
            </button>
          ))}
        </div>
        <output key={cups} className="change">
          咖啡粉 {cups * 15} g　·　熱水 {cups * 240} ml　·　90°C
        </output>
      </aside>
    </>
  )
}
export function Levain({ b }: Props) {
  const [loaf, choose] = useState(0)
  return (
    <>
      <nav>
        {b.journal('天然酵母的兩天', 'side')}
        <h1>Levain</h1>
        {b.visit('店休與保存方式', 'slip')}
      </nav>
      <header>
        <small>日麥麵包　/　{b.place}</small>
        <h2>今天，幾點出爐？</h2>
      </header>
      <div className="bread-shelf">
        {b.entries.map(([time, name], i) => (
          <button aria-current={loaf === i} key={name} onClick={() => choose(i)}>
            {b.img(i)}
            <time>{time}</time>
            <b>{name}</b>
          </button>
        ))}
      </div>
      <div className="bag" key={loaf} aria-live="polite">
        <span>第{['一', '二', '三'][loaf]}爐</span>
        <p>{b.entries[loaf][2]}</p>
      </div>
    </>
  )
}
export function Nagi({ b }: Props) {
  const [course, serve] = useState(1)
  return (
    <>
      <aside>
        <h1>
          鮨<span>凪</span>
        </h1>
        <p>
          {b.subject}　・　{b.place}
        </p>
      </aside>
      <figure className="fish-plate" key={course}>
        {b.img(course)}
      </figure>
      <nav>
        {b.journal('板前手記')}
        {b.visit('席間小事與位置', 'slip')}
      </nav>
      <div className="fish-menu">
        {b.entries.map(([k, name], i) => (
          <button key={name} aria-label={k + ' ' + name} aria-current={course === i} onClick={() => serve(i)}>
            {k}
          </button>
        ))}
      </div>
      <article className="change" key={'dish' + course}>
        <small>おまかせ　/　{num(course)}</small>
        <h2>{b.entries[course][1]}</h2>
        <p>{b.entries[course][2]}</p>
      </article>
    </>
  )
}
export function Rouge({ b }: Props) {
  const [glass, choose] = useState(0),
    [open, show] = useState(false)
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        {b.journal('關於紅幕', 'side')}
        <small>TAINAN　 ·　 EST. 2016</small>
        {b.visit('酒吧位置')}
      </nav>
      {!open ? (
        <header>
          <small>THE COCKTAIL BAR</small>
          <h1>Rouge</h1>
          <p>紅 幕 酒 吧　 /　週三至週日　19:00 開門</p>
          <button onClick={() => show(true)}>翻開酒單　↗</button>
        </header>
      ) : (
        <section className="drinks">
          <figure key={glass}>{b.img(glass)}</figure>
          <div>
            <button className="fold" onClick={() => show(false)}>
              收起酒單　×
            </button>
            <h1>Rouge</h1>
            <div className="change" key={glass}>
              <small>COCKTAIL　/　{b.entries[glass][0]}</small>
              <h2>{b.entries[glass][1]}</h2>
              <p>{b.entries[glass][2]}</p>
            </div>
            <Stepper noun="杯" count={3} value={glass} select={choose} />
          </div>
        </section>
      )}
      <small>未滿十八歲禁止飲酒　·　飲酒後請勿駕車</small>
    </>
  )
}
