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
        {b.visit('作品規格')}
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