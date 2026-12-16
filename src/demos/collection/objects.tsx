import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './objects.css'

export function Hours() {
  const { cover, closeup, shot, entries, article, story, image, guide } = parts('hours')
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
        </div>
        {story}
      </main>
    </>
  )
}
