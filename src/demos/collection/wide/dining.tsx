import { useState } from 'react'
import { num, type Props } from './model.tsx'
import './dining.css'

export function Levain({ b }: Props) {
  const [loaf, choose] = useState(0)
  return (
    <>
      <nav>
        {b.journal('天然酵母的兩天')}
        <h1>Levain</h1>
        {b.visit('店休與保存方式')}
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
        {b.visit('席間小事與位置')}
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
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        {b.journal('關於紅幕')}
        <small>TAINAN　 ·　 EST. 2016</small>
        {b.visit('酒吧位置')}
      </nav>
      <header>
        <small>THE COCKTAIL BAR</small>
        <h1>Rouge</h1>
        <p>紅 幕 酒 吧　 /　週三至週日　19:00 開門</p>
        {b.index('翻開酒單　↓')}
      </header>
      <small>未滿十八歲禁止飲酒　·　飲酒後請勿駕車</small>
    </>
  )
}
