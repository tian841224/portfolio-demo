import { Monitor, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  fresh,
  family,
  upcoming,
  load,
  personal,
  run,
  sessions,
  storageKey,
  ticket,
  valid,
  type Action,
  type State,
} from './clinic'
import { Calendar, Register, Visits, Pass } from './Patient'
import { Desk, Board } from './Queue'
import './clinic.css'

type View = 'calendar' | 'register' | 'visits' | 'pass' | 'board' | 'desk'
type Target = { slot?: number; id?: number; doctor?: number; day?: number; person?: number }
export type Props = {
  state: State
  go: (view: View, target?: Target, replace?: boolean) => void
  apply: (action: Action) => number
}
const pages: View[] = ['calendar', 'register', 'visits', 'pass', 'board', 'desk']
export function Mark() {
  return (
    <svg viewBox="0 0 56 56" fill="currentColor" aria-hidden="true">
      <circle cx="28" cy="14.5" r="11" fill="#eeab42" />
      <path d="M4 12Q3 38 27 39Q29 15 4 12M52 12Q53 38 29 39Q27 15 52 12M7 36Q10 54 28 54Q46 54 49 36Q28 50 7 36" />
    </svg>
  )
}
export default function Clinic() {
  const [model, set] = useState(load)
  const { state } = model
  const [failed, notice] = useState(false)
  const [error, warn] = useState('')
  const [clearing, reset] = useState(false)
  const [params, nav] = useSearchParams()
  const loc = useLocation()
  const id = Number(params.get('id'))
  const visit = ticket(state, id)
  const personalVisit = visit && visit.person !== null ? visit : undefined
  const slot = Number(params.get('slot'))
  const s = sessions[valid(slot, sessions.length) ? slot : 0]
  const requested = params.get('view') as View
  const view: View = !pages.includes(requested)
    ? 'calendar'
    : requested === 'pass' && !personalVisit
      ? 'visits'
      : requested === 'register' && (!params.has('slot') || !valid(slot, sessions.length))
        ? 'calendar'
        : requested
  function go(view: View, target: Target = {}, replace = false) {
    const q: Record<string, string> = { view }
    for (const [key, value] of Object.entries(target)) if (value !== undefined) q[key] = String(value)
    nav(q, { state: loc.state, replace })
  }
  useEffect(() => {
    warn('')
    reset(false)
  }, [loc.key])
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [view, id])
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(model.actions))
      notice(false)
    } catch {
      notice(true)
    }
  }, [model])
  function apply(a: Action) {
    const next = run(state, a)
    if (next === state) {
      warn('診次或號碼狀態有變，請重新確認。')
      return 0
    }
    set({ state: next, actions: [...model.actions, a] })
    warn('')
    return a.type === 'book' && a.prior ? a.prior : next.visits.length
  }
  const scope = { state, go, apply }
  const activeKey = view === 'register' ? 'calendar' : view === 'pass' ? 'visits' : view
  const recent = personal(state)
  const raw = params.has('person') ? Number(params.get('person')) : -1
  const person = valid(raw, family.length) ? raw : undefined
  const next = upcoming(state, person)
  const context =
    view === 'pass'
      ? personalVisit!.slot
      : view === 'desk' || view === 'board' || view === 'register'
        ? s.id
        : (personalVisit?.slot ?? next?.slot ?? 0)
  const navButton = (v: View, title: string) => (
    <button
      aria-current={activeKey === v ? 'page' : undefined}
      onClick={() => go(v, v === 'desk' || v === 'board' ? { slot: context } : {})}
    >
      {v === 'desk' && <Monitor size={16} />}
      {title}
      {view !== 'board' && v === 'visits' && recent.length > 0 && <span>{recent.length}</span>}
    </button>
  )
  const changing = params.has('id')
  return (
    <div className="hq-clinic" data-view={view}>
      <header className="hq-head">
        <button
          className="hq-brand"
          aria-label="禾晴門診 HEQING CLINIC 首頁"
          onClick={() => go('calendar')}
        >
          <Mark />
          <span>
            禾晴門診<small>HEQING CLINIC</small>
          </span>
        </button>
        <nav aria-label="門診服務">
          {navButton('calendar', '網路掛號')}
          {navButton('visits', '我的掛號')}
          {navButton('board', '候診看板')}
        </nav>
        {navButton('desk', '櫃檯作業')}
      </header>
      {failed && <p role="alert">此分頁無法保存紀錄，重新整理可能遺失進度。</p>}
      {error && <p role="alert">{error}</p>}
      <main>
        {view === 'calendar' && (
          <Calendar
            {...scope}
            day={Number(params.get('day'))}
            nextVisit={next}
            person={person}
            doctor={params.has('doctor') ? Number(params.get('doctor')) : -1}
            prior={changing ? id : undefined}
          />
        )}
        {view === 'register' && (
          <Register
            selected={person}
            key={loc.key}
            {...scope}
            s={s}
            prior={changing ? id : undefined}
          />
        )}
        {view === 'visits' && <Visits {...scope} selected={person} />}
        {view === 'pass' && personalVisit && <Pass key={loc.key} {...scope} visit={personalVisit} />}
        {view === 'desk' && (
          <Desk
            key={s.id}
            {...scope}
            s={s}
            focus={personalVisit?.slot === s.id ? personalVisit : undefined}
          />
        )}
        {view === 'board' && <Board key={s.id} {...scope} s={s} />}
      </main>
      <footer>
        <span>禾晴門診　／　虛構診所與身分，僅供流程體驗</span>
        {clearing ? (
          <div>
            清除所有掛號與進度？<button onClick={() => reset(false)}>保留</button>
            <button
              onClick={() => {
                set(fresh())
                go('calendar', {}, true)
                reset(false)
              }}
            >
              確認重設
            </button>
          </div>
        ) : (
          <button onClick={() => reset(true)}>
            <RotateCcw size={14} />
            重設示範
          </button>
        )}
      </footer>
    </div>
  )
}
