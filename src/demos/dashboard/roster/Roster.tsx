import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { ArrowRight, Check, ChevronDown, Info, RotateCcw } from 'lucide-react'
import { apply, restore } from './actions'
import { attendance } from './attendance'
import {
  clock,
  dayLabel,
  dayOf,
  involved,
  members,
  nameOf,
  requestId,
  storageKey,
  today,
  validDay,
  validSlot,
  weekOf,
} from './model'
import { Assign, Plan, Release } from './Plan'
import { Amend, RequestList, Review, ShiftRequest } from './Requests'
import {
  ChangePerson,
  Modal,
  Rules,
  isStaff,
  labels,
  managerViews,
  panels,
  staffViews,
  type Controls,
  type Params,
  type View,
} from './shared'
import { Dial, History, Log, Personal, Report, SetClock, Today } from './Time'
import '@fontsource-variable/manrope'
import './roster.css'

const routes = [...managerViews, ...staffViews]
const pages = {
  week: Plan,
  inbox: RequestList,
  attendance: Log,
  report: Report,
  today: Today,
  personal: Personal,
  requests: RequestList,
}
const get = (q: URLSearchParams, k: string) => (/^\d+$/.test(q.get(k) ?? '') ? Number(q.get(k)) : NaN)

export default function Roster() {
  return useInRouterContext() ? (
    <App persist />
  ) : (
    <MemoryRouter>
      <App />
    </MemoryRouter>
  )
}

