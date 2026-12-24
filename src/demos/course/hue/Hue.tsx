import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useLocation } from 'react-router'
import { ArrowLeft, ArrowRight, RotateCcw, Check, Bookmark } from 'lucide-react'
import '@fontsource-variable/manrope'
import { Applied, Chips, Layout, Library, Syllabus } from './Applied'
import {
  correct,
  defaultLight,
  difference,
  fingerprint,
  fresh,
  lessons,
  load,
  pair,
  ratio,
  readable,
  sample,
  sampleScale,
  save,
  score,
  storageKey,
  type Pair,
  type Study,
  type Saved,
} from './palette'
import Print from './Print'
import './hue.css'
import './gallery.css'

type Page = 'syllabus' | 'book' | 'practice' | 'quiz' | 'applied' | 'result'
function Reset({ close, reset }: { close: () => void; reset: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const box = dialog.current
    if (box?.showModal) box.showModal()
    else box?.setAttribute('open', '')
  }, [])
  return (
    <dialog ref={dialog} className="hue-reset" aria-labelledby="hue-clear" onClose={close}>
      <h2 id="hue-clear">重新開始課程？</h2>
      <p>將還原三張海報和所有學習紀錄。色票簿裡的收藏會保留。</p>
      <div>
        <button onClick={close}>保留進度</button>
        <button onClick={reset}>重新開始</button>
      </div>
    </dialog>
  )
}
export default function Hue() {
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const [album, set] = useState(load)
  const [error, warn] = useState('')
  const [local, localOnly] = useState(false)
  const [gray, filter] = useState(false)
  const [ask, confirm] = useState(false)
  const [removed, remember] = useState<Saved>()
  const requested = params.get('view')
  const raw = Number(params.get('lesson')) - 1
  const valid = [0, 1, 2].includes(raw)
  const chapter = valid ? raw : 0
  const { work, saves } = album
  const p = work[chapter]
  const lesson = lessons[chapter]
  const page: Page =
    requested === 'book'
      ? 'book'
      : !valid
        ? 'syllabus'
        : !correct(chapter, p)
          ? 'practice'
          : requested === 'quiz' || (!p.quiz && (requested === 'applied' || requested === 'result'))
            ? 'quiz'
            : requested === 'applied' || requested === 'result'
              ? requested === 'result' && p.done && readable(chapter, p)
                ? 'result'
                : 'applied'
              : 'practice'
  const saved = saves.find((v) => fingerprint(chapter, p) === fingerprint(v.chapter, v.palette))
  const progress = work.filter((v) => v.done).length
  const next = work.findIndex((v) => !v.done)
  const [a, b] = pair(chapter, p)
  const tonal = chapter === 2
  const gap = difference(chapter, p)
  const scale = sampleScale(chapter)
  const unit = tonal ? '%' : '°'
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(album))
      localOnly(false)
    } catch {
      localOnly(true)
    }
  }, [album])
  useEffect(() => {
    warn('')
    filter(false)
    confirm(false)
    remember(undefined)
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key])
  function go(view: Page, i = chapter) {
    const route: Record<string, string> =
      view === 'syllabus' ? {} : view === 'book' ? { view } : { view, lesson: String(i + 1) }
    navigate(route, { state: location.state })
  }
  const open = (i: number) => go('practice', i)
  const home = () => go('syllabus')
  function update(patch: Partial<Study>, index = chapter) {
    set({ ...album, work: work.map((v, i) => (index === i ? { ...v, ...patch } : v)) })
    warn('')
  }
  function choose(channel: number, value: number) {
    if (p.colors[channel] === value) return
    const colors: Pair = channel ? [p.colors[0], value] : [value, p.colors[1]]
    update({ colors, light: defaultLight(chapter, colors), quiz: false })
  }
  const mark = () => {
    update({ done: true })
    go('result')
  }
  function answer(n: number) {
    if (n !== lesson.correct) {
      warn(lesson.why)
      return
    }
    update({ quiz: true })
    go('applied')
  }
  return (
    <div className="hue-school">
      <header className="hue-top">
        <div className="hue-logo">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="20" fill="#fc4f17" />
            <path d="M20 0a20 20 0 1 1-20 20h20Z" fill="#1945ed" />
            <path d="M20 20h20a20 20 0 0 1-20 20Z" fill="#ffc223" />
          </svg>
          HUE<span>調色研究室</span>
        </div>
        <button onClick={home} aria-current={page === 'syllabus' ? 'page' : undefined}>
          課綱
        </button>
        <button onClick={() => go('book')} aria-current={page === 'book' ? 'page' : undefined}>
          色票簿 {saves.length}
        </button>
        <div className="hue-progress" aria-live="polite">
          <span>學習進度</span>
          {progress} / 3<progress aria-label="完成課數" value={progress} max={3} />
        </div>
        <button aria-label="重設課程" onClick={() => confirm(true)}>
          <RotateCcw size={16} />
          <span>重設</span>
        </button>
      </header>
      {local && <p role="alert">無法使用分頁儲存，離開後會清除學習進度與色票。</p>}
      {page === 'syllabus' ? (
        <Syllabus work={work} open={open} done={work.map((v) => v.done)} />
      ) : page === 'book' ? (
        <Library
          saves={saves}
          home={home}
          restore={(v) => {
            update({ ...v.palette, quiz: true }, v.chapter)
            go('applied', v.chapter)
          }}
          remove={(v) => {
            remember(v)
            set({ ...album, saves: saves.filter((item) => item.id !== v.id) })
          }}
        />
      ) : (
        <main className="hue-workspace">
          <nav aria-label="配色課程">
            {lessons.map((l, i) => (
              <button key={i} aria-current={i === chapter ? 'step' : undefined} onClick={() => open(i)}>
                <span aria-hidden="true">0{i + 1}</span>
                {l.title}
                {work[i].done && <Check aria-label="已完成" size={15} />}
              </button>
            ))}
          </nav>
          <div className="hue-wall" key={chapter + '-' + page}>
            {page === 'applied' || page === 'result' ? (
              <Layout chapter={chapter} p={p} gray={gray} />
            ) : (
              <Print lesson={chapter} a={a} b={b} />
            )}
          </div>
          <section className="hue-lesson" key={page + '-' + chapter}>
            {page !== 'applied' && (
              <header>
                <h1>{lesson.title}</h1>
                <span>{lesson.subtitle}</span>
              </header>
            )}
            {page === 'practice' ? (
              <>
                <p>{lesson.summary}</p>
                {p.colors.map((value, channel) => {
                  const label = (tonal ? ['底色', '字色'] : ['主色', '輔色'])[channel]
                  return (
                    <div className="hue-scale" key={channel} role="group" aria-label={label}>
                      <div>
                        <b>{label}</b>
                        <span>
                          {value}
                          {unit}　{channel ? b : a}
                        </span>
                      </div>
                      <div className="hue-swatches">
                        {scale.map((v, j) => (
                          <button
                            key={v}
                            aria-label={label + ' ' + v + unit}
                            title={label + ' ' + v + unit}
                            aria-pressed={value === v}
                            style={{ background: sample(chapter, v) }}
                            onClick={() => choose(channel, v)}
                            onKeyDown={(e) => {
                              const shift = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                              if (!shift) return
                              e.preventDefault()
                              const target = tonal
                                ? Math.min(scale.length - 1, Math.max(0, j + shift))
                                : (scale.length + j + shift) % scale.length
                              choose(channel, scale[target])
                              const btn = e.currentTarget.parentElement?.children[target] as
                                HTMLButtonElement | undefined
                              btn?.focus()
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
                <div className="hue-task">
                  <strong>{lesson.target}</strong>
                  <span aria-live="polite">
                    {tonal ? '目前差 ' + gap + ' 個百分點' : '目前相距 ' + gap + '°'}
                  </span>
                </div>
                {error && (
                  <p role="alert" className="hue-error">
                    {error}
                  </p>
                )}
                <button
                  className="hue-cta"
                  onClick={() => (correct(chapter, p) ? go('quiz') : warn(lesson.hint))}
                >
                  檢查配色
                  <ArrowRight />
                </button>
              </>
            ) : page === 'quiz' ? (
              <div className="hue-quiz">
                <p>
                  <Check size={18} />
                  配色正確，試試這一題。
                </p>
                <h2>{lesson.question}</h2>
                {lesson.answers.map((text, i) => (
                  <button key={text} onClick={() => answer(i)}>
                    <span>{i ? 'B' : 'A'}</span>
                    {text}
                    <ArrowRight />
                  </button>
                ))}
                {error && (
                  <p className="hue-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="hue-back" onClick={() => open(chapter)}>
                  <ArrowLeft size={16} />
                  回到海報
                </button>
              </div>
            ) : page === 'applied' ? (
              <Applied
                chapter={chapter}
                p={p}
                gray={gray}
                toggle={() => filter(!gray)}
                change={update}
                done={mark}
                back={() => open(chapter)}
              />
            ) : (
              <div className="hue-result">
                <h2>{progress === 3 ? '三堂課全部完成' : '配色與可讀性通過'}</h2>
                <p>
                  {p.layout === 'ticket' ? '票券' : '導覽'}內文對比 {score(ratio(chapter, p))} : 1
                </p>
                <Chips colors={pair(chapter, p, true)} />
                <button className="hue-save" onClick={() => (saved ? go('book') : set(save(album, chapter)))}>
                  <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? '已收藏，開啟色票簿' : '收藏這組配色'}
                </button>
                <button className="hue-cta" onClick={() => (next < 0 ? home() : open(next))}>
                  {next < 0 ? '回到課綱' : '繼續學習　' + lessons[next].title}
                  <ArrowRight />
                </button>
                <div className="hue-options">
                  <button className="hue-back" onClick={() => open(chapter)}>
                    <ArrowLeft size={16} />
                    回到海報
                  </button>
                  <button className="hue-back" onClick={() => go('applied')}>
                    繼續調整
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      )}
      {removed && (
        <div className="hue-restore" role="status">
          已移除色票 #{removed.id}
          <button
            onClick={() => {
              set({ ...album, saves: [removed, ...saves].sort((a, b) => b.id - a.id) })
              remember(undefined)
            }}
          >
            復原
          </button>
        </div>
      )}
      {ask && (
        <Reset
          close={() => confirm(false)}
          reset={() => {
            set({ ...album, work: fresh().work })
            confirm(false)
            home()
          }}
        />
      )}
    </div>
  )
}
