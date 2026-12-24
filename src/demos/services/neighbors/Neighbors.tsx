import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { ArrowRight, Check, ChevronDown, Clock3, DoorOpen, Info, RotateCcw } from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource/noto-serif-tc/500.css'
import {
  dayName,
  days,
  homes,
  hour,
  last,
  localDay,
  parcelCode,
  repairCode,
  rooms,
  shortDate,
  stamp,
  store,
  valid,
} from './model'
import { apply, load } from './state'
import { turnaround } from './rooms'
import { Badge, Collect, Counter, Delegate, EndParcel, MyParcels, Receive } from './Parcels'
import { Calendar, BookingSheet, ChooseBooking, Spaces } from './Spaces'
import { Block, Closure, Repairs, Report, Work } from './Maintenance'
import { Home } from './Home'
import {
  SheetLayout,
  captions,
  management,
  numberParam,
  residents,
  sheets,
  type Controls,
  type Page,
  type Params,
} from './shared'
import './neighbors.css'

function Logo() {
  return (
    <svg viewBox="0 0 46 44" aria-hidden="true" fill="currentColor">
      <path d="M1 42V16L23 2l22 14v26h-9V21L23 13l-13 8v21z" />
      <path fill="var(--ct-red)" d="M16 42V25l14-5v22z" />
      <circle cx="20" cy="33" r="1.5" fill="white" />
    </svg>
  )
}

function Clock({ s, commit, open, go }: Controls) {
  const stopAt = turnaround(s)
  const stop = s.stops.find((h) => h.released === undefined && h.job !== undefined && h.to === stopAt)
  const allowed = [...new Set([s.now + 1, s.now + 6, s.now + 24, s.now + 48, stop?.to ?? -1, last])]
    .filter((t) => t > s.now && t <= stopAt)
    .sort((a, b) => a - b)
  return (
    <>
      <div className="ct-time-now">
        <span>
          {shortDate(localDay(s.now))} {dayName(localDay(s.now))}
        </span>
        <b>{hour(s.now)}</b>
      </div>
      <p className="ct-muted">
        調整全社區的示範時間。代領憑證會依期限失效，已開始的預約無法再改期或取消。排修與時鐘只示範到 {stamp(last)}
        ，到達後無法再安排後續排修。重設可回到 9/8 13:00。
      </p>
      <div className="ct-time-choices">
        {allowed.map((t) => (
          <button
            key={t}
            onClick={() => commit({ type: 'advance', to: t }, '時間已前進到 ' + stamp(t), { day: localDay(t) })}
          >
            <span>前進 {t - s.now} 小時</span>
            <b>{stamp(t)}</b>
            <ChevronDown size={15} />
          </button>
        ))}
      </div>
      {stop && <p className="ct-muted">時間最多前進至這次排修結束，請先處理 {repairCode(stop.job!)}。</p>}
      {stop && s.now === stopAt && (
        <button className="ct-link" onClick={() => go('service', { sheet: 'job', id: stop.job })}>
          查看排修狀態 <ArrowRight size={17} />
        </button>
      )}
      {s.now === last && <p className="ct-warning">已到模擬時間終點，沒有後續排修時段。</p>}
      <button className="ct-link" onClick={() => open('reset')}>
        <RotateCcw size={16} />
        重設展示，回到 9/8 13:00
      </button>
    </>
  )
}

function Guide() {
  return (
    <section className="ct-guide">
      <h3>住戶與管理室共用一份資料</h3>
      <p>
        左上是庭間公寓，右上可切換體驗身分。住戶可以更換戶別，管理室能代收、核對領件與處理公設。頁籤內資料會保留至關閉或重設展示。
      </p>
      <h3>一件一碼，單獨授權</h3>
      <p>試著請朋友代領冷藏件，再撤回。到管理室核對，出示剛才的舊代領碼會被拒絕。改用住戶本人的憑證即可交付。</p>
      <h3>公設預約與維修</h3>
      <p>
        每次一小時，開始前可改約或取消退點。管理室停用時若已有預約，需逐筆選擇不衝突的替代時段或退點。維修完成後由住戶確認，若仍有問題可請管理室重新處理。
      </p>
      <p>
        日期固定於 2027 年 9 月 8 日至 14 日，點時鐘可往後模擬。戶別、人名與憑證均虛構，無實際通知、帳號或門禁功能。
      </p>
    </section>
  )
}

const pages = {
  home: Home,
  parcels: MyParcels,
  spaces: Spaces,
  repair: Repairs,
  counter: Counter,
  calendar: Calendar,
  service: Repairs,
}
const allPages = [...residents, ...management]
const noSheet: Params = { sheet: undefined, id: undefined, at: undefined, shelf: undefined, cell: undefined }
const rolePage: Record<Page, Page> = {
  home: 'counter',
  parcels: 'counter',
  spaces: 'calendar',
  repair: 'service',
  counter: 'home',
  calendar: 'spaces',
  service: 'repair',
}

