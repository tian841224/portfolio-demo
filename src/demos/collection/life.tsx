import { useState } from 'react'
import { scrollTo as go } from '../shared.tsx'
import { parts } from './Reading.tsx'
import './life.css'
import { useInstrument } from './useInstrument.ts'

export function Paws() {
  const { cover, shot, title, entries, article, story, facts, image, guide } = parts('paws')
  const [coat, setCoat] = useState(2)
  return (
    <>
      <header>
        <nav className="ed-row">
          <strong>paws✿</strong>
          <button onClick={() => go('story')}>毛球日洗護</button>
          <button onClick={() => go('info')}>第一次來玩</button>
        </nav>
        <div className="wash">
          <section>
            <h1>{title}</h1>
            <p>你家毛孩是哪一種？</p>
            <div>
              {entries.map(([type], i) => (
                <button key={type} onClick={() => setCoat(i)} aria-current={coat === i}>
                  {shot(i, ['短毛米格魯', '長毛薩摩耶', '捲毛貴賓犬'][i])}
                  {type}
                </button>
              ))}
            </div>
          </section>
          <figure key={coat}>
            {coat === 2 ? cover : shot(coat)}
            <figcaption>
              <b>{entries[coat][1]}</b>
              <p>{entries[coat][2]}</p>
            </figcaption>
          </figure>
        </div>
      </header>
      <main id="reading">
        {guide}
        <div className="fur">
          {facts}
          {image}
          {article}
        </div>
        {story}
      </main>
    </>
  )
}

export function Vow() {
  const { cover, shot, title, entries, article, story, facts, image, guide } = parts('vow')
  const [scene, setScene] = useState(0)
  return (
    <>
      <header>
        <nav className="ed-row">
          <b>Vow</b>
          <small>誓 日 婚 禮　/　Garden stories</small>
          <button onClick={() => go('info')}>幕後團隊</button>
        </nav>
        <div className="wedding">
          <figure>{cover}</figure>
          <aside className="vow-print">{shot(0)}</aside>
          <div>
            <small>三義　·　花園證婚</small>
            <h1>{title}</h1>
            <button onClick={() => go('album')}>翻開婚禮相冊　↓</button>
          </div>
          <aside>{shot(1, '信封與壓花')}</aside>
        </div>
      </header>
      <main id="reading">
        <div id="album">
          <div>
            {entries.map(([time, name], i) => (
              <button key={time} aria-current={scene === i} onClick={() => setScene(i)}>
                {time}　　 {name}
                <span>{i === scene ? '●' : '○'}</span>
                {i === scene && <p>{entries[scene][2]}</p>}
              </button>
            ))}
          </div>
          <figure key={scene}>
            {shot(scene)}
            <figcaption>Under the trees　·　0{scene + 1}</figcaption>
          </figure>
        </div>

        <div className="letters">
          {article}
          {image}
          {story}
        </div>
        <div className="reception">
          {guide}
          {facts}
        </div>
      </main>
    </>
  )
}

export function Still() {
  const { cover, shot, subject, entries, article, story, facts, image, guide } = parts('still')
  const [frame, setFrame] = useState(-1)
  return (
    <>
      <header>
        <div key={frame} className="series">
          {cover}
          {frame >= 0 && shot(frame)}
        </div>
        <section className="proofs">
          <h1>STILL</h1>
          <p>{subject}</p>
          <div>
            {entries.map(([number], i) => (
              <button key={number} aria-current={i === frame} onClick={() => setFrame(i)}>
                {shot(i)}
                {number}
              </button>
            ))}
          </div>
          <p aria-live="polite">{frame >= 0 ? entries[frame][2] : '選一張底片，讀它背後的故事。'}</p>
          <button onClick={() => (frame >= 0 ? setFrame(-1) : go('story'))}>
            {frame >= 0 ? '↖ 回到封面' : '關於定格　↓'}
          </button>
        </section>
      </header>
      <main id="reading">
        {guide}
        <div className="monograph">
          {story}
          {image}
          {article}
          {facts}
        </div>
      </main>
    </>
  )
}

export function Note() {
  const { cover, subject, title, article, story, facts, image, guide } = parts('note')
  const { play, failure } = useInstrument()
  const [last, setLast] = useState('')
  const keys = ['Do', 'Do ♯', 'Re', 'Re ♯', 'Mi', 'Fa', 'Fa ♯', 'Sol', 'Sol ♯', 'La', 'La ♯', 'Si', '高音 Do']
  return (
    <>
      <header>
        <nav className="ed-row">
          <strong>𝄞 Nota</strong>
          <button onClick={() => go('guide')}>琴房課程</button>
          <button onClick={() => go('info')}>回家練習</button>
        </nav>
        <div className="tutor">
          <div>
            <small>{subject}</small>
            <h1>{title}</h1>
          </div>
          {cover}
        </div>
        <div className="keyboard">
          <div className="ed-row">
            <span>試彈琴鍵　♪　Do　Do　Sol　Sol　La　La　Sol</span>
            <output>{failure ? '此裝置無法播放聲音' : last}</output>
          </div>
          <div>
            {keys.map((name, i) => (
              <button
                key={name}
                aria-label={name}
                className={name.includes('♯') ? 'sharp' : ''}
                onClick={() => {
                  play([[i]])
                  setLast(name)
                }}
              >
                {name.includes('♯') ? '' : name}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main id="reading">
        <div className="scale">
          {guide}
          {facts}
        </div>
        <div className="metronome">
          {article}
          {image}
          {story}
        </div>
      </main>
    </>
  )
}
