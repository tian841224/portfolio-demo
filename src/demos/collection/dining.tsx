import { useRef, useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts, Spread } from './Reading.tsx'
import './dining.css'

export function Rill() {
  const { cover, title, article, story, facts, image, guide, drawing } = parts('rill')
  const [cups, setCups] = useState(1)
  return (
    <>
      <header>
        <nav className="ed-row">
          <b>
            Rill<sup>®</sup>
          </b>
          <span>溪間咖啡　/　台中西區</span>
          <button onClick={() => go('guide')}>本月豆單</button>
          <button onClick={() => go('contact')}>來店資訊</button>
        </nav>
        <div className="roast">
          {cover}
          <div>
            <small>Rill Coffee Roasters</small>
            <h1>{title}</h1>
            <button onClick={() => go('brew')}>在家手沖　↘</button>
          </div>
        </div>
      </header>
      <main id="reading">
        <div id="brew" className="ed-row">
          <b>早班配方　/　手沖筆記</b>
          <div>
            {[1, 2, 3].map((n) => (
              <button key={n} aria-current={cups === n} onClick={() => setCups(n)}>
                {n} 杯
              </button>
            ))}
          </div>
          <output>
            咖啡粉 {cups * 15} g　／　熱水 {cups * 240} ml　／　90°C
          </output>
        </div>
        <Spread treatment="coffee-notes">
          <div>
            {drawing}
            {article}
          </div>
          {guide}
        </Spread>
        <Spread treatment="edge">
          {image}
          <div>
            {story}
            {facts}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Levain() {
  const { cover, shot, title, entries, article, story, facts, image, guide, drawing } = parts('levain')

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
        {guide}
        <Spread treatment="flour">
          {image}
          <div>
            {article}
            {story}
          </div>
        </Spread>
        <Spread treatment="band">
          {facts}
          {drawing}
        </Spread>
      </main>
    </>
  )
}

export function Nagi() {
  const { cover, shot, entries, article, story, facts, image, guide, drawing } = parts('nagi')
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
        <h1>{entries[piece][1]}</h1>
        <p aria-live="polite">{entries[piece][2]}</p>
        <button onClick={() => go('guide')}>季 節 握 鮨　 ↓</button>
      </header>
      <main id="reading">
        <Spread treatment="counter-seat">
          {article}
          {image}
          {story}
        </Spread>
        <div className="fish">
          {cover}
          {guide}
        </div>
        <Spread treatment="quiet">
          {drawing}
          {facts}
        </Spread>
      </main>
    </>
  )
}

export function Rouge() {
  const { cover, shot, entries, article, story, facts, image, guide, drawing } = parts('rouge')
  const [glass, setGlass] = useState(0)
  const menu = useRef<HTMLDialogElement>(null)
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
          <button
            onClick={() => {
              setGlass(0)
              menu.current?.showModal()
            }}
            aria-haspopup="dialog"
          >
            翻開酒單
          </button>
        </div>
        <dialog ref={menu} className="cocktails" aria-label="紅幕酒單">
          {shot(glass)}
          <div>
            <button onClick={() => menu.current?.close()}>收起酒單　×</button>
            <small>Menu　/　0{glass + 1}</small>
            <h2>{entries[glass][1]}</h2>
            <p aria-live="polite">{entries[glass][2]}</p>
            <div className="ed-row">
              <button onClick={() => setGlass((glass + 2) % 3)}>← 前一杯</button>
              <button onClick={() => setGlass((glass + 1) % 3)}>下一杯 →</button>
            </div>
          </div>
        </dialog>
        <small>未滿十八歲禁止飲酒　·　飲酒後請勿駕車</small>
      </header>
      <main id="reading">
        <Spread treatment="drinks">
          {image}
          {guide}
        </Spread>
        <div className="ed-letter">
          {drawing}
          {article}
        </div>
        <Spread>
          {story}
          {facts}
        </Spread>
      </main>
    </>
  )
}
