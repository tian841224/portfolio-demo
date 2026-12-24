import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, CheckCircle2, Images, RotateCcw } from 'lucide-react'
import { Frame, Histogram } from './Camera'
import { advice, evening, exposure, missions, type Settings } from './optics'
import {
  field,
  lessons,
  matching,
  number,
  subject,
  targets,
  topics,
  type Book,
  type Exposure,
} from './course'

const describe = (s: Settings) => 'F' + s.aperture + '　1/' + s.shutter + '　ISO ' + s.iso
export function Course({
  book,
  open,
  review,
}: {
  book: Book
  open: (n: number) => void
  review: (x: Exposure) => void
}) {
  const next = missions.findIndex((_, i) => !book.passed.includes(i))
  const [preview, show] = useState(next < 0 ? 0 : next)
  const current = missions[preview]
  const last = book.roll.find((x) => x.lesson === preview)
  const pick = (n: number) => {
    if (n === preview) open(n)
    else show(n)
  }
  return (
    <main className="ir-course">
      <div className="ir-lead">
        <h2>手動曝光實作</h2>
        <p>
          {next < 0 ? '全部課程完成' : '學習進度'}　<b>{number(book.passed.length)} / 05</b>
        </p>
      </div>
      <div className="ir-syllabus">
        <div className="ir-poster">
          <div className="ir-film">
            <span>IRIS　50 mm</span>
            <span>○　{describe(targets[preview])}</span>
          </div>
          <div className="ir-print" key={preview}>
            <Frame lesson={preview} s={targets[preview]} title={'示範照片，' + current.name} />
          </div>
          <div className="ir-film">
            <span>▲ {number(preview + 1)}</span>
            <span>{field(preview)}　示範成像</span>
          </div>
        </div>
        <div className="ir-index">
          {missions.map((m, i) => (
            <div key={m.name}>
              {(i === 0 || i === 3) && (
                <h3>
                  {i === 0 ? '日光' : '暮色'}　/　{field(i)}
                </h3>
              )}
              <button aria-pressed={i === preview} onClick={() => pick(i)}>
                <span>{number(i + 1)}</span>
                <strong>{m.name}</strong>
                <small>{topics[i]}</small>
                {book.passed.includes(i) ? <Check aria-label="通過" /> : <ChevronRight />}
              </button>
            </div>
          ))}
        </div>
        <div className="ir-go">
          <p>{current.goal}</p>
          <div>
            <button className="ir-main" onClick={() => open(preview)}>
              {last ? '繼續練習' : '開始練習'}
              <ArrowRight />
            </button>
            {last && (
              <button className="ir-link" onClick={() => review(last)}>
                上次講評
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

function Metadata({ x }: { x: Exposure }) {
  const ev = exposure(x.s, x.lesson)
  const label = ev.toFixed(1) === '-0.0' ? '0.0' : ev.toFixed(1)
  return (
    <div className="ir-metadata">
      <strong>
        #{number(x.id)}　{subject(x.lesson, x.s.near)}　{label} EV
      </strong>
      <span>{describe(x.s)}</span>
    </div>
  )
}
type ReviewProps = {
  book: Book
  shot: Exposure
  again: (x: Exposure) => void
  compare: (x: Exposure, y: Exposure) => void
  open: (n: number) => void
}
export function Review({ book, shot: x, again, compare, open }: ReviewProps) {
  const [bars, stats] = useState<Uint32Array | null>(null)
  const tip = advice(x.lesson, x.s)
  const related = matching(book, x)
  const other = related.find((y) => y.lesson === x.lesson) ?? related[0]
  const next = missions.findIndex((_, i) => !book.passed.includes(i))
  const m = missions[x.lesson]
  return (
    <main className="ir-review">
      <div>
        <div className="ir-print" key={x.id}>
          <Frame lesson={x.lesson} s={x.s} title={'底片 ' + x.id} stats={stats} />
        </div>
        <div className="ir-receipt">
          <Metadata x={x} />
          <Histogram bars={bars} />
        </div>
      </div>
      <section>
        <span className="ir-caption">
          講評　/　{field(x.lesson)}　{number(x.lesson + 1)}
        </span>
        <h2>{m.name}</h2>
        <p>{m.goal}</p>
        <div className="ir-feedback" data-pass={!tip}>
          <h3>
            {tip ? (
              <>
                <RotateCcw />
                再試一次
              </>
            ) : (
              <>
                <CheckCircle2 />
                達成目標
              </>
            )}
          </h3>
          <p>{tip ?? lessons[x.lesson]}</p>
          {tip && (
            <details>
              <summary>建議設定</summary>
              <p>{m.sample}</p>
            </details>
          )}
        </div>
        <div className="ir-attempts">
          {!tip && next >= 0 && (
            <button className="ir-main" onClick={() => open(next)}>
              下一課
              <ArrowRight />
            </button>
          )}
          <button className={tip || next < 0 ? 'ir-main' : 'ir-link'} onClick={() => again(x)}>
            沿用設定再拍
          </button>
          {other && (
            <button className="ir-link" onClick={() => compare(x, other)}>
              相片比較
              <Images />
            </button>
          )}
        </div>
        {!other && <p>再拍一張相同場景，即可滑動比較。</p>}
        {next < 0 && <p>五課都通過了。回到底片簿，檢查每一張的設定。</p>}
      </section>
    </main>
  )
}

type RollProps = {
  book: Book
  open: (n: number) => void
  review: (x: Exposure) => void
  compare: (x: Exposure, y: Exposure) => void
}
export function Roll({ book, open, review, compare }: RollProps) {
  const [filter, setFilter] = useState(-1)
  const [picked, pick] = useState<Exposure>()
  const shots = book.roll.filter((x) => filter < 0 || filter === x.lesson)
  return (
    <main className="ir-roll">
      <div className="ir-lead">
        <h2>底片簿</h2>
        <select
          aria-label="篩選課程"
          value={filter}
          onChange={(e) => {
            setFilter(+e.target.value)
            pick(undefined)
          }}
        >
          <option value={-1}>全課程</option>
          {missions.map((m, i) => (
            <option value={i} key={m.name}>
              {number(i + 1)}　{m.name}
            </option>
          ))}
        </select>
      </div>
      <div className="ir-info">
        {picked ? (
          <>
            <p>
              已選 #{number(picked.id)}，請再選一張{field(picked.lesson)}底片。
            </p>
            <button onClick={() => pick(undefined)}>取消比較</button>
          </>
        ) : (
          <p>每課保留最近八張。點入看講評，或選兩張同場景底片比較。</p>
        )}
      </div>
      {shots.length === 0 ? (
        <div className="ir-empty">
          <p>這裡還沒有底片。</p>
          <button className="ir-main" onClick={() => open(Math.max(0, filter))}>
            開始練習
            <ArrowRight />
          </button>
        </div>
      ) : (
        <div className="ir-strips">
          {shots.map((x) => {
            const selected = picked?.id === x.id
            const incompatible = picked && evening(x.lesson) !== evening(picked.lesson)
            return (
              <section key={x.id}>
                <button className="ir-negative" onClick={() => review(x)}>
                  <Frame lesson={x.lesson} s={x.s} width={360} />
                  <Metadata x={x} />
                </button>
                <div>
                  <span>
                    {missions[x.lesson].name}　{advice(x.lesson, x.s) ? '練習' : '通過'}
                  </span>
                  <button
                    disabled={incompatible}
                    aria-pressed={selected}
                    aria-label={(selected ? '取消選取' : '比較底片 ') + x.id}
                    onClick={() => {
                      if (selected) pick(undefined)
                      else if (picked) compare(picked, x)
                      else pick(x)
                    }}
                  >
                    {selected ? '已選' : incompatible ? '不同場景' : '比較'}
                  </button>
                </div>
              </section>
            )
          })}
        </div>
      )}
    </main>
  )
}

export function Comparison({
  left: a,
  right: b,
  again,
  review,
}: {
  left: Exposure
  right: Exposure
  again: (x: Exposure) => void
  review: (x: Exposure) => void
}) {
  const [ratio, split] = useState(50)
  const [swap, flip] = useState(false)
  const x = swap ? b : a,
    y = swap ? a : b
  return (
    <main className="ir-compare">
      <div className="ir-lead">
        <h2>相片比較</h2>
        <button className="ir-link" onClick={() => flip(!swap)}>
          交換左右
        </button>
      </div>
      <div className="ir-pair">
        <div className="ir-slider">
          <Frame key={y.id} lesson={y.lesson} s={y.s} title={'右側底片 ' + y.id} />
          <div style={{ clipPath: 'inset(0 ' + (100 - ratio) + '% 0 0)' }}>
            <Frame key={x.id} lesson={x.lesson} s={x.s} title={'左側底片 ' + x.id} />
          </div>
          <i style={{ left: ratio + '%' }} />
          <input
            type="range"
            aria-label="左右底片分界"
            min={0}
            max={100}
            value={ratio}
            onChange={(e) => split(+e.target.value)}
          />
        </div>
        <div className="ir-sides">
          {[x, y].map((v, i) => (
            <section key={v.id}>
              <span>
                {i ? '右' : '左'} ・ {missions[v.lesson].name}
              </span>
              <Metadata x={v} />
              <div>
                <button onClick={() => review(v)}>看講評</button>
                <button onClick={() => again(v)}>套回機身</button>
              </div>
            </section>
          ))}
          <p>左右拖動相片，或用方向鍵移動分界。兩邊保留當時的對焦和曝光。</p>
        </div>
      </div>
    </main>
  )
}
