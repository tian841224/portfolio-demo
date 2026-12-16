import { useEffect, useState } from 'react'
import { useInstrument } from '../useInstrument.ts'
import { Stepper, type Props } from './model.tsx'
import './life.css'

export function Paws({ b }: Props) {
  const [coat, pick] = useState(2)
  const [, name, body] = b.entries[coat]
  return (
    <>
      <nav>
        <h1 className="stamp">Paws!</h1>
        {b.journal('毛球日的一天')}
        {b.visit('怎麼來玩？', 'slip')}
      </nav>
      <div className="dog-bath">
        <div>
          {b.img('cover')}
          <span>
            Wash
            <br />& Fluff
          </span>
        </div>
        <article>
          <h2>
            你家毛孩
            <br />
            是哪一種？
          </h2>
          <div className="coat-picks">
            {b.entries.map(([label], i) => (
              <button key={label} onClick={() => pick(i)} aria-pressed={coat === i}>
                {b.img(i)}
                {label}
              </button>
            ))}
          </div>
          <section className="change" key={coat}>
            <h3>{name}</h3>
            <p>{body}</p>
          </section>
        </article>
      </div>
    </>
  )
}

export function Vow({ b }: Props) {
  const [page, set] = useState(0)
  const [hour, title, text] = b.entries[page]
  return (
    <>
      <nav>
        {b.journal('花園證婚手記')}
        <h1>Vow</h1>
        {b.visit('聯絡誓日', 'slip')}
      </nav>
      <div className="wedding-book">
        <article>
          <small>Under the trees　/　三義</small>
          {b.img('cover')}
          <h2>在樹下說，我願意。</h2>
        </article>
        <article key={page} className="turn-page">
          {b.img(page)}
          <div>
            <h3>
              {hour}　{title}
            </h3>
            <p>{text}</p>
          </div>
        </article>
      </div>
      <footer>
        {b.entries.map(([hour, name], i) => (
          <button key={hour} aria-pressed={i === page} onClick={() => set(i)}>
            {hour}　{name}
          </button>
        ))}
        <Stepper value={page} select={set} count={3} noun="頁" />
      </footer>
    </>
  )
}

const negatives = ['cover', 0, 1, 'detail', 2] as const
function Print({ b, initial }: Props & { initial: number }) {
  const [frame, set] = useState(initial)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        set((f) => (f + (e.key === 'ArrowLeft' ? -1 : 1) + negatives.length) % negatives.length)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const id = negatives[frame]
  const [title, copy] = typeof id === 'number' ? b.entries[id].slice(1) : b.chapters[id === 'cover' ? 0 : 1]
  return (
    <figure className="silver-print">
      {b.img(id)}
      <figcaption aria-live="polite">
        <h2>{title}</h2>
        <p>{copy}</p>
        <Stepper value={frame} select={set} count={negatives.length} noun="張" />
      </figcaption>
    </figure>
  )
}
export function Still({ b }: Props) {
  return (
    <>
      <h1>
        STILL<small>Portraits　 /　 定格寫真</small>
      </h1>
      {negatives.map((id, i) => {
        const label = typeof id === 'number' ? b.entries[id][0] : id === 'detail' ? 'The Studio' : 'Faces in Light'
        return (
          <button
            className="negative"
            key={id}
            onClick={() => b.open('定格寫真　 /　 肖像筆記', <Print b={b} initial={i} />, 'gallery')}
          >
            {b.img(id)}
            <span>{label}　↗</span>
          </button>
        )
      })}
      <nav>
        {b.journal('拍攝理念')}
        {b.visit('工作室地址')}
      </nav>
    </>
  )
}

const notes = ['Do', 'Do ♯', 'Re', 'Re ♯', 'Mi', 'Fa', 'Fa ♯', 'Sol', 'Sol ♯', 'La', 'La ♯', 'Si', '高音 Do']
export function Note({ b }: Props) {
  const { play, failure } = useInstrument()
  const [tone, set] = useState<number>()
  return (
    <>
      <nav>
        {b.index()}
        {b.journal('教學理念')}
        {b.visit('琴房位置')}
      </nav>
      <div className="recital">
        {b.img('cover')}
        <h1>
          Nota<small>和音琴房　/　Piano Studio</small>
        </h1>
      </div>
      <article>
        <div aria-live="polite">
          {failure ? '此瀏覽器無法播放音訊' : tone === undefined ? '點擊琴鍵，試彈一小節' : notes[tone]}
        </div>
        <div className="ivories">
          {notes.map((n, i) => (
            <button
              key={n}
              className={n.includes('♯') ? 'sharp' : ''}
              aria-label={n}
              aria-pressed={i === tone}
              onClick={() => {
                set(i)
                play([[i]])
              }}
            >
              {n.includes('♯') ? '' : n}
            </button>
          ))}
        </div>
      </article>
    </>
  )
}
