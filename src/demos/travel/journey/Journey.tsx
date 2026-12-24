import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { CloudRain, Sun, Undo2, RotateCcw, X } from 'lucide-react'
import {
  alternatives,
  change,
  dates,
  decode,
  encode,
  initial,
  type Action,
  type Plan,
} from './itinerary'
import { Accounting, Planner, Print, Walk, type View } from './Pages'
import Editor, { type Dialog } from './Editor'
import './journey.css'

export const storageKey = 'chiayi.walks.v2'
function fromShare(code: string | null) {
  if (!code) return
  try {
    return decode(code)
  } catch {
    return
  }
}
function read() {
  try {
    return sessionStorage.getItem(storageKey) ?? ''
  } catch {
    return null
  }
}
function load() {
  const revision = read()
  let plan = initial(),
    history: string[] = [],
    error = ''
  if (revision)
    try {
      const entries = JSON.parse(revision)
      if (!Array.isArray(entries) || entries.length > 31) throw new Error()
      const list = entries.map((item) => decode(item))
      plan = list.at(-1) ?? initial()
      history = entries.slice(0, -1)
    } catch {
      error = '上一次的路書不能讀取，已載入範例。'
    }
  return { plan, history, error, revision }
}
function Logo() {
  return (
    <div className="jc-logo">
      <svg aria-hidden viewBox="0 0 46 46" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="23" cy="23" r="21" />
        <path d="M6 31h34M10 35h26M9 20l10-9 8 7h10l4 5H7zM12 23v8m7-8v8m7-8v8m7-8v8M30 15V6l5 5H30" />
      </svg>
      <b>嘉義散冊</b>
      <small>
        CHIAYI
        <br />
        WALKS
      </small>
    </div>
  )
}
const views = { plan: '雙日行程', walk: '出發手冊', cost: '旅費與分享' }
export default function Journey() {
  const [data, set] = useState(load)
  const [alert, warn] = useState(data.error)
  const [dialog, show] = useState<Dialog>()
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const code = params.get('book')
  const shared = fromShare(code)
  const plan = shared ?? data.plan
  const view = (Object.keys(views) as View[]).find((v) => params.get('view') === v) ?? 'plan'
  const day = params.get('day') === '2' ? 1 : 0
  const id = params.has('stop') ? Number(params.get('stop')) : -1
  const d = plan.days[day]
  const rain = d.visits.slice(d.done).filter((v) => v.id in alternatives)
  const wet = rain.length > 0 && rain.every((v) => v.wet)
  const link =
    window.location.href.split('#')[0] +
    '#' +
    location.pathname +
    '?' +
    new URLSearchParams({ book: encode(plan) })
  useEffect(() => {
    function close() {
      show(undefined)
      warn('')
    }
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [])
  function go(v: View, n = day, selected?: number, replace = false) {
    const path: Record<string, string> = { view: v, day: String(n + 1) }
    if (selected !== undefined) path.stop = String(selected)
    navigate(path, { state: location.state, replace })
    show(undefined)
    warn('')
    if (!replace) document.documentElement.scrollTop = 0
  }
  function store(next: Plan, history: string[], n = day, focus?: number, v = view) {
    show(undefined)
    if (read() !== data.revision) {
      set(load())
      warn('另一份路書剛更新，請核對後再調整。')
      return
    }
    let revision = data.revision,
      error = ''
    try {
      const raw = JSON.stringify([...history, encode(next)])
      sessionStorage.setItem(storageKey, raw)
      revision = raw
    } catch {
      error = '目前只能保留在畫面中，重新整理將遺失異動。'
    }
    set({ plan: next, history, error, revision })
    go(v, n, focus, true)
    warn(error)
    if (day !== n || v === 'walk') document.documentElement.scrollTop = 0
  }
  function save(a: Action) {
    try {
      const next = change(plan, a)
      store(
        next,
        [...data.history, encode(plan)].slice(-30),
        a.kind === 'visit' ? a.to : a.kind === 'restore' ? a.day : day,
        a.kind === 'visit' ? a.v.id : a.kind === 'restore' ? a.id : undefined,
      )
    } catch (e) {
      show(undefined)
      warn(e instanceof Error ? e.message : '請核對行程。')
      document.documentElement.scrollTop = 0
    }
  }
  function undo() {
    const prev = data.history.at(-1)
    if (prev) store(decode(prev), data.history.slice(0, -1))
  }
  const props = { plan, day, id, save, go, show }
  return (
    <div className="jc">
      <div className="jc-shell">
        <header className="jc-header">
          <Logo />
          {code === null && (
            <nav aria-label="路書頁面">
              {(Object.keys(views) as View[]).map((v) => (
                <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>
                  {views[v]}
                </button>
              ))}
            </nav>
          )}
          <div className="jc-history">
            {code !== null ? (
              <button onClick={() => go('plan', 0)}>回我的路書</button>
            ) : (
              <>
                <button
                  aria-label="復原上一步"
                  title="復原上一步"
                  onClick={undo}
                  disabled={!data.history.length}
                >
                  <Undo2 size={18} />
                  <span>復原</span>
                </button>
                <button aria-label="重設行程" title="重設行程" onClick={() => show({ kind: 'reset' })}>
                  <RotateCcw size={17} />
                  <span>重設</span>
                </button>
              </>
            )}
          </div>
        </header>
        {alert && (
          <div role="alert">
            {alert}
            <button aria-label="關閉通知" onClick={() => warn('')}>
              <X size={17} />
            </button>
          </div>
        )}
        <main>
          {code !== null && !shared ? (
            <div className="jc-finished">
              <h1>分享的路書無法開啟</h1>
              <p>請確認網址是否完整，原行程仍保留在本分頁。</p>
              <button className="jc-submit" onClick={() => go('plan', 0)}>
                開啟原行程
              </button>
            </div>
          ) : view === 'cost' || shared ? (
            <Accounting
              key={plan.room + '-' + String(!!shared)}
              plan={plan}
              save={save}
              link={link}
              shared={!!shared}
              show={show}
            />
          ) : (
            <>
              <div className="jc-days">
                <div className="jc-daytabs">
                  {dates.map((date, i) => (
                    <button key={i} aria-pressed={i === day} onClick={() => go(view, i)}>
                      <b>DAY 0{i + 1}</b>
                      <span>{date}</span>
                    </button>
                  ))}
                </div>
                <div className="jc-options">
                  {plan.spare.length > 0 && (
                    <button className="jc-spare" onClick={() => show({ kind: 'spare' })}>
                      備選 {plan.spare.length}
                    </button>
                  )}
                  {rain.length > 0 && (
                    <button className="jc-weather" onClick={() => show({ kind: 'rain', wet: !wet })}>
                      {wet ? <Sun size={17} /> : <CloudRain size={17} />}
                      {plan.spare.length ? (wet ? '還原' : '雨備') : wet ? '天晴還原' : '雨天備案'}
                    </button>
                  )}
                </div>
              </div>
              {view === 'walk' ? <Walk {...props} /> : <Planner {...props} />}
            </>
          )}
        </main>
        <footer>2026 嘉義市　／　開放時段、照片、店家與單人旅費皆為行程示範。實際請依現場公告。</footer>
      </div>
      {dialog && (
        <Editor
          {...{ dialog, plan, day, save }}
          close={() => show(undefined)}
          reset={(useShared) =>
            store(useShared && shared ? shared : initial(), [], 0, undefined, 'plan')
          }
        />
      )}
      <Print plan={plan} />
    </div>
  )
}