function App({ persist = false }: { persist?: boolean }) {
  const [query, navigate] = useSearchParams()
  const location = useLocation()
  const action = useNavigationType()
  const [params, sync] = useState(query)
  const [fallback] = useState<View>(() => (window.matchMedia?.('(max-width: 640px)').matches ? 'today' : 'week'))
  const [data, save] = useState(() => {
    try {
      return restore(persist ? sessionStorage.getItem(storageKey) : null)
    } catch {
      return restore(null)
    }
  })
  const current = useRef(data)
  const { state: s } = data
  const [notice, notify] = useState({ text: '', error: false })
  const [error, warn] = useState('')
  const view = routes.find((v) => v === params.get('view')) ?? fallback
  const staff = isStaff(view)
  const person = members.includes(get(params, 'person')) ? get(params, 'person') : 0
  const week = view === 'attendance' ? 0 : get(params, 'week') === 1 ? 1 : 0
  const rawDay = get(params, 'day')
  const day = validDay(rawDay) && weekOf(rawDay) === week ? rawDay : week ? 7 : today
  const panel = panels.find((p) => p === params.get('panel'))
  const id = get(params, 'id')
  const request = s.requests.find((r) => r.id === id && (!staff || involved(r, person)))
  const main = useRef<HTMLDivElement>(null)
  const Page = pages[view]
  useLayoutEffect(() => {
    if (action === 'POP') {
      sync(query)
      warn('')
      notify({ text: '', error: false })
    }
  }, [action, query])
  useLayoutEffect(() => {
    if (main.current && main.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [view, person])
  useEffect(() => {
    if (!notice.text) return
    const timer = setTimeout(() => notify({ text: '', error: false }), 3600)
    return () => clearTimeout(timer)
  }, [notice])
  function update(patch: Params, replace = false) {
    const q = new URLSearchParams(params)
    q.set('view', view)
    for (const [k, v] of Object.entries(patch)) v === undefined ? q.delete(k) : q.set(k, String(v))
    warn('')
    notify({ text: '', error: false })
    sync(q)
    navigate(q, { replace, state: location.state, preventScrollReset: true })
  }
  function persistData(next: typeof data) {
    current.current = next
    save(next)
    try {
      if (persist) sessionStorage.setItem(storageKey, JSON.stringify({ version: 1, actions: next.actions }))
    } catch {
      /* Keep working in memory when session storage is unavailable. */
    }
  }
  const close = () => update({ panel: undefined, id: undefined }, true)
  const c: Controls = {
    s,
    person,
    week,
    day,
    view,
    staff,
    id,
    params,
    close,
    set: (patch) => update(patch, true),
    go: (v, patch = {}) =>
      update(
        { view: v, panel: undefined, id: undefined, ...(v === 'attendance' ? { day: today, week: 0 } : {}), ...patch },
        !!panel,
      ),
    show: (v, n, patch = {}) => update({ panel: v, id: n, ...patch }, !!panel),
    commit: (act, text) => {
      try {
        const prev = current.current
        const state = apply(prev.state, act)
        persistData({ state, actions: [...prev.actions, act] })
        if (panel) close()
        notify({ text, error: false })
        return true
      } catch (e) {
        const why = (e as Error).message
        if (panel) warn(why)
        else notify({ text: why, error: true })
        return false
      }
    },
  }
  function reset() {
    persistData(restore(null))
    update(
      { view: fallback, panel: undefined, id: undefined, person: undefined, day: undefined, week: undefined },
      true,
    )
    notify({ text: '已還原展示班表、申請與出勤紀錄', error: false })
  }
  function modal(title: string, body: ReactNode, eyebrow?: string) {
    return (
      <Modal key={panel + '-' + id + '-' + person} close={close} title={title} error={error} eyebrow={eyebrow}>
        {body}
      </Modal>
    )
  }
  function sheet() {
    switch (panel) {
      case 'clock':
        return modal('模擬全店時間', <SetClock {...c} />)
      case 'rules':
        return modal('班表和出勤怎麼算', <Rules />)
      case 'reset':
        return modal(
          '重設這次展示？',
          <>
            <p className="rota-hint">本頁籤的班表變更、申請和打卡都會還原。全店時間會回到 6 月 9 日上午 08:03。</p>
            <div className="rota-actions">
              <button className="rota-btn" onClick={close}>
                取消
              </button>
              <button className="rota-btn rota-primary" onClick={reset}>
                確認重設
              </button>
            </div>
          </>,
        )
      case 'request':
        if (request)
          return modal(
            request.kind + '申請',
            <Review {...c} r={request} />,
            requestId(request) + ' · ' + nameOf(request.person),
          )
        break
      case 'history':
        if (!staff && members.includes(id)) return modal(nameOf(id) + '的出勤明細', <History {...c} />)
        break
      case 'plan':
        if (!staff && validSlot(id) && weekOf(dayOf(id)) === week)
          return modal(dayLabel(dayOf(id)) + ' 排班', <Assign {...c} />)
        break
      case 'publish':
      case 'discard':
        if (!staff)
          return modal(
            panel === 'publish' ? '預覽本週變動' : '捨棄這週草稿？',
            <Release {...c} discard={panel === 'discard'} />,
          )
        break
      case 'offer':
      case 'leave':
        if (staff && validSlot(id) && s.live[id] === person)
          return modal(panel === 'leave' ? '申請特休' : '找同事代班', <ShiftRequest {...c} leave={panel === 'leave'} />)
        break
      case 'amend':
        if (staff && validDay(id) && attendance(s, person, id).missing) return modal('申請補登', <Amend {...c} />)
        break
    }
    if (panel)
      return modal(
        '這筆紀錄已更新',
        <>
          <p className="rota-hint">目前身分或班次無法再次執行這個動作。</p>
          <div className="rota-actions">
            <button className="rota-btn" onClick={close}>
              返回{labels[view]}
              <ArrowRight size={17} />
            </button>
          </div>
        </>,
      )
  }
  const count = s.requests.filter((r) =>
    staff ? r.status === '等同事回覆' && r.to === person : r.status === '待店長核准',
  ).length
  return (
    <div className="rota">
      <header className="rota-top">
        <div>
          <div className="rota-brand">
            <Dial now={s.now} />
            <strong>班刻</strong>
            <b>ROTA</b>
            <span>海棠麵包工房</span>
          </div>
          <div className="rota-switch" role="group" aria-label="切換身分">
            <button
              aria-pressed={!staff}
              onClick={() => {
                if (staff) c.go('week')
              }}
            >
              店長
            </button>
            <button
              aria-pressed={staff}
              onClick={() => {
                if (!staff) c.go('today')
              }}
            >
              員工
            </button>
          </div>
          <div className="rota-misc">
            {staff ? (
              <ChangePerson {...c} />
            ) : (
              <button title="模擬時間" className="rota-when" onClick={() => c.show('clock')}>
                <span>6 月 9 日</span>
                <b>{clock(s.now)}</b>
                <ChevronDown size={15} />
              </button>
            )}
            <button aria-label="操作規則" title="操作規則" onClick={() => c.show('rules')}>
              <Info size={18} />
            </button>
            <button aria-label="重設展示" title="重設展示" onClick={() => c.show('reset')}>
              <RotateCcw size={17} />
            </button>
          </div>
        </div>
      </header>
      <nav className="rota-nav" aria-label={staff ? '員工作業' : '店長工作台'}>
        <div>
          {(staff ? staffViews : managerViews).map((v) => (
            <button
              key={v}
              aria-current={v === view ? 'page' : undefined}
              onClick={() => {
                if (view !== v) c.go(v)
              }}
            >
              {labels[v]}
              {(v === 'inbox' || v === 'requests') && count > 0 && <span>{count}</span>}
            </button>
          ))}
        </div>
      </nav>
      <div className="rota-body" ref={main}>
        <Page key={view + '-' + person} {...c} />
      </div>
      {!!notice.text && !panel && (
        <div key={notice.text} className="rota-toast" data-error={notice.error} role="status">
          {!notice.error && <Check size={17} />}
          {notice.text}
        </div>
      )}
      {sheet()}
    </div>
  )
}
