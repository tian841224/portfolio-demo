import { useEffect, useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts, Spread } from './Reading.tsx'
import './culture.css'
import { useInstrument } from './useInstrument.ts'

export function Muse() {
  const { cover, shot, entries, article, story, facts, image, guide, drawing } = parts('muse')

  return (
    <>
      <header>
        <nav className="ed-row">
          <b>MUSE</b>
          <span>界面美術館</span>
          <button onClick={() => go('info')}>參觀資訊</button>
          <button onClick={() => go('contact')}>交通位置</button>
        </nav>
        <div className="exhibit">
          <div>
            <small>ON VIEW　／　當期展覽</small>
            <h1>藍的重量</h1>
            <strong>
              The Weight
              <br />
              of Blue
            </strong>
            <p>每日導覽　14:00</p>
          </div>
          {cover}
        </div>
        <div className="floors">
          {entries.map(([floor, name], i) => (
            <button key={floor} onClick={() => go('entry-' + i)}>
              {shot(i)}
              <div>
                <small>{floor}</small>
                <br />
                {name}　↘
              </div>
            </button>
          ))}
        </div>
      </header>
      <main id="reading">
        {guide}
        <Spread treatment="edge">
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

export function Blue() {
  const { cover, shot, entries, article, story, facts, image, guide, drawing } = parts('blue')
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setPlaying(false), 2800)
    return () => window.clearTimeout(timer)
  }, [playing])
  const { play, failure } = useInstrument()
  return (
    <>
      <header>
        <div className="poster">
          {cover}
          <h1>
            Blue
            <br />
            Hour
          </h1>
          <b>午夜三重奏</b>
        </div>
        <div className="sets">
          <small>Live tonight　✶　公館 B1</small>
          <h2>今晚曲目</h2>
          {entries.map(([time, name], i) => (
            <button className="ed-row" key={time} onClick={() => go('entry-' + i)}>
              <b>{time}</b>
              {name}　↘
            </button>
          ))}
          <button
            className="needle"
            disabled={playing || failure}
            onClick={() => {
              play([
                [-10, 0, 5, 9],
                [-5, -1, 5, 8],
                [0, 4, 7, 11],
                [-12, 4, 9, 14],
              ])
              setPlaying(true)
            }}
          >
            <span>{shot(0, '爵士三重奏舞台')}</span>
            {failure ? '此裝置無法播放聲音' : playing ? '♪　演奏中' : '▶　試聽四個和弦'}
          </button>
        </div>
      </header>
      <main id="reading">
        <Spread treatment="liner">
          {guide}
          {image}
        </Spread>
        <Spread treatment="record">
          <div>
            {drawing}
            {article}
          </div>
          <div>
            {story}
            {facts}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Folio() {
  const { cover, subject, entries, article, story, facts, image, guide } = parts('folio')
  const [book, setBook] = useState(0)
  const excerpts = [
    '我沒有帶郵袋。走到巷子另一頭，才發現這條路原來這麼短。',
    '往右摺一格，戲院就開門了。銀幕上的雲，飄到賣冰阿伯的玻璃櫃裡。',
    '他看了看時刻表，又看看我。兩個人都沒說話，先去買了兩瓶彈珠汽水。',
  ]
  return (
    <>
      <header>
        <nav className="ed-row">
          <button onClick={() => go('info')}>開門日與展覽</button>
          <b>Folio</b>
          <button onClick={() => go('story')}>書店的日常</button>
        </nav>
        <div className="bookroom">
          {cover}
          <h1>{subject}</h1>
        </div>
        <div className="shelf">
          <div>
            {entries.map(([genre, name], i) => (
              <button key={genre} aria-current={i === book} onClick={() => setBook(i)}>
                <b>{name.slice(1, -1)}</b>
                <small>{genre}</small>
              </button>
            ))}
          </div>
          <blockquote>
            <small>本月選書　/　試讀第 0{book + 1} 冊</small>
            <p aria-live="polite">{excerpts[book]}</p>
            <button onClick={() => go('entry-' + book)}>讀店員短評 →</button>
          </blockquote>
        </div>
      </header>
      <main id="reading">
        <Spread treatment="folio-pages">
          {article}
          <div>
            {image}
            {story}
          </div>
        </Spread>
        {guide}
        {facts}
      </main>
    </>
  )
}

export function Clay() {
  const { cover, shot, entries, article, story, facts, image, guide, drawing } = parts('clay')
  const [item, setItem] = useState(1)
  return (
    <>
      <header>
        <div className="pottery">
          <div>
            <h1>土日陶所</h1>
            <small>Clay　·　Yingge</small>
          </div>
          <div>{cover}</div>
          <button onClick={() => go('info')}>燒製日程　↓</button>
        </div>
        <div className="stoneware">
          {entries.map(([glaze, name], i) => (
            <button key={name} aria-current={item === i} onClick={() => setItem(i)}>
              {shot(i)}
              <span>
                {glaze}　/　{name}
              </span>
            </button>
          ))}
        </div>
        <div className="weight">
          <b>{['口徑 7 cm　高 6 cm', '口徑 13 cm　高 8 cm', '口徑 2 cm　高 17 cm'][item]}</b>
          <p>{entries[item][2]}</p>
        </div>
      </header>
      <main id="reading">
        <Spread treatment="kiln">
          {article}
          <div>
            {image}
            {story}
          </div>
        </Spread>
        <Spread treatment="ceramics">
          {guide}
          <div>
            {drawing}
            {facts}
          </div>
        </Spread>
      </main>
    </>
  )
}

export function Reel() {
  const { cover, closeup, shot, chapters, article, story, facts, image, guide, drawing } = parts('reel')
  const [projector, setProjector] = useState(false)
  return (
    <>
      <header>
        <div className="theatre">
          <h1>REEL</h1>
          <b>光座戲院　/　台南西門</b>
          <button onClick={() => go('info')}>影廳指南</button>
        </div>
        <div className="marquee">
          <div>
            {projector ? closeup : cover}
            <button aria-label="切換情境照" onClick={() => setProjector(!projector)}>
              {projector ? '回到觀眾席' : '走進放映室'}　⇄
            </button>
          </div>
          <section>
            <small>本週雙片聯映</small>
            {chapters.map(([name], i) => (
              <button key={name} onClick={() => go('chapter-' + i)}>
                {shot(i, name + ' 劇照')}
                <div>
                  <b>{i ? '19:00' : '14:00'}</b>
                  <br />
                  {name}
                </div>
              </button>
            ))}
          </section>
        </div>
      </header>
      <main id="reading">
        {story}
        <Spread treatment="projection">
          {image}
          <div>
            {article}
            {guide}
          </div>
        </Spread>
        <Spread treatment="band">
          {drawing}
          {facts}
        </Spread>
      </main>
    </>
  )
}
