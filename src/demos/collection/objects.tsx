import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './objects.css'

export function Hours() {
  const { cover, closeup, shot, entries, article, story, facts, image, guide, drawing } = parts('hours')
  const [view, setView] = useState(0)
  return (
    <>
      <header>
        <nav className="ed-row">
          <button onClick={() => go('story')}>製錶工藝</button>
          <b>HEURES</b>
          <button onClick={() => go('info')}>作品規格</button>
        </nav>
        <div className="watch">
          <div key={view}>
            <svg className="dial" viewBox="0 0 300 300" aria-hidden="true">
              {Array.from({ length: 60 }, (_, i) => (
                <line
                  key={i}
                  x1="150"
                  y1="2"
                  x2="150"
                  y2={i % 5 ? 5 : 12}
                  stroke="currentColor"
                  strokeWidth={i % 5 ? 0.6 : 1}
                  transform={'rotate(' + i * 6 + ' 150 150)'}
                />
              ))}
            </svg>
            {cover}
            {view === 1 && closeup}
            {view === 2 && shot(0, '錶殼與錶冠特寫')}
          </div>
          <section>
            <small>時敘　/　No. 08</small>
            <h1>Minuit</h1>
            <p>自動上鍊　·　36 mm</p>
            <div>
              {['面盤', '機芯', '錶冠'].map((name, i) => (
                <button key={i} onClick={() => setView(i)} aria-current={view === i}>
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite">{entries[view][2]}</p>
          </section>
        </div>
      </header>
      <main id="reading">
        <div className="movement">
          {image}
          {guide}
        </div>
        <div className="calibre">
          {article}
          {drawing}
          {facts}
        </div>
        {story}
      </main>
    </>
  )
}

export function Form() {
  const { cover, closeup, shot, title, article, story, facts, image, guide, drawing } = parts('form')
  const [workshop, setWorkshop] = useState(false)
  const [measure, setMeasure] = useState(false)
  return (
    <>
      <header>
        <div className="ed-row">
          <b>FORM</b>
          <span>木序　—　白橡木系列</span>
          <button onClick={() => go('guide')}>工房手記　↓</button>
        </div>
        <div className="chair">
          <figure>
            {workshop ? closeup : cover}
            {measure && (
              <div>
                <span>⟷ 56 cm</span>
                <span>↕ 76 cm</span>
              </div>
            )}
          </figure>
          <section>
            <small>Object　03</small>
            <h1>弧背椅</h1>
            <p>{title}</p>
            <button
              aria-label="切換情境照"
              onClick={() => {
                setWorkshop(!workshop)
                setMeasure(false)
              }}
            >
              ⇄　{workshop ? '看成椅' : '走進工房'}
            </button>
            <button
              onClick={() => {
                setMeasure(!measure)
                setWorkshop(false)
              }}
            >
              {measure ? '−　收起尺寸' : '+　顯示尺寸'}
            </button>
            <button onClick={() => go('info')}>↘　保養指南</button>
          </section>
        </div>
      </header>
      <main id="reading">
        <div className="grain">
          {shot(0, '白橡木榫接細節')}
          {shot(1, '亞麻椅墊接縫')}
        </div>

        <div className="oak">
          {guide}
          {article}
        </div>
        <div className="blueprint">
          {drawing}
          {facts}
        </div>
        <div className="joinery">
          {story}
          {image}
        </div>
      </main>
    </>
  )
}

export function Scent() {
  const { cover, shot, title, entries, article, story, facts, image, guide } = parts('scent')
  const [note, setNote] = useState(0)
  return (
    <>
      <header>
        <div className="perfume">
          {cover}
          <nav>
            <button onClick={() => go('story')}>調香手記</button>
            <b>Ambre</b>
            <button onClick={() => go('info')}>香水小箋</button>
          </nav>
        </div>
        <section className="herb">
          <div>
            <small>浮香　/　Eau de Parfum</small>
            <h1>{title}</h1>
          </div>
          <figure key={note}>
            {shot(note)}
            <figcaption>{entries[note][1]}</figcaption>
          </figure>
          <div>
            <div className="ed-row">
              {entries.map(([name], i) => (
                <button key={i} aria-current={note === i} onClick={() => setNote(i)}>
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite">{entries[note][2]}</p>
          </div>
        </section>
      </header>
      <main id="reading">
        <div className="pyramid">
          {guide}
          {article}
        </div>
        <div className="apothecary">
          {image}
          {story}
          {facts}
        </div>
      </main>
    </>
  )
}

export function Layer() {
  const { cover, shot, subject, entries, article, story, facts, image, guide } = parts('layer')
  const [look, setLook] = useState(0)
  return (
    <>
      <header>
        <div className="ed-row">
          <h1>LAYER</h1>
          <div>
            {subject}
            <br />
            <small>Issue 04 ／ Soft Tailoring</small>
          </div>
          <button onClick={() => go('info')}>版型筆記 ↘</button>
        </div>
        <div className="runway">
          {entries.map(([label, text], i) => (
            <button key={label} aria-current={look === i} onClick={() => setLook(i)}>
              {shot(i)}
              <span>
                {label}　{text}
              </span>
            </button>
          ))}
        </div>
        <div className="caption ed-row">
          <strong>{entries[look][0]}</strong>
          <p aria-live="polite">{entries[look][2]}</p>
          <button onClick={() => go('guide')}>看穿搭細節 ↓</button>
        </div>
      </header>
      <main id="reading">
        {guide}
        <div className="selvedge">
          {image}
          {article}
        </div>
        <div className="seams">
          <div>
            {cover}
            {story}
          </div>
          {facts}
        </div>
      </main>
    </>
  )
}
