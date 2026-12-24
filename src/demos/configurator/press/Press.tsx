import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { RotateCcw } from 'lucide-react'
import { change, fresh, load, storeKey, type Studio, type Action } from './studio'
import Stage, { type StageControl } from './Stage'
import { Options } from './Options'
import { Proofing, Quote } from './Review'
import './press.css'
type Page = 'desk' | 'quote' | 'proof'
export type Scope = {
  s: Studio
  previewError: boolean
  lookAt: (face?: number) => void
  act: (action: Action) => boolean
  go: (view: Page, version?: number, tab?: number) => void
}
function Mark() {
  return (
    <div className="prx-mark">
      <svg viewBox="0 0 42 38" aria-hidden="true">
        <g fill="currentColor">
          <path d="M0 0h15l12 19L15 38H0l12-19Z" />
          <path d="M18 0h12l12 19-12 19H18l12-19Z" />
        </g>
      </svg>
      <b>摺作製盒</b>
      <strong>PRESS</strong>
    </div>
  )
}
export default function Press() {
  const [params, set] = useSearchParams()
  const [s, write] = useState(load)
  const viewer = useRef<StageControl>(null)
  const [previewError, fail] = useState(false)
  const lookAt = (face?: number) => viewer.current?.lookAt(face)
  const [tab, select] = useState(0)
  const [reset, ask] = useState(false)
  const [offline, warn] = useState(false)
  const node = useRef<HTMLDivElement>(null)
  const view = params.get('view')
  const page: Page = view === 'proof' || view === 'quote' ? view : 'desk'
  const p = s.proofs[Number(params.get('version')) - 1] ?? s.proofs.at(-1)
  const v = page === 'proof' && p ? p.sample : s.draft
  const go: Scope['go'] = (view, version, nextTab) => {
    if (nextTab !== undefined) select(nextTab)
    ask(false)
    set({ view, ...(version ? { version: String(version) } : {}) })
  }
  function store(next: Studio) {
    write(next)
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(next))
    } catch {
      warn(true)
    }
  }
  const act: Scope['act'] = (a) => {
    const next = change(s, a)
    if (next === s) return false
    store(next)
    return true
  }
  useLayoutEffect(() => {
    const el = node.current
    const bar = document.querySelector('.demo-return')?.getBoundingClientRect().bottom ?? 0
    if (el && el.getBoundingClientRect().top < bar) el.scrollIntoView?.({ block: 'start' })
  }, [page, p?.version, p?.status])
  const scope = { s, go, act, previewError, lookAt }
  return (
    <div className="press" ref={node}>
      <header>
        <Mark />
        <nav>
          {(['desk', 'quote', 'proof'] as const).map((k, i) => (
            <button key={k} aria-current={k === page ? 'page' : undefined} onClick={() => go(k)}>
              {['編輯室', '估價', '校樣室'][i]}
              {i === 2 && s.proofs.length > 0 && <small>{s.proofs.length}</small>}
            </button>
          ))}
        </nav>
      </header>
      <div className="prx-work">
        <Stage ref={viewer} v={v} previewError={previewError} fail={fail} />
        <div className="prx-desk">
          {page === 'desk' ? (
            <Options {...scope} tab={tab} select={select} />
          ) : page === 'quote' ? (
            <Quote {...scope} />
          ) : (
            <Proofing key={p?.version} {...scope} p={p} />
          )}
          {previewError && <p role="alert">圖片載入失敗，請在預覽區重新載入後再送校或核可。</p>}
          {offline && <p role="alert">無法儲存進度，重整後會恢復範例。</p>}
        </div>
      </div>
      <footer>
        <span>紙盒打樣示範　／　螢幕 RGB 預覽・未送印</span>
        {reset ? (
          <div>
            清除所有版本？<button onClick={() => ask(false)}>保留</button>
            <button
              onClick={() => {
                store(fresh())
                lookAt()
                go('desk', undefined, 0)
              }}
            >
              確認重設
            </button>
          </div>
        ) : (
          <button onClick={() => ask(true)}>
            <RotateCcw size={15} />
            重設示範
          </button>
        )}
      </footer>
    </div>
  )
}