export default function Neighbors() {
  return useInRouterContext() ? (
    <Court persist />
  ) : (
    <MemoryRouter>
      <Court />
    </MemoryRouter>
  )
}
function Court({ persist = false }: { persist?: boolean }) {
  const [search, navigate] = useSearchParams()
  const location = useLocation()
  const navigation = useNavigationType()
  const [query, sync] = useState(search)
  const [data, save] = useState(() => {
    try {
      return load(persist ? sessionStorage.getItem(store) : null)
    } catch {
      return load(null)
    }
  })
  const latest = useRef(data)
  const [error, warning] = useState('')
  const [message, notify] = useState('')
  const { s } = data
  const page = allPages.find((p) => p === query.get('view')) ?? 'home'
  const desk = management.some((key) => key === page)
  const unit = valid(homes, numberParam(query, 'unit')) ? numberParam(query, 'unit') : 0
  const room = valid(rooms, numberParam(query, 'room')) ? numberParam(query, 'room') : 0
  const rawDay = numberParam(query, 'day')
  const day = valid(days, rawDay) && rawDay >= localDay(s.now) ? rawDay : localDay(s.now)
  const at = numberParam(query, 'at')
  const id = numberParam(query, 'id')
  const selected = numberParam(query, 'selected')
  const sheet = sheets.find((v) => v === query.get('sheet'))
  const parcel = s.parcels.find((p) => p.id === id && (desk || p.unit === unit))
  const booking = s.bookings.find((b) => b.id === id && (desk || b.unit === unit))
  const job = s.jobs.find((j) => j.id === id && (desk || j.unit === unit))
  const stop = s.stops.find((h) => h.id === id)
  const root = useRef<HTMLDivElement>(null)
  const Current = pages[page]

  useLayoutEffect(() => {
    if (navigation === 'POP') {
      sync(search)
      warning('')
      notify('')
    }
  }, [navigation, search])
  useLayoutEffect(() => {
    if (root.current && root.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [page, unit])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => notify(''), 3000)
    return () => clearTimeout(timer)
  }, [message])
  function update(patch: Params, replace = false) {
    const q = new URLSearchParams(query)
    for (const [k, v] of Object.entries(patch)) v === undefined ? q.delete(k) : q.set(k, String(v))
    warning('')
    notify('')
    sync(q)
    navigate(q, { state: location.state, replace, preventScrollReset: true })
  }
  function persistState(next: typeof data) {
    latest.current = next
    save(next)
    if (persist)
      try {
        sessionStorage.setItem(store, JSON.stringify({ version: 1, actions: next.actions }))
      } catch {
        /* Continue without storage. */
      }
  }
  const close = () => update(noSheet, true)
  const c: Controls = {
    s,
    page,
    unit,
    desk,
    query,
    id,
    at,
    room,
    day,
    selected,
    close,
    go: (view, patch = {}) => update({ ...noSheet, view, ...patch }, !!sheet),
    set: (patch) => update(patch, true),
    open: (key, n, patch = {}) => update({ ...noSheet, sheet: key, id: n, ...patch }, !!sheet),
    commit: (a, note, next = {}) => {
      try {
        const prev = latest.current
        const s = apply(prev.s, a)
        persistState({ s, actions: [...prev.actions, a] })
        update({ ...noSheet, ...next }, true)
        notify(note)
      } catch (e) {
        warning((e as Error).message)
      }
    },
  }
  function reset() {
    persistState(load(null))
    const clear = Object.fromEntries([...query.keys()].map((k) => [k, undefined]))
    update({ ...clear, view: 'home' }, true)
    notify('已重設展示')
  }
  function modal(title: string, body: ReactNode, caption?: string) {
    return (
      <SheetLayout
        key={sheet + '-' + page + '-' + id + '-' + unit}
        close={close}
        title={title}
        caption={caption}
        error={error}
      >
        {body}
      </SheetLayout>
    )
  }
  function dialog() {
    const ref = parcel && parcelCode(parcel.id)
    switch (sheet) {
      case 'about':
        return modal('庭間使用說明', <Guide />)
      case 'clock':
        return modal('模擬社區時間', <Clock {...c} />)
      case 'reset':
        return modal(
          '重設庭間？',
          <>
            <p className="ct-muted">各戶的代領授權、包裹狀態、預約點數和維修紀錄都會回到示範起點。</p>
            <div className="ct-actions">
              <button className="ct-btn" onClick={close}>
                取消
              </button>
              <button className="ct-btn ct-red" onClick={reset}>
                確認重設
              </button>
            </div>
          </>,
        )
      case 'parcel':
      case 'door':
        if (parcel && desk === (sheet === 'door'))
          return modal(parcel.closed ? '交接紀錄' : desk ? '管理室交付' : '領件憑證', <Badge {...c} p={parcel} />, ref)
        break
      case 'delegate':
      case 'revoke':
        if (!desk && parcel)
          return modal(
            sheet === 'delegate' ? '請人代領' : '撤回代領？',
            <Delegate {...c} p={parcel} revoke={sheet === 'revoke'} />,
            ref,
          )
        break
      case 'receive':
        if (desk) return modal('登記收件', <Receive {...c} />)
        break
      case 'collect':
        if (desk && parcel) return modal('核對領件人', <Collect {...c} p={parcel} />, ref)
        break
      case 'move':
        if (desk && parcel && !parcel.closed) return modal('移到其他櫃格', <Receive {...c} p={parcel} />, ref)
        break
      case 'remind':
      case 'return':
        if (desk && parcel)
          return modal(
            sheet === 'remind' ? '提醒住戶領件' : '退回包裹',
            <EndParcel {...c} p={parcel} remind={sheet === 'remind'} />,
            ref,
          )
        break
      case 'book':
        if (!desk && at >= 0 && at < 168) return modal('預約公設', <ChooseBooking {...c} />)
        break
      case 'booking':
      case 'cancel':
        if (booking && (!desk || sheet !== 'cancel'))
          return modal(
            sheet === 'cancel' ? '取消這筆預約？' : '公設預約',
            <BookingSheet {...c} b={booking} cancel={sheet === 'cancel'} />,
          )
        break
      case 'change':
        if (!desk && booking) return modal('調整預約', <ChooseBooking {...c} b={booking} />)
        break
      case 'report':
        if (!desk) return modal('通報公設問題', <Report {...c} />)
        break
      case 'job':
        if (job) return modal('維修進度', <Work {...c} job={job} />)
        break
      case 'block':
        if (desk && (id === -1 || job?.status === '待受理'))
          return modal(job ? '安排排修與停用' : '安排保養', <Block {...c} job={job} />)
        break
      case 'stop':
        if (desk && stop) return modal('公設停用', <Closure {...c} stop={stop} />)
        break
    }
    if (sheet)
      return modal(
        '找不到這筆紀錄',
        <>
          <p className="ct-muted">請確認目前的戶別、身分以及處理進度。</p>
          <div className="ct-actions">
            <button className="ct-btn" onClick={close}>
              返回{captions[page]}
            </button>
          </div>
        </>,
      )
  }
  const nav = desk ? management : residents
  return (
    <div className="court" ref={root}>
      <header className="ct-head">
        <div>
          <div className="ct-brand">
            <Logo />
            <span>
              庭間 <b>COURT</b>
            </span>
          </div>
          <nav aria-label={desk ? '管理室作業' : '住戶服務'}>
            {nav.map((v) => (
              <button
                key={v}
                aria-current={v === page ? 'page' : undefined}
                onClick={() => {
                  if (page !== v) c.go(v)
                }}
              >
                {captions[v]}
              </button>
            ))}
          </nav>
          <button className="ct-role" onClick={() => c.go(rolePage[page])}>
            <DoorOpen size={17} />
            {desk ? '切換至住戶' : '切換至管理室'}
          </button>
        </div>
      </header>
      <div className="ct-subhead">
        <div>
          {desk ? (
            <b className="ct-duty">一樓管理室 · 值班台</b>
          ) : (
            <label className="ct-person">
              <select
                aria-label="體驗住戶"
                value={unit}
                onChange={(e) => c.set({ unit: +e.target.value, selected: undefined })}
              >
                {homes.map((h, i) => (
                  <option key={i} value={i}>
                    {h.key} · {h.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
          )}
          <div className="ct-helpers">
            <button className="ct-time" onClick={() => c.open('clock')} title="模擬社區時間">
              <Clock3 size={16} />
              <span>{shortDate(localDay(s.now))}</span>
              <b>{hour(s.now)}</b>
            </button>
            <button aria-label="使用說明" onClick={() => c.open('about')} title="使用說明">
              <Info size={18} />
            </button>
            <button aria-label="重設展示" onClick={() => c.open('reset')} title="重設展示">
              <RotateCcw size={17} />
            </button>
          </div>
        </div>
      </div>
      <div className="ct-page">
        <Current key={page + '-' + unit} {...c} />
      </div>
      {!!message && !sheet && (
        <div role="status" className="ct-toast">
          <Check size={17} />
          {message}
        </div>
      )}
      {dialog()}
    </div>
  )
}
