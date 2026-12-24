import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, ChevronRight, FastForward, RotateCcw } from 'lucide-react'
import {
  apply,
  format,
  holds,
  index,
  initial,
  key,
  load,
  ready,
  serial,
  spots,
  workers,
  type Change,
  type Command,
  type Issue,
  type State,
} from './docket'
import { Facts, Process, Summary } from './Record'
import { Photo } from './Evidence'
import { Plan } from './Plan'
import { List, Report } from './Report'
import './inspect.css'
type Role = 'lead' | 'crew'
type Page = 'plan' | 'record' | 'list' | 'report'
export type Scope = {
  s: State
  x: Issue
  role: Role
  save: (c: Change) => void
  go: (page: Page, id?: number, role?: Role) => void
}
function Project({ s, x, role, go }: Scope) {
  const pending = x.status === '待登記'
  return (
    <div className="pu-project">
      <Plan s={s} x={x} select={(id) => go('plan', id)} />
      <aside className="pu-card" key={x.id}>
        <Summary x={x} s={s} />
        <button
          className="pu-jump"
          onClick={() => go('record')}
          aria-label={
            (x.last ? '第 ' + x.round + ' 次回報' : '現場首驗') + '，查看' + spots[x.id].location + '照片'
          }
        >
          <Photo x={x} picture={x.last} point={x.last ? undefined : x.point} />
          <small>{x.last ? '第 ' + x.round + ' 次回報' : '現場首驗'}</small>
        </button>
        {pending ? <p>已記錄現場照片，請由監造標註位置、設定責任工班與改善期限。</p> : <Facts x={x} />}
        <button className="pu-primary" onClick={() => go('record')}>
          {pending
            ? '開立缺失單'
            : x.status === '已通過'
              ? '檢視複驗紀錄'
              : role === 'crew'
                ? '工班處理'
                : x.status === '待複驗'
                  ? '比對照片與複驗'
                  : '查看缺失單'}
          <ArrowRight size={18} />
        </button>
        {!pending && x.status !== '已通過' && x.status !== '待複驗' && role === 'lead' && (
          <button className="pu-more" onClick={() => go('record', x.id, 'crew')}>
            切換工班{x.status === '待接單' ? '接單' : '回報'}
            <ChevronRight size={16} />
          </button>
        )}
      </aside>
    </div>
  )
}

export default function Inspect() {
  const [params, set] = useSearchParams()
  const [data, store] = useState(load)
  const [offline, warn] = useState(false)
  const [reset, ask] = useState(false)
  const node = useRef<HTMLDivElement>(null)
  const s = data.state
  const q = params.get('view')
  const page: Page = q === 'record' || q === 'list' || q === 'report' ? q : 'plan'
  const id = Number(params.get('point')) - 1
  const x = s.items[index(id) ? id : 0]
  const role: Role = params.get('role') === 'crew' ? 'crew' : 'lead'
  function write(state: State, log: Command[]) {
    store({ state, log })
    try {
      sessionStorage.setItem(key, JSON.stringify(log))
    } catch {
      warn(true)
    }
  }
  function dispatch(a: Command) {
    const next = apply(s, a)
    if (next !== s) write(next, [...data.log, a])
  }
  const go: Scope['go'] = (view, item = x.id, who = role) => {
    ask(false)
    set({ view, point: String(item + 1), role: who })
  }
  const save = (c: Change) => {
    if ((role === 'crew') !== (c.type === 'take' || c.type === 'finish')) return
    dispatch({ ...c, id: x.id, version: x.events.length })
  }
  useLayoutEffect(() => {
    const top = document.querySelector('.demo-return')?.getBoundingClientRect().bottom ?? 0
    const n = node.current
    if (n && n.getBoundingClientRect().top < top) n.scrollIntoView?.({ block: 'start' })
  }, [page, x.id, role, x.events.length])
  const scope = { s, x, role, save, go }
  const block = holds(s.items)
  const can = ready(s.items)
  return (
    <div className="punch" ref={node}>
      <header>
        <div className="pu-wrap pu-top">
          <div className="pu-brand">
            <svg viewBox="0 0 38 34" aria-hidden="true">
              <path d="M2 33V2h33v14H18v17H2Z" fill="none" stroke="currentColor" strokeWidth="4" />
              <circle cx="29" cy="27" r="6" fill="#c64120" />
            </svg>
            築點驗收
          </div>
          <nav aria-label="查驗工具">
            {(['plan', 'list', 'report'] as const).map((v, i) => (
              <button
                key={v}
                aria-current={page === v || (page === 'record' && v === 'list') ? 'page' : undefined}
                onClick={() => go(v)}
              >
                {['平面查驗', '缺失清冊', '交屋報告'][i]}
              </button>
            ))}
          </nav>
          <div className="pu-pair">
            <button aria-pressed={role === 'lead'} onClick={() => go(page, x.id, 'lead')}>
              監造
            </button>
            <button aria-pressed={role === 'crew'} onClick={() => go(page, x.id, 'crew')}>
              工班
            </button>
          </div>
        </div>
      </header>
      <div className="pu-wrap">
        <div className="pu-banner">
          <div>
            <h1>青澄寓　7F</h1>
            <small>
              2026.{format(s.day).replace('/', '.')} ／ {role === 'lead' ? '監造・周主任' : '工班協作'}
            </small>
          </div>
          <button
            className="pu-gate"
            data-tone={can ? 'ok' : block ? 'stop' : 'open'}
            onClick={() => go('report')}
          >
            <strong>
              {s.closed ? '已交屋' : can ? '可交屋' : block ? '阻擋交屋 ' + block + ' 項' : '尚未驗畢'}
            </strong>
            <span>
              已通過 {s.items.filter((t) => t.status === '已通過').length} / {spots.length}
            </span>
            <ChevronRight size={18} />
          </button>
        </div>
        {offline && <p role="alert">瀏覽器無法儲存，重新整理後將不保留進度。</p>}
        <div key={page === 'plan' ? 'plan' : role + '-' + x.id + '-' + x.events.length + '-' + page}>
          {page === 'plan' ? (
            <Project {...scope} />
          ) : page === 'list' ? (
            <List {...scope} />
          ) : page === 'report' ? (
            <Report {...scope} handover={() => role === 'lead' && dispatch({ type: 'handover' })} />
          ) : (
            <>
              <div className="pu-back">
                <button onClick={() => go('plan')}>
                  <ArrowLeft size={16} />
                  返回平面圖
                </button>
                <span>{role === 'crew' && x.status !== '待登記' ? workers[x.trade] : serial(x.id)}</span>
              </div>
              <Process {...scope} />
            </>
          )}
        </div>
        <footer>
          <p>虛構住宅查驗示範，資料僅在本機使用。</p>
          <button disabled={s.closed || s.day >= 31} onClick={() => dispatch({ type: 'advance' })}>
            <FastForward size={16} />
            模擬過一天
          </button>
          {reset ? (
            <span>
              清除查驗紀錄？<button onClick={() => ask(false)}>取消</button>
              <button
                onClick={() => {
                  write(initial(), [])
                  go('plan', 0, 'lead')
                }}
              >
                確認重設
              </button>
            </span>
          ) : (
            <button onClick={() => ask(true)}>
              <RotateCcw size={16} />
              重設示範
            </button>
          )}
        </footer>
      </div>
    </div>
  )
}
