import { useState } from 'react'
import { Stepper, type Props } from './model.tsx'
import './objects.css'

export function Hours({ b }: Props) {
  const [face, set] = useState(0)
  const [zoom, magnify] = useState(false)
  return (
    <>
      <nav>
        {b.journal('製錶工藝')}
        <h1>HEURES</h1>
        {b.visit('作品規格', 'slip')}
      </nav>
      <div className="watch-studio">
        <div>
          <small>時敘　/　No. 08</small>
          <h2>Minuit</h2>
          <p>自動上鍊　·　36 mm</p>
        </div>
        <figure>
          <svg key={face} viewBox="0 0 300 300" aria-hidden="true">
            {Array.from({ length: 60 }, (_, i) => (
              <path
                key={i}
                transform={'rotate(' + i * 6 + ' 150 150)'}
                d={i % 5 ? 'M150 3v3' : 'M150 3v10'}
                stroke="currentColor"
                strokeWidth={i % 5 ? 0.6 : 1.5}
              />
            ))}
          </svg>
          <button
            className="crystal"
            aria-label={zoom ? '縮小細節' : '放大細節'}
            aria-pressed={zoom}
            onClick={() => magnify(!zoom)}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty(
                '--point',
                ((e.clientX - rect.left) / rect.width) * 100 +
                  '% ' +
                  ((e.clientY - rect.top) / rect.height) * 100 +
                  '%',
              )
            }}
          >
            {b.img(face === 0 ? 'cover' : face === 1 ? 'detail' : 0, face === 2 ? '錶殼與錶冠特寫' : undefined)}
          </button>
        </figure>
        <article className="change" key={face}>
          <small>{b.entries[face][0]}</small>
          <h3>{b.entries[face][1]}</h3>
          <p>{b.entries[face][2]}</p>
        </article>
      </div>
      <div className="case-nav">
        {['面盤', '機芯', '錶冠'].map((s, i) => (
          <button
            key={s}
            aria-current={face === i}
            onClick={() => {
              set(i)
              magnify(false)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <small>點擊錶面{zoom ? '還原' : '放大'}　·　移動游標查看細節</small>
    </>
  )
}
export function Form({ b }: Props) {
  const [frame, set] = useState(0),
    [measure, show] = useState(false)
  const labels = ['弧背椅', '白橡木榫接', '亞麻接縫', '工房']
  const photos = ['cover', 0, 1, 'detail'] as const
  return (
    <>
      <header>
        <h1>FORM</h1>
        <small>木序　／　白橡木系列</small>
        <h2>弧背椅</h2>
        <p>{b.title}</p>
        <div>{b.sketch}</div>
        <button
          onClick={() => {
            set(0)
            show(!measure)
          }}
        >
          {measure ? '− 收起尺寸' : '+ 顯示尺寸'}
        </button>
        {b.index()}
        {b.journal('樣椅的故事')}
        {b.visit('尺寸、照顧與聯絡')}
      </header>
      <figure>
        {b.img(photos[frame], labels[frame])}
        {measure && (
          <div className="ruler">
            <span>⟷ 56 cm</span>
            <span>↕ 76 cm</span>
          </div>
        )}
        <figcaption>Object 03　／　{labels[frame]}</figcaption>
      </figure>
      <div className="specimens">
        {labels.map((label, i) => (
          <button
            key={label}
            aria-current={frame === i}
            onClick={() => {
              set(i)
              show(false)
            }}
          >
            {b.img(photos[i], '')}
            {label}
          </button>
        ))}
      </div>
    </>
  )
}
export function Scent({ b }: Props) {
  const [tone, set] = useState(0)
  return (
    <>
      <div className="backdrop">{b.img('cover')}</div>
      <nav>
        {b.journal('調香手記')}
        <h1>Ambre</h1>
        {b.visit('香水小箋', 'slip')}
      </nav>
      <header>
        <small>浮香　/　Eau de Parfum</small>
        <h2>{b.title}</h2>
      </header>
      <article key={tone} className="change">
        <small>{['Ouverture', 'Cœur', 'Fond'][tone]}</small>
        <h3>{b.entries[tone][1]}</h3>
        <p>{b.entries[tone][2]}</p>
      </article>
      <div className="notes">
        {b.entries.map(([k, name], i) => (
          <button key={k} aria-label={k + ' ' + name} aria-current={tone === i} onClick={() => set(i)}>
            {b.img(i, '')}
            <span>{k}</span>
          </button>
        ))}
      </div>
    </>
  )
}
export function Layer({ b }: Props) {
  const [look, set] = useState(0)
  return (
    <>
      <header>
        <h1>LAYER</h1>
        <small>Issue 04　/　Soft Tailoring</small>
        {b.journal('試衣間')}
        {b.visit('版型筆記')}
      </header>
      <div className="looks">
        {b.entries.map(([label, title, copy], i) => (
          <button key={title} aria-current={look === i} aria-label={label + ' ' + title} onClick={() => set(i)}>
            {b.img(i)}
            <span>{label}</span>
            {i === look && (
              <div className="change">
                <h2>{title}</h2>
                <p>{copy}</p>
              </div>
            )}
          </button>
        ))}
      </div>
      <div className="look-index">
        <p>{b.guide[1]}</p>
        <Stepper count={3} value={look} select={set} noun="套" />
      </div>
    </>
  )
}
