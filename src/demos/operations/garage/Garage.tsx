import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ChevronDown, ClipboardList, RotateCcw, Search, Smartphone } from 'lucide-react'
import {
  byPlate,
  current,
  dispatch,
  fresh,
  fromId,
  load,
  serial,
  storage,
  vehicles,
  type Action,
  type Job,
  type Shop,
} from './orders'
import Intake from './Intake'
import { Estimate, Owner, Workshop } from './Service'
import { Bill, History } from './Bill'
import './garage.css'

const stages = ['接車', '估價', '車主確認', '維修覆核', '收款交車', '車歷']
const pages = ['intake', 'estimate', 'owner', 'work', 'bill', 'history'] as const
export type Page = (typeof pages)[number]
export type Scope = {
  s: Shop
  j: Job
  go: (page: Page, id?: number) => void
  apply: (action: Action) => boolean
}
export function nextPage(j: Job): Page {
  return !j.received
    ? 'intake'
    : j.delivered
      ? 'history'
      : j.billed
        ? 'bill'
        : !j.lines.length || j.draft.length
          ? 'estimate'
          : j.lines.some((l) => l.status === 'pending')
            ? 'owner'
            : j.lines.every((l) => ['done', 'rejected'].includes(l.status))
              ? 'bill'
              : 'work'
}
function Logo() {
  return (
    <svg viewBox="0 0 72 43" aria-hidden="true" fill="currentColor">
      <path d="M0 41 18 2h14L14 41zm21 0L39 2h14L35 41zm21 0L60 2h12L54 41z" />
    </svg>
  )
}
function SelectCar({ s, j, go, close }: Scope & { close: () => void }) {
  const [search, find] = useState('')
  const results = vehicles.flatMap((v, i) =>
    v.plate.replace('-', '').includes(search.trim().toUpperCase().replace('-', '')) ? [byPlate(s, i)[0]] : [],
  )
  return (
    <div className="la-select">
      <label>
        <Search size={18} />
        <input
          aria-label="查詢範例車牌"
          placeholder="輸入範例車牌末碼"
          value={search}
          maxLength={10}
          onChange={(e) => find(e.target.value)}
        />
      </label>
      {!results.length && <p>查無範例車輛，請試 0527 或 6813。</p>}
      {results.map((row) => {
        const v = vehicles[row.car]
        return (
          <button
            key={row.id}
            aria-pressed={j.id === row.id}
            onClick={() => {
              close()
              go(nextPage(row), row.id)
            }}
          >
            <img src={v.photos[1]} alt="" />
            <span>
              <b>{v.plate}</b>
              {v.name}
            </span>
            <strong>{current(row)}</strong>
          </button>
        )
      })}
      <button className="la-light" onClick={close}>
        關閉車輛清單
      </button>
    </div>
  )
}
export default function Garage() {
  const [m, set] = useState(load)
  const [params, nav] = useSearchParams()
  const loc = useLocation()
  const [error, warn] = useState('')
  const [lost, notice] = useState(false)
  const [cars, show] = useState(false)
  const [reset, ask] = useState(false)
  useEffect(() => {
    if (!cars) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [cars])
  const s = m.shop
  const j = fromId(s, Number(params.get('job'))) ?? byPlate(s, 0)[0]
  const car = vehicles[j.car]
  const view = params.get('view') as Page
  const page = !pages.includes(view) ? nextPage(j) : !j.received && view !== 'history' ? 'intake' : view
  function go(page: Page, id = j.id) {
    nav({ view: page, job: String(id) }, { state: loc.state })
  }
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
    warn('')
    show(false)
    ask(false)
  }, [loc.key])
  useEffect(() => {
    try {
      sessionStorage.setItem(storage, JSON.stringify(m.log))
      notice(false)
    } catch {
      notice(true)
    }
  }, [m])
  function apply(a: Action) {
    const next = dispatch(m, a)
    if (next === m) {
      warn('工單已更新或狀態不允許，請重新確認。')
      return false
    }
    set(next)
    warn('')
    return true
  }
  const scope = { s, j, go, apply }
  return (
    <div className="la-garage" data-page={page}>
      <header className="la-top">
        <button className="la-logo" onClick={() => go(nextPage(j))}>
          <Logo />
          路安車坊 <small>LUAN MOTOR</small>
        </button>
        <button className="la-menu" aria-expanded={cars} onClick={() => show(!cars)}>
          <Search size={17} />
          切換車輛
          <ChevronDown size={15} />
        </button>
        <button onClick={() => go('history')}>
          <ClipboardList size={16} />
          車歷
        </button>
        {cars && <SelectCar {...scope} close={() => show(false)} />}
      </header>
      <main>
        <div className="la-banner">
          <div>
            <button className="la-plate" onClick={() => show(!cars)}>
              {car.plate}
            </button>
            <div>
              <b>{car.name}</b>
              <small>
                {car.year}　{car.engine}
              </small>
            </div>
          </div>
          <div>
            <b>{current(j)}</b>
            <small>{serial(j.id)}</small>
          </div>
        </div>
        <nav aria-label="工單流程">
          {pages.slice(0, 5).map((p, i) => (
            <button
              key={p}
              aria-current={page === p ? 'page' : undefined}
              disabled={!j.received && i > 0}
              onClick={() => go(p)}
            >
              {p === 'owner' ? <Smartphone size={16} /> : <span>0{i + 1}</span>}
              {stages[i]}
            </button>
          ))}
        </nav>
        {lost && <p role="alert">分頁無法儲存，重新整理可能遺失最新進度。</p>}
        {error && <p role="alert">{error}</p>}
        <div className="la-stage" key={loc.key}>
          {page === 'intake' && <Intake {...scope} />}
          {page === 'estimate' && <Estimate {...scope} />}
          {page === 'owner' && <Owner {...scope} />}
          {page === 'work' && <Workshop {...scope} />}
          {page === 'bill' && <Bill {...scope} />}
          {page === 'history' && <History {...scope} />}
        </div>
      </main>
      <footer>
        <span>路安車坊　／　虛構車籍及帳款，僅供體驗</span>
        {reset ? (
          <div>
            清除所有工單？<button onClick={() => ask(false)}>保留</button>
            <button
              onClick={() => {
                set(fresh())
                go('intake', 1)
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
