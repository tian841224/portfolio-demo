import type { Slug } from '../catalog.ts'
import { negatives } from './life.tsx'
import { num, type Props } from './model.tsx'
import './continuation.css'

// 依品牌決定閱讀順序。主視覺能直接操作，後面則可以一直往下讀。
const formats = {
  rill: 'notebook',
  levain: 'letter',
  nagi: 'cinema',
  rouge: 'menu',
  soma: 'garden',
  crux: 'poster',
  velo: 'timeline',
  tide: 'cinema',
  axis: 'press',
  helios: 'report',
  relay: 'timeline',
  desk: 'archive',
  hours: 'cinema',
  form: 'report',
  scent: 'garden',
  layer: 'runway',
  muse: 'poster',
  blue: 'menu',
  folio: 'letter',
  clay: 'archive',
  reel: 'cinema',
  ridge: 'timeline',
  sail: 'notebook',
  dawn: 'letter',
  snow: 'report',
  paws: 'poster',
  vow: 'garden',
  still: 'prints',
  note: 'press',
} as const satisfies Record<Slug, string>

const plates = new Set<Slug>([
  'nagi',
  'rouge',
  'crux',
  'desk',
  'layer',
  'clay',
  'muse',
  'ridge',
  'vow',
  'scent',
  'soma',
  'paws',
  'levain',
  'sail',
  'tide',
])
function Prints({ b }: Props) {
  return (
    <div className="print-run">
      {negatives.map((id, i) => {
        const [title, copy] = typeof id === 'number' ? b.entries[id].slice(1) : b.chapters[id === 'cover' ? 0 : 1]
        return (
          <figure
            key={id}
            id={'frame-' + i}
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                b.jump('frame-' + ((i + (event.key === 'ArrowLeft' ? -1 : 1) + negatives.length) % negatives.length))
              }
            }}
          >
            {b.img(id)}
            <figcaption>
              <small>
                {typeof id === 'number' ? b.entries[id][0] : id === 'cover' ? 'Faces in Light' : 'The Studio'}
              </small>
              <h2>{title}</h2>
              <p>{copy}</p>
              <div className="wide-steps">
                <button
                  aria-label="上一張"
                  onClick={() => b.jump('frame-' + ((i + negatives.length - 1) % negatives.length))}
                >
                  ←
                </button>
                <span>{num(i)} / 05</span>
                <button aria-label="下一張" onClick={() => b.jump('frame-' + ((i + 1) % negatives.length))}>
                  →
                </button>
              </div>
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

export function Continuation({ b }: Props) {
  const { slug, essay, entries, guide, chapters } = b
  const format = formats[slug]
  const article = (
    <section className="page-essay" id="story" tabIndex={-1}>
      <figure>{b.img('detail')}</figure>
      <div className="prose-intro">
        <small>
          {b.series}　/　{b.place}
        </small>
        <h2>{essay[0]}</h2>
        <p>{essay[1]}</p>
        <p>{essay[2]}</p>
      </div>
      {slug !== 'axis' && slug !== 'still' && (
        <div className="margins">
          {chapters.map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const list = (
    <section className="page-guide" id="guide" tabIndex={-1}>
      <div className="page-caption">
        <small>{guide[0]}</small>
        <h2>{b.guideTitle}</h2>
        <p>{guide[1]}</p>
      </div>
      <div className="page-plates">
        {entries.map(([label, name, copy], i) => (
          <article id={'plate-' + i} key={name} tabIndex={-1}>
            {plates.has(slug) && b.img(i, '')}
            <div>
              <small>{label}</small>
              <h3>{name}</h3>
              <p>{copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
  const first = ['menu', 'poster', 'timeline', 'archive', 'runway', 'report'].includes(format)
  return (
    <div className={'continuation format-' + format + ' flow-' + slug}>
      {slug === 'soma' && (
        <div className="inhale" id="breathing" tabIndex={-1}>
          {b.img('cover')}
          <p>
            慢慢吸氣，再吐氣。
            <br />
            讓肩膀跟著圓圈放鬆。
          </p>
        </div>
      )}
      {slug === 'still' ? <Prints b={b} /> : first && list}
      {article}
      {!first && slug !== 'still' && list}
      <footer id="info" tabIndex={-1}>
        <div className="page-facts">
          <div>
            <small>
              {b.mark}　 /　{b.place}
            </small>
            <h2>{b.info[0]}</h2>
            {b.sketch}
          </div>
          {b.facts}
        </div>
        <div className="end-line">
          <strong>{b.mark}</strong>
          {b.address}
          <button onClick={() => b.jump('edition')}>回頁首　↑</button>
        </div>
      </footer>
    </div>
  )
}
