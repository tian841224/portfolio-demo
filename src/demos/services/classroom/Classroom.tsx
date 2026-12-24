import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronDown, RotateCcw, FastForward } from 'lucide-react'
import {
  apply,
  initial,
  latest,
  load,
  mine,
  names,
  notice,
  key,
  weekdays,
  isDay,
  seat,
  type State,
  type Command,
} from './register'
import { Journal, Roll, Tasks } from './Journal'
import { Notes, Read, Manage, Compose, Stats } from './Notes'
import Leave from './Leave'
import './classroom.css'

const family = ['journal', 'notes', 'leave'] as const
const teacher = ['roll', 'review', 'tasks', 'manage'] as const
const extra = ['reply', 'compose', 'stats'] as const
type Page = (typeof family)[number] | (typeof teacher)[number] | (typeof extra)[number]
const titles = {
  journal: '每日聯絡簿',
  notes: '活動回條',
  leave: '請假',
  roll: '點名簿',
  review: '假單審核',
  tasks: '作業與簽閱',
  manage: '通知與回條',
}
type Move = { student?: number; day?: number; id?: number }
export type Scope = {
  s: State
  student: number
  day: number
  go: (page: Page, where?: Move) => void
  act: (a: Command) => boolean
}
function Logo() {
  return (
    <div className="ac-brand">
      <svg viewBox="0 0 42 47" fill="currentColor" aria-hidden="true">
        <path d="M3 21a18 13 0 0136 0zm3 3h30c0 15-12 16-15 21-3-5-15-6-15-21" />
        <path d="M21 10C21 4 25 1 32 1c-1 6-5 8-11 9M19 10c-5 0-10-2-10-7 6 0 9 3 10 7" fill="#d46632" />
        <path d="M12 28q0 4 5 7" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
      橡果國小
    </div>
  )
}
function Classroom() {
  const [params, set] = useSearchParams()
  const [data, store] = useState(load)
  const [erase, ask] = useState(false)
  const [offline, fallback] = useState(false)
  const pageStart = useRef<HTMLDivElement>(null)
  const { state: s } = data
  const q = params.get('view') as Page
  const page = [...family, ...teacher, ...extra].includes(q) ? q : 'journal'
  const teacherView = ![...family, 'reply'].includes(page)
  const id = Number(params.get('id'))
  const current = notice(s, id)
  const sd = Number(params.get('day'))
  const day = isDay(sd) ? sd : 0
  const child = Number(params.get('child'))
  const student = mine.includes(child) ? child : mine[0]
  const active = page === 'reply' ? 'notes' : page === 'compose' || page === 'stats' ? 'manage' : page
  const go: Scope['go'] = (view, m = {}) => {
    const next = {
      view,
      day: String(m.day ?? day),
      child: String(m.student ?? student),
      ...(m.id ? { id: String(m.id) } : {}),
    }
    ask(false)
    set(next)
  }
  function write(d: typeof data) {
    store(d)
    try {
      sessionStorage.setItem(key, JSON.stringify(d.log))
    } catch {
      fallback(true)
    }
  }
  function act(a: Command) {
    const state = apply(s, a)
    if (state === s) return false
    write({ state, log: [...data.log, a] })
    return true
  }
  const scope = { s, student, day, go, act }
  // A direct link also counts as reading the current version. Previewing the
  // notice headline in the journal and browsing teacher reports never does.
  const read = !!current?.read.includes(student)
  useEffect(() => {
    if (page === 'reply' && current && !read)
      act({ type: 'read', id: current.id, version: current.version, student })
  }, [page, student, current?.id, current?.version, read])
  useEffect(() => {
    const node = pageStart.current
    const top = document.querySelector('.demo-return')?.getBoundingClientRect().bottom ?? 0
    if (node && node.getBoundingClientRect().top < top) node.scrollIntoView?.({ block: 'start' })
  }, [page, student, day, id])
  const pending = latest(s).filter(
    (n) => n.due >= s.clock && !n.answers.some((v) => v.student === student),
  ).length
  const count = s.leave.filter((l) => l.status === '待核准').length
  const tabs = teacherView ? teacher : family
  const dest = teacherView
    ? active === 'review'
      ? 'leave'
      : active === 'manage'
        ? 'notes'
        : 'journal'
    : active === 'leave'
      ? 'review'
      : active === 'notes'
        ? 'manage'
        : 'roll'
  const showDay = ['journal', 'roll', 'tasks'].includes(page)
  return (
    <div className="acorn" ref={pageStart}>
      <header>
        <div className="ac-limits ac-top">
          <Logo />
          <div className="ac-roles">
            <button aria-pressed={!teacherView} onClick={() => go(teacherView ? dest : 'journal')}>
              家長
            </button>
            <button aria-pressed={teacherView} onClick={() => go(teacherView ? 'roll' : dest)}>
              導師
            </button>
          </div>
          {teacherView ? (
            <strong>陳老師</strong>
          ) : (
            <label className="ac-child">
              <select
                aria-label="切換孩子"
                value={student}
                onChange={(e) => go(page, { student: +e.target.value, id })}
              >
                {mine.map((n) => (
                  <option key={n} value={n}>
                    {seat(n)}　{names[n]}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          )}
        </div>
      </header>
      <div className="ac-limits">
        <nav aria-label={teacherView ? '導師工作' : '家長功能'}>
          <b>三年二班</b>
          {tabs.map((t) => (
            <button key={t} aria-current={active === t ? 'page' : undefined} onClick={() => go(t)}>
              {titles[t]}
              {t === 'review' && count > 0 && <sup>{count}</sup>}
              {t === 'notes' && pending > 0 && <sup>{pending}</sup>}
            </button>
          ))}
        </nav>
        {offline && <p role="alert">無法使用本機儲存空間，重整後將不保留進度。</p>}
        {showDay && (
          <div className="ac-week">
            <b>2026 年 9 月</b>
            {weekdays.map((w, i) => (
              <button
                key={w}
                aria-pressed={i === day}
                aria-label={'週' + w + ' ' + (14 + i) + ' 日，9 月'}
                onClick={() => go(page, { day: i })}
              >
                <span>週{w}</span> {14 + i}
              </button>
            ))}
          </div>
        )}
        <div
          className={'ac-content' + (showDay ? '' : ' ac-standalone')}
          key={[page, student, day, id].join('-')}
        >
          {page === 'journal' ? (
            <Journal {...scope} />
          ) : page === 'roll' ? (
            <Roll {...scope} />
          ) : page === 'tasks' ? (
            <Tasks {...scope} />
          ) : page === 'leave' || page === 'review' ? (
            <Leave {...scope} teacher={teacherView} />
          ) : page === 'manage' ? (
            <Manage {...scope} />
          ) : page === 'compose' ? (
            <Compose {...scope} original={current} invalid={!!id && !current} />
          ) : page === 'stats' && current ? (
            <Stats {...scope} item={current} />
          ) : page === 'reply' && current ? (
            <Read {...scope} item={current} />
          ) : teacherView ? (
            <Manage {...scope} />
          ) : (
            <Notes {...scope} />
          )}
        </div>
        <footer>
          <span>
            示範日期　9/{s.clock + 14}　{weekdays[s.clock] ? '週' + weekdays[s.clock] : '週六'}
          </span>
          <button onClick={() => act({ type: 'advance' })} disabled={s.clock >= 5}>
            <FastForward size={15} /> 模擬過一天
          </button>
          {erase ? (
            <div className="ac-actions">
              清除本週示範紀錄？<button onClick={() => ask(false)}>保留</button>
              <button
                onClick={() => {
                  write({ state: initial(), log: [] })
                  go('journal', { student: mine[0], day: 0 })
                }}
              >
                確認重設
              </button>
            </div>
          ) : (
            <button onClick={() => ask(true)}>
              <RotateCcw size={16} /> 重設示範
            </button>
          )}
          <p>本頁使用虛構班級及資料。請勿輸入個資，所有簽閱、請假和回條僅保留在本分頁。</p>
        </footer>
      </div>
    </div>
  )
}
export default Classroom
