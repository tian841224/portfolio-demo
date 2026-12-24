import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Maximize2,
  NotebookPen,
  Search,
  X,
} from 'lucide-react'
import { bands, specimens } from './guide'
import { results, traits, type Journal } from './observations'

export function Index({
  j,
  update,
  open,
  shelf,
}: {
  j: Journal
  update: (patch: Partial<Journal>) => void
  open: (i: number) => void
  shelf: boolean
}) {
  const list = shelf ? j.bookmarks.map((index) => ({ index, s: specimens[index] })) : results(j)
  return (
    <section className="tl-section">
      <div className="tl-heading">
        <h1>{shelf ? '閱讀收藏' : '岩岸圖鑑'}</h1>
        {!shelf && (
          <label className="tl-search">
            <Search size={18} />
            <input
              type="search"
              aria-label="搜尋圖鑑"
              placeholder="名稱、學名或特徵"
              maxLength={40}
              value={j.query}
              onChange={(e) => update({ query: e.target.value })}
            />
          </label>
        )}
      </div>
      {shelf ? (
        <p>把想再讀的篇章收在這裡。觀察過的生物另記在觀察簿。</p>
      ) : (
        <div className="tl-tabs" role="group" aria-label="依潮間帶篩選">
          {['全部', ...bands.map((b) => b.name)].map((v, i) => (
            <button key={i} aria-pressed={j.band === i - 1} onClick={() => update({ band: i - 1 })}>
              {v}
            </button>
          ))}
        </div>
      )}
      {!list.length && (
        <div className="tl-empty">
          {shelf ? (
            '圖鑑內按「收藏文章」就能稍後閱讀。'
          ) : (
            <>
              <p>找不到符合的生物。試試搜尋「螺」或「甲殼類」。</p>
              <button className="tl-back" onClick={() => update({ band: -1, query: '' })}>
                清除篩選
              </button>
            </>
          )}
        </div>
      )}
      <div className="tl-spread">
        {list.map(({ s, index: i }) => (
          <button key={i} onClick={() => open(i)}>
            <div className="tl-photo">
              <img src={s.photo} alt={s.alt} />
              {j.bookmarks.includes(i) && (
                <span>
                  <Bookmark size={17} fill="currentColor" />
                  已收藏
                </span>
              )}
            </div>
            <div className="tl-label">
              <span>0{i + 1}</span>
              {s.name}
              <ArrowUpRight />
            </div>
            <div className="tl-legend">
              <i>{s.latin}</i>
              {bands[s.band].name}
            </div>
            {j.entries.some((e) => e.species === i) && (
              <b>
                <Check size={16} />
                已有紀錄
              </b>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}

function Magnify({ index, close }: { index: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const s = specimens[index]
  useEffect(() => {
    const el = dialog.current
    if (el?.showModal) el.showModal()
    else el?.setAttribute('open', '')
  }, [])
  return (
    <dialog ref={dialog} aria-label={s.name + '全圖'} className="tl-zoom" onClose={close}>
      <img src={s.photo} alt={s.alt} />
      <div>
        <p>
          {s.name}　<i>{s.latin}</i>
        </p>
        <button aria-label="回到觀察筆記" onClick={close}>
          <X />
          關閉
        </button>
      </div>
    </dialog>
  )
}
type StoryProps = {
  j: Journal
  index: number
  back: () => void
  origin: string
  flip: (by: number) => void
  save: () => void
  record: () => void
  apply?: () => void
}
export function Story({ j, index, back, origin, flip, save, record, apply }: StoryProps) {
  const s = specimens[index]
  const [answer, choose] = useState<number>()
  const [zoom, expand] = useState(false)
  const saved = j.bookmarks.includes(index)
  useEffect(() => {
    function arrow(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || zoom || document.querySelector('.tl dialog[open]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        flip(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', arrow)
    return () => window.removeEventListener('keydown', arrow)
  }, [flip, zoom])
  return (
    <article className="tl-section">
      <div className="tl-reading-tools">
        <button className="tl-back" onClick={back}>
          <ArrowLeft />
          {origin}
        </button>
        <button aria-pressed={saved} onClick={save}>
          <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
          {saved ? '取消收藏' : '收藏文章'}
        </button>
      </div>
      <div className="tl-story">
        <div>
          <button className="tl-portrait" onClick={() => expand(true)} aria-label="放大檢視全圖">
            <img src={s.photo} alt={s.alt} />
            <span>
              <Maximize2 size={18} />
            </span>
          </button>
          <div className="tl-flip">
            <button aria-label="上一種生物" onClick={() => flip(-1)}>
              <ArrowLeft />
            </button>
            0{index + 1}　/　06
            <button aria-label="下一種生物" onClick={() => flip(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        <section>
          <div className="tl-caption">
            {bands[s.band].name}　／　{s.group}
          </div>
          <h1>{s.name}</h1>
          <i>{s.latin}</i>
          <h2>{s.title}</h2>
          <p>{s.story}</p>
          <div className="tl-clue">
            <h3>外觀　{traits[index]}</h3>
            <p>{s.clue}</p>
          </div>
          <div className="tl-question">
            <p>{s.question}</p>
            <div>
              {s.options.map((value, i) => (
                <button key={i} onClick={() => choose(i)} aria-pressed={i === answer}>
                  {value}
                </button>
              ))}
            </div>
            {answer !== undefined && (
              <p role="status">
                {answer === s.answer ? '答對了！' : '再想想。'}
                {s.why}
              </p>
            )}
          </div>
          <button className="tl-primary" onClick={apply ?? record}>
            {apply ? '帶回草稿作為暫定名稱' : '記錄觀察'}
            <NotebookPen />
          </button>
        </section>
      </div>
      {zoom && <Magnify index={index} close={() => expand(false)} />}
    </article>
  )
}
