import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ArrowRightLeft, X } from 'lucide-react'
import { active, apply, initial, people, person, ticket, type Action, type State } from './service'
import { Mark, Reset, type Props, type View } from './ui'
import Customer from './Product'
import Desk from './Desk'
import './care.css'

type Panel = { title: string; body: ReactNode; verb: string; yes: () => void }
function Confirm({ panel, close }: { panel: Panel; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="yr-modal"
      aria-label={panel.title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <h2>{panel.title}</h2>
        {panel.body}
        <div>
          <button className="yr-link" onClick={close}>
            返回
          </button>
          <button className="yr-primary" onClick={panel.yes}>
            {panel.verb}
          </button>
        </div>
      </section>
    </dialog>
  )
}
export const key = 'yura.service.1'
function read() {
  try {
    return sessionStorage.getItem(key) ?? '[]'
  } catch {
    return null
  }
}
type Data = { s: State; actions: Action[]; revision: string | null; error: string }
function load(): Data {
  const revision = read()
  try {
    const actions: Action[] = JSON.parse(revision ?? '[]')
    return { s: actions.reduce(apply, initial()), actions, revision, error: '' }
  } catch {
    return { s: initial(), actions: [], revision, error: '先前紀錄無法讀取，已還原示範產品。' }
  }
}
const views: View[] = ['help', 'manual', 'warranty', 'ticket', 'history', 'desk']
export default function Care() {
  const [data, set] = useState(load)
  const [error, warn] = useState(data.error)
  const [modal, toggle] = useState<Panel>()
  const [searchParams, setSearch] = useSearchParams()
  const location = useLocation()
  const s = data.s
  const current = ticket(s, searchParams.get('id') ?? '')
  const p = person(searchParams.get('user') ?? '') ?? people[0]
  const requested = views.find((v) => v === searchParams.get('view')) ?? 'help'
  const agent = requested === 'desk'
  const selected = agent || current?.user === p.id ? current : undefined
  const view = requested === 'ticket' && !selected ? 'history' : requested
  const open = active(s, p.id)
  useEffect(() => {
    function restore() {
      toggle(undefined)
      warn('')
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function go(view: View, id?: string, user?: string, replace = false) {
    const who = user ?? p.id
    toggle(undefined)
    warn('')
    setSearch(
      { view, ...(id ? { id } : {}), ...(who !== people[0].id ? { user: who } : {}) },
      { replace, state: location.state },
    )
    document.documentElement.scrollTop = 0
  }
  function commit(action?: Action, then?: (next: State) => void) {
    toggle(undefined)
    try {
      if (read() !== data.revision) {
        set(load())
        throw new Error('客服資料已更新，請核對最新狀態。')
      }
      const next = action ? apply(s, action) : initial()
      const actions = action ? [...data.actions, action] : []
      const raw = JSON.stringify(actions)
      let revision = data.revision,
        notice = ''
      try {
        sessionStorage.setItem(key, raw)
        revision = raw
      } catch {
        notice = '瀏覽器無法暫存服務紀錄，重整後會遺失。'
      }
      set({ s: next, actions, revision, error: '' })
      then?.(next)
      warn(notice)
    } catch (e) {
      warn(e instanceof Error ? e.message : '無法完成，請再試一次。')
      document.documentElement.scrollTop = 0
    }
  }
  function confirm(title: string, body: ReactNode, verb: string, yes: () => void) {
    toggle({ title, body, verb, yes })
  }
  const props: Props = { s, go, selected, p, view, run: commit, confirm }
  const support = view === 'help' || view === 'manual' || view === 'warranty'
  const self = selected ?? open
  return (
    <div className={'yr ' + (agent ? 'yr-staff' : '')}>
      <header className="yr-bar">
        <div className="yr-brand">
          <Mark />
          <b>YURA</b>
          <span>{agent ? '客服端' : '湧器'}</span>
        </div>
        {!agent && (
          <nav aria-label="裝置服務">
            <button aria-current={support ? 'page' : undefined} onClick={() => go('help')}>
              裝置支援
            </button>
            <button aria-current={!support ? 'page' : undefined} onClick={() => go('history')}>
              我的服務單{open && <i />}
            </button>
          </nav>
        )}
        <div className="yr-bar-end">
          <button
            className="yr-role"
            onClick={() => {
              if (agent) {
                if (selected) go('ticket', selected.id, selected.user)
                else go('help', undefined, people[0].id)
              } else go('desk', self?.id)
            }}
          >
            <ArrowRightLeft size={15} />
            {agent ? '顧客端' : '客服端'}
          </button>
          <Reset
            action={() =>
              confirm(
                '重設示範資料',
                <p>本分頁兩端的對話、預約與服務單都會回復到初始狀態。</p>,
                '確認重設',
                () => commit(undefined, () => go('help', undefined, people[0].id, true)),
              )
            }
          />
        </div>
      </header>
      {error && (
        <div role="alert">
          {error}
          <button aria-label="關閉訊息" onClick={() => warn('')}>
            <X size={15} />
          </button>
        </div>
      )}
      {agent ? <Desk {...props} /> : <Customer {...props} key={p.id} />}
      {modal && <Confirm panel={modal} close={() => toggle(undefined)} />}
    </div>
  )
}
