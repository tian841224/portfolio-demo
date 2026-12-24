import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  Bell,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Download,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Ticket,
  Users,
  X,
} from 'lucide-react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { agenda, days, rooms, topics, calendar, clock, conflicts, when, type Talk } from './agenda'
import { Sculpture } from './Sculpture'
import '@fontsource-variable/manrope/index.css'
import { Admission, Venue } from './Admission'
import { Directory, Speaker, speakers } from './Speakers'
import {
  alarm,
  alarmAt,
  coreKey,
  decline,
  hasRoom,
  initial,
  leadTimes,
  notice,
  position,
  program,
  queue,
  registered,
  release,
  remove,
  reserve,
  restore,
  soldOut,
  space,
  talkById,
  type Conference,
  type Lead,
} from './conference'
import './core.css'
import './attendee.css'

function Room({ room }: { room: number }) {
  return (
    <span className="cr-room">
      <i className={'cr-mark cr-room-' + room} />
      {rooms[room]}
    </span>
  )
}

function Modal({ close, title, children }: { close: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => dialog.close?.()
  }, [])
  return (
    <dialog
      ref={ref}
      className="cr-modal"
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <button type="button" className="cr-close" aria-label="關閉" onClick={close}>
          <X size={22} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

function Session({
  talk,
  state,
  details,
  toggle,
  grid,
  personal,
  remind,
}: {
  talk: Talk
  state: Conference
  details: () => void
  toggle: () => void
  grid: boolean
  personal: boolean
  remind: (n: Lead) => void
}) {
  const selected = registered(state, talk)
  const note = space(state, talk)
  const wait = position(state, talk)
  const blocked = !selected && soldOut(talk)
  const action = selected ? '移除' : wait ? '查看候補' : blocked ? '候補' : '加入'
  const lead = alarm(state, talk)
  return (
    <article
      className={'cr-session' + (selected ? ' cr-selected' : '')}
      data-period={talk.start < 720 ? 'am' : 'pm'}
      style={
        grid
          ? {
              gridColumn: 2 + talk.room,
              gridRow: 1 + (talk.start - 570) / 15 + ' / span ' + (talk.end - talk.start) / 15,
            }
          : undefined
      }
    >
      <button className="cr-open" onClick={details}>
        <span className="cr-timing">
          <time>{when(talk)}</time>
          <Room room={talk.room} />
          {note && (
            <small className="cr-stock" data-wait={blocked} data-selected={selected}>
              {note}
            </small>
          )}
        </span>
        <span className="cr-desc">
          <strong>{talk.title}</strong>
          <span>
            {talk.speaker}
            <em>{talk.topic}</em>
          </span>
        </span>
      </button>
      <button
        className="cr-plus"
        aria-pressed={selected}
        aria-label={action + talk.title}
        title={selected ? '從議程移除' : wait ? '查看候補進度' : blocked ? '查看候補名額' : '加入我的議程'}
        onClick={toggle}
      >
        {selected ? <Check size={18} /> : blocked ? <Clock size={19} /> : <Plus size={20} />}
      </button>
      {personal && (
        <label className="cr-when">
          <Bell size={15} />
          提醒
          <select value={lead} aria-label={'提醒 ' + talk.title} onChange={(e) => remind(+e.target.value as Lead)}>
            {leadTimes.map((n) => (
              <option key={n} value={n}>
                {n ? '前 ' + n + ' 分' : '關閉'}
              </option>
            ))}
          </select>
          {lead > 0 && <b>{alarmAt(talk, lead)}</b>}
        </label>
      )}
    </article>
  )
}

function Compare({ talk }: { talk: Talk }) {
  return (
    <div className="cr-compare">
      <div className="cr-timing">
        <time>{when(talk)}</time>
        <Room room={talk.room} />
      </div>
      <b>{talk.title}</b>　{talk.speaker}
    </div>
  )
}

function exportSchedule(talks: Talk[], state: Conference) {
  const blob = new Blob([calendar(talks, (t) => alarm(state, t))], { type: 'text/calendar;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'CORE-2027.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}

type Panel = 'details' | 'compare' | 'pass' | 'export' | 'map'
type Page = 'program' | 'people' | 'mine'
type Patch = Record<string, string | number | undefined>
const closePanel = { modal: undefined, id: undefined, hall: undefined }

export default function Core() {
  return useInRouterContext() ? (
    <ConferenceApp persist />
  ) : (
    <MemoryRouter>
      <ConferenceApp />
    </MemoryRouter>
  )
}

function ConferenceApp({ persist = false }: { persist?: boolean }) {
  const [urlParams, navigate] = useSearchParams()
  const [params, setParams] = useState(urlParams)
  const location = useLocation()
  const navigation = useNavigationType()
  const [state, update] = useState(() => {
    try {
      return persist ? restore(sessionStorage.getItem(coreKey)) : initial()
    } catch {
      return initial()
    }
  })
  const [message, setMessage] = useState('')
  const nav = useRef<HTMLDivElement>(null)
  const searchField = useRef<HTMLInputElement>(null)
  const day = params.get('day') === '1' ? 1 : 0
  const mine = params.get('view') === 'mine'
  const people = params.get('view') === 'people'
  const query = params.get('q') ?? ''
  const topic = topics.find((v) => v === params.get('topic')) ?? ''
  const room = rooms.findIndex((_, i) => String(i) === params.get('room'))
  const openOnly = params.get('available') === '1'
  const search = query.trim().toLowerCase()
  const chosen = program(state)
  const filtered = !!(topic || search || room >= 0 || openOnly)
  const grid = !mine && !people && !filtered
  const person = !people && !mine ? speakers.find((t) => t.speaker === query.trim()) : undefined
  const matches = mine
    ? chosen
    : agenda.filter(
        (t) =>
          (!topic || t.topic === topic) &&
          (room < 0 || t.room === room) &&
          (!openOnly || hasRoom(state, t) || registered(state, t)) &&
          (!search || (t.speaker + ' ' + t.title + ' ' + t.role).toLowerCase().includes(search)),
      )
  const mode = params.get('modal')
  const selected = talkById(params.get('id') ?? '')
  const overlaps = selected ? conflicts(chosen, selected) : []
  const modal =
    mode === 'pass' || mode === 'export' || mode === 'map'
      ? mode
      : mode === 'details' && selected
        ? 'details'
        : mode === 'compare' && selected && overlaps.length && hasRoom(state, selected)
          ? 'compare'
          : null
  const compare = modal === 'compare' ? selected : undefined
  const detail = modal === 'details' ? selected : undefined
  const hall = Math.max(
    0,
    rooms.findIndex((_, i) => String(i) === params.get('hall')),
  )
  const wait = detail && position(state, detail)
  const reminding = state.seats.filter((v) => v.lead > 0).length

  useEffect(() => {
    if (modal || mine) return
    const focus = (e: KeyboardEvent) => {
      if (
        e.key !== '/' ||
        e.isComposing ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return
      e.preventDefault()
      searchField.current?.focus()
    }
    document.addEventListener('keydown', focus)
    return () => document.removeEventListener('keydown', focus)
  }, [modal, mine])

  // All search controls update together, including during rapid typing and browser navigation.
  useLayoutEffect(() => {
    if (navigation === 'POP') setParams(urlParams)
  }, [navigation, urlParams])
  useEffect(() => {
    if (!persist) return
    try {
      sessionStorage.setItem(coreKey, JSON.stringify(state))
    } catch {
      /* Storage may be disabled. */
    }
  }, [persist, state])
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 3200)
    return () => window.clearTimeout(timer)
  }, [message])

  function go(patch: Patch, replace = true) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === '' || value === -1) next.delete(key)
      else next.set(key, String(value))
    }
    setParams(next)
    navigate(next, { replace, state: location.state })
  }
  useEffect(() => {
    const safe = new URLSearchParams(params)
    if (!modal) for (const key of Object.keys(closePanel)) safe.delete(key)
    if (params.has('view') && !['program', 'people', 'mine'].includes(params.get('view')!)) safe.delete('view')
    if (params.has('day') && !['0', '1'].includes(params.get('day')!)) safe.delete('day')
    if (room < 0) safe.delete('room')
    if (!topic) safe.delete('topic')
    if (safe.toString() !== params.toString()) {
      setParams(safe)
      navigate(safe, { replace: true, state: location.state })
    }
  }, [modal, params, navigate, location.state, room, topic])

  function open(kind: Panel, talk?: Talk, room?: number) {
    setMessage('')
    go({ modal: kind, id: talk?.id, hall: room }, !!modal)
  }
  function close() {
    go(closePanel)
  }
  function start(page: Page, patch: Patch = {}) {
    setMessage('')
    go(
      { view: page, q: undefined, topic: undefined, available: undefined, room: undefined, ...closePanel, ...patch },
      !!modal,
    )
    if (nav.current && nav.current.getBoundingClientRect().top <= 39) nav.current.parentElement?.scrollIntoView?.()
  }
  function clear() {
    go({ q: undefined, topic: undefined, available: undefined, room: undefined })
  }
  function change(talk: Talk) {
    if (registered(state, talk)) {
      update(remove(state, talk))
      setMessage('已移除「' + talk.title + '」')
    } else if (!hasRoom(state, talk) || (position(state, talk) && modal !== 'details' && modal !== 'compare')) {
      open('details', talk)
      return
    } else if (conflicts(chosen, talk).length && compare !== talk) {
      open('compare', talk)
      return
    } else {
      update(reserve(state, talk, !!compare))
      setMessage('已加入「' + talk.title + '」')
    }
    if (modal) close()
  }
  const show = (talk: Talk) => (
    <Session
      key={talk.id}
      grid={grid}
      talk={talk}
      state={state}
      details={() => open('details', talk)}
      toggle={() => change(talk)}
      personal={mine}
      remind={(lead) => update(notice(state, lead, talk))}
    />
  )
  const personPage = (t: Talk) => start('program', { q: t.speaker, day: t.day })
  const showMap = (next = 0) => open('map', undefined, next)
  const clearData = () => {
    start('program', { day: 0 })
    update(initial())
    setMessage('已重設展示')
  }
  return (
    <main className="cr-app">
      <header className="cr-hero">
        <div className="cr-frame">
          <div className="cr-brand">
            <svg
              viewBox="-20 -20 40 40"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              aria-hidden
            >
              {[0, 45, 90, 135].map((r) => (
                <ellipse rx="18" ry="7" key={r} transform={'rotate(' + r + ')'} />
              ))}
            </svg>
            <b>核聚</b>
            <span>開發者與設計師年會</span>
            <small>展示版</small>
          </div>
          <h1>
            CORE<sup>’27</sup>
          </h1>
          <div className="cr-venue">
            <strong>2027.10.16 — 17</strong>
            <span>台北　UTC+8</span>
          </div>
          <Sculpture />
          <button className="cr-reset" aria-label="重設展示" onClick={clearData}>
            <RotateCcw size={16} />
            <span>重設</span>
          </button>
        </div>
      </header>
      <section className="cr-frame cr-program" aria-label="年會議程">
        <div className="cr-nav" ref={nav}>
          {days.map((d, i) => (
            <button key={d} aria-pressed={grid && day === i} onClick={() => start('program', { day: i })}>
              {d.slice(0, 5)}
              <span>週{d.slice(-1)}</span>
            </button>
          ))}
          <button className="cr-people" aria-pressed={people} onClick={() => start('people')}>
            <Users size={17} />
            <span>講者</span>
          </button>
          <button className="cr-personal" aria-pressed={mine} onClick={() => start('mine')}>
            我的議程 <b>{chosen.length}</b>
          </button>
          <button className="cr-export" aria-label="匯出行事曆" onClick={() => open('export')}>
            <Download size={18} />
            <span>匯出行事曆</span>
          </button>
          <button className="cr-admission" aria-label={state.pass ? '我的通行證' : '大會通行證'} onClick={() => open('pass')}>
            <Ticket size={19} />
            <span>
              <i>{state.pass ? '我的' : '大會'}</i>通行證
            </span>
          </button>
        </div>
        {!mine ? (
          <div className="cr-tools" data-people={people}>
            <label className="cr-search">
              <Search size={18} />
              <input
                ref={searchField}
                type="search"
                aria-label="搜尋講者或議題"
                placeholder="搜尋講者或議題"
                value={query}
                onChange={(e) => go({ q: e.target.value })}
              />
              {!query && <kbd aria-hidden>／</kbd>}
            </label>
            <label className="cr-filter">
              <select value={topic} aria-label="主題" onChange={(e) => go({ topic: e.target.value })}>
                <option value="">全部主題</option>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            {!people && (
              <>
                <label className="cr-filter">
                  <select value={room} aria-label="場地" onChange={(e) => go({ room: +e.target.value })}>
                    <option value={-1}>全部廳別</option>
                    {rooms.map((r, i) => (
                      <option key={r} value={i}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </label>
                <label className="cr-vacancy">
                  <input
                    type="checkbox"
                    checked={openOnly}
                    onChange={() => go({ available: openOnly ? undefined : 1 })}
                  />
                  只看有位
                </label>
              </>
            )}
            {filtered ? (
              <div className="cr-results">
                <span>兩日共 {matches.length} 場</span>
                <button onClick={clear}>清除篩選</button>
              </div>
            ) : (
              <button className="cr-inline cr-venue-link" onClick={() => showMap()}>
                <MapPin size={16} />
                會場地圖
              </button>
            )}
          </div>
        ) : (
          <div className="cr-saved-meta">
            <span>
              {chosen.length} 場已加入 · {reminding} 場設提醒
            </span>
            <button className="cr-inline" onClick={() => showMap()}>
              <MapPin size={16} />
              會場地圖
            </button>
          </div>
        )}
        {person && <Speaker talk={person} back={() => start('people')} />}
        {people ? (
          <Directory matches={matches} open={personPage} />
        ) : grid ? (
          <div className="cr-grid">
            <div className="cr-rooms">
              <span>時間</span>
              {rooms.map((r, i) => (
                <Room key={r} room={i} />
              ))}
            </div>
            <div className="cr-tracks">
              {[570, 600, 630, 660, 690, 720, 780, 810, 840, 870, 900, 930].map((m) => (
                <span key={m} className="cr-tick" style={{ gridRowStart: 1 + (m - 570) / 15 }}>
                  {clock(m)}
                </span>
              ))}
              <div className="cr-break">12:00 — 13:00　午間休息</div>
              {matches.filter((t) => t.day === day).map(show)}
            </div>
          </div>
        ) : (
          days.map((d, i) => {
            const talks = matches.filter((t) => t.day === i)
            return talks.length ? (
              <section key={d} className="cr-list" data-mine={mine}>
                <h2>
                  {d.replace(' ', ' 週')} <span>{talks.length} 場</span>
                </h2>
                {talks.map(show)}
              </section>
            ) : null
          })
        )}

        {mine && state.waiting.length > 0 && (
          <section className="cr-waiting">
            <h2>
              場次候補 <span>尚未占用行程</span>
            </h2>
            {state.waiting.map((row) => {
              const t = talkById(row.id)!
              return (
                <button key={row.id} onClick={() => open('details', t)}>
                  <span>
                    <small>
                      {days[t.day].slice(0, 5)}　{when(t)}
                    </small>
                    <b>{t.title}</b>
                  </span>
                  <strong>{row.invited ? '名額已釋出' : '第 ' + (row.ahead + 1) + ' 位'}</strong>
                  <ArrowUpRight size={18} />
                </button>
              )
            })}
          </section>
        )}
        {!matches.length && (!mine || !state.waiting.length) && (
          <div className="cr-empty">
            {mine ? <CalendarPlus size={36} /> : <Search size={36} />}
            <h2>{mine ? '還沒加入議程' : '找不到符合的場次'}</h2>
            <p>{mine ? '從兩天的議程挑選想聽的場次，時間重疊時會提醒你。' : '試試其他講者、議題或主題。'}</p>
            <button onClick={() => start('program')}>
              {mine ? '瀏覽完整議程' : '返回完整議程'} <ArrowUpRight size={17} />
            </button>
          </div>
        )}
      </section>
      <footer className="cr-frame">
        <strong>CORE ’27</strong>示範用，紀錄保留於本頁籤。
      </footer>
      <div role="status" className="cr-toast">
        {message}
      </div>
      {detail && (
        <Modal title="場次介紹" close={close}>
          <div className="cr-eyebrow">
            {days[detail.day].replace(' ', ' 週')}　{when(detail)}
          </div>
          <h2>{detail.title}</h2>
          <div className="cr-details">
            <button className="cr-inline" onClick={() => showMap(detail.room)}>
              <Room room={detail.room} />
              <MapPin size={15} />
            </button>
            {detail.topic}　{detail.end - detail.start} 分鐘
          </div>
          <p>{detail.description}</p>
          <button className="cr-speaker" onClick={() => personPage(detail)}>
            {detail.speaker}
            <span>{detail.role}</span>
            <ArrowUpRight size={17} />
          </button>
          {wait ? (
            <div className="cr-wait">
              <div role="status">
                <strong>{wait.invited ? '已有空位，請確認加入' : '候補第 ' + (wait.ahead + 1) + ' 位'}</strong>
                <span>
                  {wait.invited
                    ? overlaps.length
                      ? '和已加入的 ' + overlaps.length + ' 場重疊，確認前可先比較。'
                      : '加入後才會列入個人議程。'
                    : wait.ahead
                      ? '前面還有 ' + wait.ahead + ' 位。候補不影響目前行程。'
                      : '下一個釋出的名額就輪到你。'}
                </span>
              </div>
              <div className="cr-actions">
                <button
                  onClick={() => {
                    update(decline(state, detail))
                    close()
                    setMessage('已放棄「' + detail.title + '」的候補名額')
                  }}
                >
                  {wait.invited ? '放棄名額' : '取消候補'}
                </button>
                {wait.invited ? (
                  <button className="cr-primary" onClick={() => change(detail)}>
                    {overlaps.length ? '比較重疊場次' : '接受名額'}
                  </button>
                ) : (
                  <button className="cr-primary" onClick={() => update(release(state, detail))}>
                    模擬釋出一席
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {soldOut(detail) && !registered(state, detail) && (
                <div className="cr-note">這場已額滿。可先候補，輪到你時再決定是否加入。</div>
              )}
              <div className="cr-actions">
                <button
                  className="cr-primary"
                  onClick={() => {
                    if (!registered(state, detail) && soldOut(detail)) update(queue(state, detail))
                    else change(detail)
                  }}
                >
                  {registered(state, detail) ? '從我的議程移除' : soldOut(detail) ? '加入候補' : '加入我的議程'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
      {compare && (
        <Modal title="議程時間重疊" close={close}>
          <div className="cr-eyebrow">{days[compare.day].replace(' ', ' 週')}　議程調整</div>
          <h2>時間重疊了</h2>
          <h3>即將加入</h3>
          <Compare talk={compare} />
          <h3>將取代以下 {overlaps.length} 場</h3>
          {overlaps.map((t) => (
            <Compare talk={t} key={t.id} />
          ))}
          {position(state, compare) && <div className="cr-note">保留原議程後，可在「我的議程」再確認候補名額。</div>}
          <div className="cr-actions">
            <button onClick={close}>保留原議程</button>
            <button className="cr-primary" onClick={() => change(compare)}>
              確認取代
            </button>
          </div>
        </Modal>
      )}
      {modal === 'pass' && (
        <Modal title="大會通行證" close={close}>
          <Admission state={state} day={day} update={update} map={() => showMap()} />
        </Modal>
      )}
      {modal === 'map' && (
        <Modal title="會場地圖" close={close}>
          <Venue room={hall} select={(i) => showMap(i)} browse={() => start('program', { room: hall })} />
        </Modal>
      )}
      {modal === 'export' && (
        <Modal title="匯出行事曆" close={close}>
          <div className="cr-eyebrow">CORE ’27　台北時間</div>
          <h2>匯出行事曆</h2>
          {chosen.length ? (
            <>
              <p>
                行事曆含 {chosen.length} 場，已設提醒 {reminding} 場。候補場次不會加入。
              </p>
              <label className="cr-reminder">
                <input
                  type="checkbox"
                  checked={state.seats.every((row) => row.lead === 15)}
                  onChange={(e) => update(notice(state, e.target.checked ? 15 : 0))}
                />
                每場開始前 15 分鐘提醒
              </label>
              <div className="cr-review">
                {chosen.map((t) => (
                  <div key={t.id}>
                    <span>
                      {days[t.day].slice(0, 5)}　{t.title}
                    </span>
                    <b>{alarm(state, t) ? alarmAt(t, alarm(state, t)) + ' 提醒' : '不提醒'}</b>
                  </div>
                ))}
              </div>
              <p>提醒由匯入的行事曆提供，本頁不會發送通知。</p>
              <div className="cr-actions">
                <button onClick={() => start('mine')}>個別調整</button>
                <button
                  className="cr-primary"
                  onClick={() => {
                    exportSchedule(chosen, state)
                    setMessage('已建立 CORE-2027.ics')
                    close()
                  }}
                >
                  <Download size={17} />
                  下載 .ics
                </button>
              </div>
            </>
          ) : (
            <>
              <p>請先在議程中加入想聽的場次，再下載個人行事曆。</p>
              <div className="cr-actions">
                <button className="cr-primary" onClick={() => start('program')}>
                  瀏覽完整議程
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </main>
  )
}
