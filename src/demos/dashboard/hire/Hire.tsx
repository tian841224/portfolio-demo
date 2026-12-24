import { useState, useRef, useEffect, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ArrowLeftRight, RotateCcw, X } from 'lucide-react'
import {
  apply,
  start,
  file,
  opening,
  profile,
  openings,
  jobFiles,
  stageText,
  type Action,
  type State,
} from './hiring'
import { Wordmark, type Props, type View } from './Elements'
import Week from './Week'
import People from './People'
import { Jobs, Apply, Applicant } from './Public'
import './hire.css'

const pages = { week: Week, people: People, jobs: Jobs, apply: Apply, portal: Applicant }
type Panel = { title: string; body: ReactNode; label: string; yes: () => void }
function Modal({ panel, close }: { panel: Panel; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="hs-dialog"
      aria-label={panel.title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <section>
        <h2>{panel.title}</h2>
        {panel.body}
        <div className="hs-actions">
          <button className="hs-link" onClick={close}>
            返回
          </button>
          <button className="hs-primary" onClick={panel.yes}>
            {panel.label}
          </button>
        </div>
      </section>
    </dialog>
  )
}
export const key = 'hexi.hiring.v1'
type Data = { s: State; actions: Action[]; revision: string | null; error: string }
function read() {
  try {
    return sessionStorage.getItem(key) ?? '[]'
  } catch {
    return null
  }
}
function load(): Data {
  const revision = read()
  try {
    const actions: Action[] = JSON.parse(revision ?? '[]')
    return { s: actions.reduce(apply, start()), actions, revision, error: '' }
  } catch {
    return { s: start(), revision, actions: [], error: '先前紀錄無法讀取，已載入示範履歷。' }
  }
}
export default function Hire() {
  const [data, set] = useState(load)
  const [error, warn] = useState(data.error)
  const [modal, popup] = useState<Panel>()
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const s = data.s
  const requested = (Object.keys(pages) as View[]).find((v) => v === params.get('view')) ?? 'week'
  const current = file(s, params.get('id') ?? '')
  const job = current
    ? profile(current.id).job
    : (opening(params.get('job') ?? '')?.id ?? openings[0].id)
  const f = current ?? jobFiles(s, job)[0]
  const view = requested === 'portal' && !current ? 'apply' : requested
  const Page = pages[view]
  const external = view === 'apply' || view === 'portal'
  useEffect(() => {
    const restore = () => {
      popup(undefined)
      warn('')
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function go(v: View, id?: string, selected?: string, replace = false) {
    popup(undefined)
    warn('')
    const different = selected && selected !== job
    const who = id ?? (different ? jobFiles(s, selected)[0].id : f.id)
    const query: Record<string, string> =
      v === 'apply' ? { view: v, job: selected ?? job } : { view: v, id: who }
    navigate(query, { replace, state: location.state })
    document.documentElement.scrollTop = 0
  }
  function save(action?: Action, next?: View) {
    popup(undefined)
    try {
      if (read() !== data.revision) {
        set(load())
        throw new Error('招募紀錄有更新，請再次核對。')
      }
      const result = action ? apply(s, action) : start()
      const actions = action ? [...data.actions, action] : []
      let revision = data.revision,
        error = ''
      const raw = JSON.stringify(actions)
      try {
        sessionStorage.setItem(key, raw)
        revision = raw
      } catch {
        error = '無法在此分頁暫存，重整後異動會遺失。'
      }
      set({ s: result, actions, revision, error: '' })
      if (!action) go('week', 'D-18', undefined, true)
      else if (next) go(next, 'id' in action ? action.id : f.id, undefined, next === view)
      else if (
        ['accept', 'cancel', 'change', 'withdraw', 'hire', 'reject', 'offer'].includes(action.op)
      )
        document.documentElement.scrollTop = 0
      warn(error)
    } catch (e) {
      warn(e instanceof Error ? e.message : '無法完成，請再確認。')
      document.documentElement.scrollTop = 0
    }
  }
  const props: Props = {
    s,
    view,
    f,
    job,
    go,
    save,
    confirm: (title, body, label, act, next) =>
      popup({ title, body, label, yes: () => save(act, next) }),
  }
  const staffNav = [
    ['week', '面試週曆'],
    ['people', '履歷與評核'],
    ['jobs', '招募職缺'],
  ] as const
  return (
    <div className={'hs ' + (external ? 'hs-public' : '')}>
      <header className="hs-bar">
        <Wordmark />
        {!external && (
          <nav aria-label="招募工作區">
            {staffNav.map(([v, name]) => (
              <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>
                {name}
              </button>
            ))}
          </nav>
        )}
        <div className="hs-controls">
          <button
            className="hs-role"
            onClick={() =>
              go(
                view === 'apply'
                  ? 'jobs'
                  : view === 'portal'
                    ? 'people'
                    : view === 'jobs'
                      ? 'apply'
                      : 'portal',
              )
            }
          >
            <ArrowLeftRight size={15} />
            {external ? '招募方' : '應徵者端'}
          </button>
          <button
            title="重設"
            aria-label="重設"
            className="hs-reset"
            onClick={() =>
              popup({
                title: '重設招募紀錄',
                body: <p>本分頁的招募方與應徵者資料會恢復到示範初始狀態。</p>,
                label: '確認重設',
                yes: () => save(),
              })
            }
          >
            <RotateCcw size={16} />
            <span>重設</span>
          </button>
        </div>
      </header>
      {!external && view !== 'jobs' && (
        <div className="hs-pickers">
          <label>
            職缺
            <select value={job} onChange={(e) => go(view, undefined, e.target.value)}>
              {openings.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            人選
            <select value={f.id} onChange={(e) => go(view, e.target.value)}>
              {jobFiles(s, job).map((row) => (
                <option key={row.id} value={row.id}>
                  {profile(row.id).name}　·　{stageText[row.stage]}
                </option>
              ))}
            </select>
          </label>
          <span>台中工作室　／　招募模擬</span>
        </div>
      )}
      {error && (
        <div role="alert">
          {error}
          <button aria-label="關閉" onClick={() => warn('')}>
            <X size={16} />
          </button>
        </div>
      )}
      <Page {...props} key={view + f.id + f.stage + job} />
      <footer>合席設計家具　／　虛構職缺與履歷，僅供本機模擬。</footer>
      {modal && <Modal panel={modal} close={() => popup(undefined)} />}
    </div>
  )
}
