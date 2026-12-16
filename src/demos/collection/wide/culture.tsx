import { useState, useEffect } from 'react'
import { useInstrument } from '../useInstrument.ts'
import { excerpts } from '../excerpts.ts'
import { num, Stepper, type Props } from './model.tsx'
import './culture.css'
export function Muse({ b }: Props) {
  const [room, select] = useState(-1)
  return (
    <>
      <nav>
        <h1>MUSE</h1>
        <b className="stamp">界面美術館</b>
        {b.journal('策展筆記')}
        {b.visit('參觀資訊')}
      </nav>
      {room === -1 ? (
        <div className="art-grid">
          <header>
            <small>ON VIEW　/　當期展覽</small>
            <h2>藍的重量</h2>
            <b>
              The Weight
              <br />
              of Blue
            </b>
            <p>每日導覽　14:00</p>
          </header>
          {b.entries.map(([floor, title], i) => (
            <button onClick={() => select(i)} key={title}>
              {b.img(i, '')}
              <span>
                {floor}　{title} ↗
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="gallery-room">
          <figure className="expose" key={room}>
            {b.img(room)}
          </figure>
          <article>
            <button onClick={() => select(-1)}>↖ 全部展間</button>
            <div key={room} className="change">
              <small>{b.entries[room][0]}</small>
              <h2>{b.entries[room][1]}</h2>
              <p>{b.entries[room][2]}</p>
            </div>
            <Stepper count={3} select={select} value={room} noun="個展間" />
          </article>
        </div>
      )}
    </>
  )
}
export function Blue({ b }: Props) {
  const { play, failure } = useInstrument()
  const [track, set] = useState(0),
    [live, spin] = useState(false)
  useEffect(() => {
    if (live) {
      const timer = setTimeout(() => spin(false), 2850)
      return () => clearTimeout(timer)
    }
  }, [live])
  const music = [
    [
      [-10, 0, 5, 9],
      [-5, -1, 5, 8],
      [0, 4, 7, 11],
      [-12, 4, 9, 14],
    ],
    [
      [-7, 0, 5, 9],
      [-8, 2, 5, 9],
      [-5, 2, 4, 8],
      [0, 4, 7, 14],
    ],
    [
      [2, 5, 9, 12],
      [-5, 5, 9, 11],
      [0, 4, 7, 11],
      [-12, 2, 7, 9],
    ],
  ]
  return (
    <>
      <div className="vinyl-stage">
        <div className="lp" data-playing={live}>
          {b.img(0, '爵士舞台')}
        </div>
        <div className="sleeve">
          {b.img('cover')}
          <h1>
            Blue
            <br />
            Hour
          </h1>
          <small>午夜三重奏　/　公館 B1</small>
        </div>
      </div>
      <section>
        <small>Live tonight　/　節目表</small>
        <h2>今晚曲目</h2>
        {b.entries.map(([time, title], i) => (
          <button className="tune" aria-current={track === i} key={title} onClick={() => set(i)}>
            <time>{time}</time>
            {title}
            <span>{track === i ? '●' : '○'}</span>
          </button>
        ))}
        <p key={track} className="change">
          {b.entries[track][2]}
        </p>
        <button
          className="listen"
          disabled={live || failure}
          onClick={() => {
            play(music[track])
            spin(true)
          }}
        >
          {failure ? '此裝置無法播放聲音' : live ? '♪　演奏中' : '▶　試聽四個和弦'}
        </button>
      </section>
      <nav>
        {b.journal('樂手與安可曲')}
        {b.visit('聽團指南與位置')}
      </nav>
    </>
  )
}