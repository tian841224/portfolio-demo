import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './dining.css'

export function Levain() {
  const { cover, shot, title, entries, article, story, image, guide } = parts('levain')

  return (
    <>
      <header>
        <nav className="ed-row">
          <button onClick={() => go('story')}>麵包房的故事</button>
          <b>Levain</b>
          <button onClick={() => go('info')}>營業日・保存</button>
        </nav>
        <div className="loaves">
          <small>日 麥　✳　TAIPEI BAKERY</small>
          <h1>{title}</h1>
          <div>
            {entries.map(([time, name], i) => (
              <button key={time} onClick={() => go('entry-' + i)}>
                <span>{shot(i)}</span>
                <b>{time}</b> {name}　↘
              </button>
            ))}
          </div>
        </div>
      </header>
      <main id="reading">
        <div className="batch">
          {cover}
          <p>民生社區的天然酵母麵包房　 · 　週三至週日</p>
        </div>

        <div className="bakery">
          {guide}
        </div>
        <div className="starter">
          {article}
          {image}
          {story}
        </div>
      </main>
    </>
  )
}

export function Nagi() {
  const { cover, shot, entries, article, story, image, guide } = parts('nagi')
  const [piece, setPiece] = useState(1)
  return (
    <>
      <header>
        <nav className="ed-row">
          <button onClick={() => go('story')}>板前之席</button>
          <b>
            鮨 凪<sup>鮨</sup>
          </b>
          <button onClick={() => go('info')}>席間小事</button>
        </nav>
        <div className="omakase">
          {entries.map(([label, name], i) => (
            <button key={name} aria-current={piece === i} onClick={() => setPiece(i)}>
              {shot(i)}
              <span>{label}</span>
            </button>
          ))}
        </div>
        <h1 key={piece}>{entries[piece][1]}</h1>
        <p aria-live="polite">{entries[piece][2]}</p>
        <button onClick={() => go('guide')}>季 節 握 鮨　 ↓</button>
      </header>
      <main id="reading">
        <div className="counter">
          {image}
          {article}
        </div>
        <div className="fish">
          {cover}
          {guide}
        </div>
        <div className="seating">
          {story}
        </div>
      </main>
    </>
  )
}

export function Rouge() {
  const {cover, article, story, image, guide} = parts('rouge')
  return (
    <>
      <header>
        <div className="panorama">{cover}</div>
        <nav className="ed-row">
          <button onClick={() => go('story')}>關於紅幕</button>
          <small>TAINAN　 ·　 EST. 2016</small>
          <button onClick={() => go('contact')}>酒吧位置</button>
        </nav>
        <div className="velvet">
          <small>✧　THE COCKTAIL BAR　✧</small>
          <h1>Rouge</h1>
          <p>紅 幕 酒 吧　 /　週三至週日　19:00 開門</p>
          <button onClick={()=>go('guide')}>翻開酒單 ↓</button>
        </div>
        <small>未滿十八歲禁止飲酒　·　飲酒後請勿駕車</small>
      </header>
      <main id="reading">
        <div className="bar-menu">
          {guide}
        </div>
        <div className="afterhours">
          {image}
          <div>
            {article}
            {story}
          </div>
        </div>
      </main>
    </>
  )
}
