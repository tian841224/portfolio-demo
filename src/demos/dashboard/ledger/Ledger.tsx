import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import { RotateCcw } from 'lucide-react'
import { apply, today } from './model'
import { cache, load } from './seed'
import { Mark, sections, type Sheet, type Target, type View, type Workspace } from './kit'
import { SheetForm } from './Sheet'
import { Clients, Orders, Pipeline, rows } from './Sales'
import { Quotations } from './Quote'
import Forecast from './Forecast'
import './ledger.css'

function initial() {
  try {
    return load(sessionStorage.getItem(cache))
  } catch {
    return load(null)
  }
}
function search(values: Record<string, string | number | undefined>) {
  const url = new URLSearchParams()
  for (const [k, v] of Object.entries(values)) if (v !== '' && v !== undefined) url.set(k, String(v))
  return url
}
export default function Ledger() {
  const [saved, save] = useState(initial)
  const [message, warn] = useState(saved.invalid ? '展示紀錄不完整，已還原範例。' : '')
  const day = today()
  const current = useRef(saved)
  const [url, navigate] = useSearchParams()
  const [optimistic, setParams] = useState<URLSearchParams>()
  const location = useLocation()
  const nav = useNavigationType()
  const params = optimistic || url
  const section = params.get('view') || 'deals'
  const view: View =
    Object.hasOwn(sections, section) || section === 'review' ? (section as View) : 'deals'
  const [sheet, modal] = useState<Sheet>()
  const [error, alert] = useState('')
  const data = saved.studio
  const deal = data.deals.find((d) => d.id === params.get('id'))
  const show = (s?: Sheet) => {
    modal(s)
    alert('')
  }
  const wrap = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // Back can return to the already rendered key before the router's transition commits.
    // Discard local navigation even if the route key never changed between renders.
    const restore = () => {
      setParams(undefined)
      modal(undefined)
      alert('')
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  useLayoutEffect(() => {
    if (nav === 'POP' || url.toString() === optimistic?.toString()) setParams(undefined)
    if (nav === 'POP') show()
  }, [location.key])
  useLayoutEffect(() => {
    wrap.current?.scrollTo?.(0, 0)
    document.documentElement.scrollTop = 0
  }, [view, params.get('id'), params.get('rev'), view === 'quotes' && deal?.quotes.at(-1)?.sent])
  function visit(next: URLSearchParams, replace = false) {
    show()
    if (params.toString() === next.toString()) return
    setParams(next)
    navigate(next, { state: location.state, replace })
  }
  const go = (target: Target) => visit(search(target))
  const patch = (changes: Record<string, string>, replace = false) =>
    visit(search({ ...Object.fromEntries(params), ...changes }), replace)
  function persist(state: typeof saved) {
    current.current = state
    save(state)
    try {
      sessionStorage.setItem(cache, JSON.stringify(state.log))
      warn('')
    } catch {
      warn('無法儲存。此頁仍可操作，重整將無法保留變更。')
    }
  }
  function reset() {
    persist(load(null))
    visit(search({ view: 'deals' }), true)
  }
  const run: Workspace['run'] = (action, done) => {
    if (current.current !== saved) return
    try {
      const date = today()
      const studio = apply(data, action, date)
      persist({
        studio,
        log: { anchor: saved.log.anchor, events: [...saved.log.events, { action, day: date }] },
        invalid: false,
      })
      show()
      const next = done?.(studio)
      if (next) go(next)
    } catch (e) {
      alert(e instanceof Error ? e.message : '資料有誤，請重新確認。')
    }
  }
  const w: Workspace = {
    day,
    data,
    deal,
    params,
    view,
    patch,
    go,
    show,
    run,
    error,
    sheet,
    query: params.get('q') || '',
  }
  return (
    <div className="ld-root" ref={wrap}>
      {view !== 'review' && (
        <header className="ld-mast">
          <Mark />
          <nav aria-label="業務功能">
            {Object.entries(sections).map(([id, v]) => (
              <button
                key={id}
                aria-current={view === id ? 'page' : undefined}
                onClick={() => go({ view: id as View })}
              >
                {v}
              </button>
            ))}
          </nav>
          <small>工作室展示版</small>
          <button className="ld-reset" onClick={() => show({ type: 'reset' })}>
            <RotateCcw size={15} />
            重設
          </button>
        </header>
      )}
      {message && (
        <div className="ld-alert" role="status">
          {message}
        </div>
      )}
      {error && !sheet && (
        <div className="ld-alert" role="alert">
          {error}
        </div>
      )}
      {view === 'deals' ? (
        <Pipeline w={w} />
      ) : view === 'clients' ? (
        <Clients w={w} />
      ) : view === 'orders' ? (
        <Orders w={w} />
      ) : view === 'forecast' ? (
        <Forecast w={w} />
      ) : (
        <Quotations w={w} />
      )}
      {sheet && <SheetForm w={{ ...w, deal: deal || rows(w)[0] }} reset={reset} />}
    </div>
  )
}
