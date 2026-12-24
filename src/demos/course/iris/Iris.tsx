import { useEffect, useRef, useState } from 'react'
import { Aperture, Images, RotateCcw } from 'lucide-react'
import { useLocation, useSearchParams } from 'react-router'
import { Camera } from './Camera'
import { Comparison, Course, Review, Roll } from './Gallery'
import {
  expose,
  load,
  makeBook,
  matching,
  retry,
  storageKey,
  tune,
  validLesson,
  type Exposure,
} from './course'
import { missions } from './optics'
import './iris.css'
import './school.css'

type Page = 'course' | 'camera' | 'review' | 'roll' | 'compare'
function Restart({ lesson, clear, close }: { lesson?: number; clear: () => void; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = modal.current
    if (dialog?.showModal) dialog.showModal()
    else dialog?.setAttribute('open', '')
  }, [])
  return (
    <dialog ref={modal} className="ir-confirm" aria-labelledby="ir-dialog-title" onClose={close}>
      <h2 id="ir-dialog-title">
        {lesson === undefined ? '清空全部進度' : '重做「' + missions[lesson].name + '」'}
      </h2>
      <p>
        {lesson === undefined
          ? '將刪除所有底片和通過紀錄，這個動作無法復原。'
          : '本課的設定、底片與通過紀錄將清除。其他課程不受影響。'}
      </p>
      <div>
        <button onClick={close}>保留紀錄</button>
        <button className="ir-main" onClick={clear}>
          {lesson === undefined ? '清空全課程' : '確認重做'}
        </button>
      </div>
    </dialog>
  )
}
export default function Iris() {
  const [book, setBook] = useState(load)
  const [local, localOnly] = useState(false)
  const [revision, refresh] = useState(0)
  const [dialog, ask] = useState<'one' | 'all'>()
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const lesson = Number(params.get('lesson')) - 1
  const x = book.roll.find((v) => v.id === Number(params.get('shot')))
  const y = x && matching(book, x).find((v) => v.id === Number(params.get('other')))
  const requested = params.get('view')
  const page: Page =
    requested === 'camera' && validLesson(lesson)
      ? 'camera'
      : requested === 'roll'
        ? 'roll'
        : requested === 'compare' && x && y
          ? 'compare'
          : (requested === 'review' || requested === 'compare') && x
            ? 'review'
            : requested === 'review' || requested === 'compare'
              ? 'roll'
              : 'course'
  function go(view: Page, values: Record<string, string> = {}) {
    navigate(view === 'course' ? {} : { view, ...values }, { state: location.state })
  }
  const open = (n: number) => go('camera', { lesson: String(n + 1) })
  const review = (v: Exposure) => go('review', { shot: String(v.id) })
  const compare = (x: Exposure, y: Exposure) => go('compare', { shot: String(x.id), other: String(y.id) })
  function again(x: Exposure) {
    setBook(tune(book, x.lesson, x.s))
    open(x.lesson)
  }
  function capture() {
    const next = expose(book, lesson)
    setBook(next)
    review(next.roll[0])
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(book))
      localOnly(false)
    } catch {
      localOnly(true)
    }
  }, [book])
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
    ask(undefined)
  }, [location.key])
  return (
    <div className="iris" data-view={page}>
      <div className="ir-wrap">
        <header>
          <h1>
            <Aperture /> Iris <small>入鏡</small>
          </h1>
          <button aria-current={page === 'course' ? 'page' : undefined} onClick={() => go('course')}>
            課綱
          </button>
          <button aria-current={page === 'roll' ? 'page' : undefined} onClick={() => go('roll')}>
            <Images />
            底片簿{book.roll.length > 0 && ' ' + book.roll.length}
          </button>
          <button aria-label="清空全部進度" title="清空全部進度" onClick={() => ask('all')}>
            <RotateCcw />
          </button>
        </header>
        {local && <p role="alert">目前只能暫存於本頁，重新整理後進度會清除。</p>}
        {page === 'course' && <Course book={book} open={open} review={review} />}
        {page === 'camera' && (
          <Camera
            key={lesson + '-' + revision}
            lesson={lesson}
            s={book.settings[lesson]}
            last={book.roll.find((v) => v.lesson === lesson)}
            reset={() => ask('one')}
            capture={capture}
            roll={() => go('roll')}
            change={(s) => setBook(tune(book, lesson, s))}
          />
        )}
        {page === 'review' && x && (
          <Review book={book} shot={x} open={open} again={again} compare={compare} />
        )}
        {page === 'roll' && <Roll book={book} open={open} review={review} compare={compare} />}
        {page === 'compare' && x && y && <Comparison left={x} right={y} review={review} again={again} />}
        {dialog && (
          <Restart
            lesson={dialog === 'one' ? lesson : undefined}
            close={() => ask(undefined)}
            clear={() => {
              if (dialog === 'one' && validLesson(lesson)) {
                setBook(retry(book, lesson))
                refresh((v) => v + 1)
              } else {
                setBook(makeBook())
                go('course')
              }
              ask(undefined)
            }}
          />
        )}
      </div>
    </div>
  )
}
