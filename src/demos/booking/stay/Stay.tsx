import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { Emblem } from '../../dashboard/tide/Coast'
import { lastNight, shortDate } from '../../dashboard/tide/desk'
import { guests, notes, type Command } from '../../dashboard/tide/hotel'
import { init, persist } from '../../dashboard/tide/session'
import { authorize, proposal, validDates, visitor, type Search } from './booking'
import { Dialog } from './Dates'
import { Review, type Draft } from './Review'
import { SearchRooms } from './SearchRooms'
import { History, Trip } from './Trip'
import './stay.css'

type View = 'search' | 'checkout' | 'history' | 'trip'
type Query = Record<string, string | number | undefined>

export default function Stay() {
  const [routed, setParams] = useSearchParams()
  // 連續選取旅客、需求或人數時，沿用剛編輯的值，不等待路由切換。
  const [pending, preview] = useState<URLSearchParams>()
  const params = pending ?? routed
  useEffect(() => {
    if (pending?.toString() === routed.toString()) preview(undefined)
  }, [pending, routed])
  const location = useLocation()
  const [hotel, sync] = useState(init)
  const [error, warn] = useState('')
  const [notice, say] = useState('')
  const [reset, ask] = useState(false)
  const { state: s } = hotel
  const view = params.get('view') || 'search'
  const id = Number(params.get('id'))
  const selected = visitor(s, id)
  const editing = selected?.state === 'booked' ? selected : undefined
  const closed = s.day > lastNight
  const dates: Search = {
    from: Number(params.get('from') ?? s.day),
    to: Number(params.get('to') ?? Math.min(lastNight + 1, s.day + 2)),
    guests: Number(params.get('guests') ?? 2),
  }
  const valid = validDates(s.day, dates)
  const q = valid ? dates : { from: s.day, to: Math.min(lastNight + 1, s.day + 2), guests: 2 }
  const draft: Draft = {
    name: editing?.name ?? guests[Number(params.get('guest'))] ?? guests[0],
    note: notes[Number(params.get('note') ?? notes.indexOf(editing?.note ?? ''))] ?? '',
  }
  const choices = {
    id: editing?.id,
    guest: guests.indexOf(draft.name),
    note: notes.indexOf(draft.note),
  }
  const stale = params.has('version') && Number(params.get('version')) !== hotel.log.length
  function go(view: View, fields: Query = {}, replace = false, keepScroll = false) {
    warn('')
    say('')
    ask(false)
    const next = new URLSearchParams()
    if (view !== 'search') next.set('view', view)
    for (const [key, value] of Object.entries(fields))
      if (value !== undefined) next.set(key, String(value))
    preview(next)
    setParams(next, { replace, state: location.state })
    if (!keepScroll) document.documentElement.scrollTop = 0
  }
  useEffect(() => {
    const restore = () => {
      preview(undefined)
      sync(init())
      warn('')
      say('')
      ask(false)
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  const home = () => go('search')
  const history = () => go('history')
  const trip = (id: number) => go('trip', { id })
  function save(commands: Command[] | 'reset', text: string, tripId?: number) {
    const result = persist(hotel, commands)
    sync(result.next)
    ask(false)
    if (result.changed) {
      say('訂房已更新，請重新核對日期與房價。')
      return
    }
    if (tripId) go('trip', { id: tripId }, true)
    else go('search', {}, true)
    say(text + (result.saved ? '' : '　瀏覽器無法儲存，重新整理後將遺失變更。'))
  }
  const search = (dates: Search) =>
    go('search', { ...dates, ...choices, version: editing ? hotel.log.length : undefined }, false, true)
  function checkout(room: number, d?: Draft) {
    go(
      'checkout',
      {
        ...q,
        ...choices,
        room,
        version: hotel.log.length,
        ...(d ? { note: notes.indexOf(d.note), guest: guests.indexOf(d.name) } : {}),
      },
      !!d,
      !!d,
    )
  }
  function issue(text: string, label: string, click: () => void) {
    return (
      <section className="inn-history">
        <h1>泊岸旅宿</h1>
        <p role="alert">{text}</p>
        <button className="inn-cta" onClick={click}>
          {label}
        </button>
      </section>
    )
  }
  function body(): ReactNode {
    if (view === 'history') return <History s={s} show={trip} search={home} />
    if (view === 'trip') {
      if (!selected) return issue('此分頁找不到這筆官網訂房。', '查看我的訂房', history)
      return (
        <Trip
          key={selected.id}
          stay={selected}
          back={history}
          edit={() =>
            go('search', {
              id,
              from: selected.from,
              to: selected.to,
              guests: selected.guests,
              version: hotel.log.length,
            })
          }
          cancel={() => save([{ type: 'cancel', id }], '已取消訂房，款項已依原付款方式退回。', id)}
        />
      )
    }
    if (closed)
      return issue(
        '本期已結束，最後退房日為 10/26。仍可查看我的訂房，或重設回到 10/07。',
        '重設示範',
        () => ask(true),
      )
    if (params.has('id') && (!editing || stale))
      return issue('這筆住宿單已更新，請先核對目前的訂房狀態。', '查看我的訂房', history)
    if (view === 'checkout') {
      const data = { ...q, ...draft, room: Number(params.get('room')) }
      const back = () =>
        go('search', { ...q, ...choices, version: editing ? hotel.log.length : undefined })
      if (!valid || stale) return issue('訂房資料已更新，請重新選擇日期與房型。', '查看最新空房', back)
      try {
        const price = proposal(s, data, editing?.id)
        return (
          <Review
            data={data}
            edit={editing}
            price={price}
            back={back}
            error={error}
            onDraft={(d) => checkout(data.room, d)}
            confirm={(decline) => {
              try {
                save(
                  authorize(price, decline),
                  editing ? '住宿安排已更新。' : '訂房成功，已收取訂金。',
                  price.id,
                )
              } catch (e) {
                warn(e instanceof Error ? e.message : '付款失敗，請重試。')
              }
            }}
          />
        )
      } catch {
        return issue('這個房型在所選日期已無空房，或超出入住人數。', '重新選擇房型', back)
      }
    }
    return (
      <>
        {!valid && (
          <p role="alert" className="inn-error">
            日期或人數已失效，改查 {shortDate(s.day)} 起的雙人住宿。
          </p>
        )}
        <SearchRooms s={s} q={q} edit={editing} update={search} book={checkout} back={() => trip(id)} />
      </>
    )
  }
  return (
    <div className="tide-inn">
      <header className="inn-bar">
        <button className="inn-brand" onClick={home}>
          <Emblem />
          <span>
            TIDE<small>泊岸旅宿</small>
          </span>
        </button>
        <nav aria-label="官網訂房">
          <button
            className="inn-home"
            onClick={home}
            aria-current={view === 'search' ? 'page' : undefined}
          >
            預訂客房
          </button>
          <button
            onClick={history}
            aria-current={view === 'history' || view === 'trip' ? 'page' : undefined}
          >
            我的訂房
          </button>
          <Link
            state={location.state}
            to={'/demos/dashboard/tide' + (selected ? '?view=front&stay=' + id : '')}
          >
            旅宿櫃檯 <ArrowUpRight size={15} />
          </Link>
          <button aria-label="重設示範" title="重設示範" onClick={() => ask(true)}>
            <RotateCcw size={16} />
          </button>
        </nav>
      </header>
      <main>
        {notice && (
          <p className="inn-notice" role="status">
            {notice}
          </p>
        )}
        {body()}
      </main>
      <footer>
        <span>泊岸旅宿　TIDE</span>
        <span>訂房示範　·　營業日 2026/{shortDate(s.day)}</span>
      </footer>
      {reset && (
        <Dialog title="重設示範" close={() => ask(false)}>
          <p>將清除本分頁的旅客直訂與櫃檯操作，還原 10 月 7 日的訂房、客帳與清潔進度。</p>
          <button className="inn-cta" onClick={() => save('reset', '已還原首日房況。')}>
            確認重設
          </button>
          <button className="inn-alt" onClick={() => ask(false)}>
            保留資料
          </button>
        </Dialog>
      )}
    </div>
  )
}
