import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { CalendarDays, GitCompareArrows, Heart, Map as MapIcon, Settings2 } from 'lucide-react'
import { Explore, Saved, base } from './Explore'
import { Dialog, Listing, Compare } from './Property'
import { Agenda, Appointment, VisitForm } from './Visits'
import { homes, journey } from './routes'
import {
  byId,
  cancelVisit,
  fresh,
  reserve,
  restore,
  slotLabel,
  storageKey,
  toggleListing,
  upcoming,
  type Catalog,
  type Plan,
  type Slot,
} from './rental'
import './roam.css'
import './pages.css'

type Page = 'map' | 'listing' | 'saved' | 'compare' | 'visits' | 'book' | 'visit'
type Modal = 'cancel' | 'settings' | 'reset' | number
const names = {
  map: '地圖找房',
  saved: '收藏房源',
  compare: '比較收藏',
  visits: '看屋行程',
  visit: '預約明細',
}
export default function Roam() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [c, setCatalog] = useState(restore)
  const [now, setNow] = useState(Date.now)
  const [panel, open] = useState<Modal>()
  const [notice, setNotice] = useState('')
  const [blocked, storageBlocked] = useState(false)
  const state = useRef(c)
  const pan = useRef({ ...base })
  const [reset, restart] = useState(0)
  const [pair, changePair] = useState<number[]>([])
  const ids = [...new Set([...pair.filter((id) => c.saved.includes(id)), ...c.saved])].slice(0, 2)
  const trips = homes.map((h) => journey(h, c.plan.dest, c.plan.arrival, c.plan.workdays, c.plan.kwh))
  const saved = c.saved.map((id) => trips.find((t) => t.home.id === id)!)
  const request = params.get('view')
  const visit = c.meetings.find((m) => String(m.id) === params.get('visit'))
  const trip = trips.find((t) => String(t.home.id) === params.get('home'))
  const home = trip?.home
  const active = c.meetings.find((m) => m.home === home?.id && upcoming(m, now))
  const edit = active && visit?.id === active.id ? visit : undefined
  const canBook = home && !c.offline.includes(home.id) && (!active || edit) && (!params.get('visit') || edit)
  const page: Page =
    request === 'saved' || request === 'compare'
      ? request === 'compare' && ids.length === 2
        ? 'compare'
        : 'saved'
      : request === 'visits' || request === 'visit'
        ? request === 'visit' && visit
          ? 'visit'
          : 'visits'
        : (request === 'listing' || request === 'book') && home
          ? request === 'book' && canBook
            ? 'book'
            : 'listing'
          : 'map'
  const origin = params.get('from')
  const back =
    origin === 'visit' && visit
      ? 'visit'
      : origin === 'compare' && ids.length === 2
        ? 'compare'
        : origin === 'saved' || origin === 'compare'
          ? 'saved'
          : origin === 'visits'
            ? 'visits'
            : 'map'
  const due = c.meetings.filter((m) => upcoming(m, now)).length
  useEffect(() => {
    const update = () => setNow(Date.now())
    const timer = setInterval(update, 30000)
    window.addEventListener('focus', update)
    return () => {
      window.removeEventListener('focus', update)
      clearInterval(timer)
    }
  }, [])
  useLayoutEffect(() => {
    open(undefined)
    setNotice('')
    document.documentElement.scrollTop = 0
  }, [page, home?.id, visit?.id])
  function save(next: Catalog) {
    state.current = next
    setCatalog(next)
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      storageBlocked(true)
    }
  }
  function go(view: Page, nextHome?: number, id?: number, from?: string, replace = false) {
    const query: Record<string, string> = {}
    if (view !== 'map') query.view = view
    if (nextHome !== undefined) query.home = String(nextHome)
    if (id !== undefined) query.visit = String(id)
    if (from) query.from = from
    open(undefined)
    setNotice('')
    setParams(query, { replace, state: location.state })
  }
  function details(id: number, from: string = page) {
    if (from === 'map') save({ ...c, active: id })
    go('listing', id, from === 'visit' ? visit?.id : undefined, from)
  }
  function toggle(id: number) {
    save({ ...c, saved: c.saved.includes(id) ? c.saved.filter((n) => n !== id) : [...c.saved, id] })
  }
  function book(slot: Slot) {
    try {
      const next = reserve(state.current, home!, slot, Date.now(), edit?.id)
      save(next)
      go('visit', undefined, next.meetings[0].id, undefined, true)
    } catch (e) {
      setNotice(e instanceof Error ? e.message : '預約失敗，請重選時段')
    }
  }
  function cancel() {
    open(undefined)
    try {
      save(cancelVisit(state.current, visit!.id, Date.now()))
    } catch {
      setNotice('原預約已失效，請確認行程。')
    }
    document.documentElement.scrollTop = 0
  }
  const close = () => open(undefined)
  const browse = () => go('map')
  const work = (plan: Plan) => save({ ...c, plan })
  const show = (id: number) => go('visit', undefined, id)
  const changing = typeof panel === 'number' ? byId(panel) : undefined
  const off = changing && c.offline.includes(changing.id)
  const affected = changing && c.meetings.find((m) => m.home === changing.id && upcoming(m, now))
  const props = { c, save, toggle, show: details }
  return (
    <div className="roam" data-page={page}>
      <header className="ro-nav">
        <button className="ro-logo" onClick={browse}>
          <svg viewBox="0 0 46 42" width="44" aria-hidden="true">
            <path
              d="M3 10L16 4L29 10L42 4V32L29 38L16 32L3 38Z"
              fill="#ffdd24"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path
              d="M16 4V32M29 10V38M3 28L16 21L29 28L42 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.8}
            />
            <circle cx="29" cy="27" r="5" fill="#fff" stroke="currentColor" strokeWidth={3} />
          </svg>
          <span>
            近居 <b>roam</b>
          </span>
        </button>
        <nav className="ro-tools" aria-label="租屋服務">
          <button aria-current={page === 'map' ? 'page' : undefined} onClick={browse}>
            <MapIcon size={18} />
            地圖<span>找房</span>
          </button>
          <button aria-current={page === 'saved' ? 'page' : undefined} onClick={() => go('saved')}>
            <Heart size={18} />
            收藏 {saved.length}
          </button>
          <button
            aria-current={page === 'compare' ? 'page' : undefined}
            disabled={saved.length < 2}
            title="收藏兩間即可比較"
            onClick={() => go('compare')}
          >
            <GitCompareArrows size={18} />
            比較
          </button>
          <button
            aria-current={page === 'visits' || page === 'visit' ? 'page' : undefined}
            onClick={() => go('visits')}
          >
            <CalendarDays size={17} />
            <span>看屋</span>行程{due > 0 && <b>{due}</b>}
          </button>
        </nav>
        <button className="ro-settings" aria-label="示範設定" onClick={() => open('settings')}>
          <Settings2 size={19} /> <span>示範設定</span>
        </button>
      </header>
      {notice && (
        <p className="ro-alert" role="alert">
          {notice}
        </p>
      )}
      {blocked && (
        <p className="ro-alert" role="status">
          儲存空間無法使用，重新整理後將清空。
        </p>
      )}
      {page === 'map' && <Explore key={reset} {...props} trips={trips} pan={pan} />}
      {page === 'saved' && <Saved {...props} trips={saved} browse={browse} />}
      {page === 'listing' && home && trip && (
        <Listing
          c={c}
          trip={trip}
          returnTo={'返回' + names[back]}
          onBack={() => go(back, undefined, back === 'visit' ? visit?.id : undefined)}
          update={work}
          toggle={() => toggle(home.id)}
          visited={!!active}
          reserve={() =>
            active ? show(active.id) : go('book', home.id, undefined, back === 'visit' ? 'visits' : back)
          }
          note={(v) => save({ ...c, notes: { ...c.notes, [home.id]: v } })}
          simulate={() => open(home.id)}
        />
      )}
      {page === 'compare' && (
        <Compare
          c={c}
          ids={ids}
          saved={saved}
          choose={details}
          swap={changePair}
          back={() => go('saved')}
          update={work}
        />
      )}
      {page === 'book' && home && (
        <VisitForm
          c={c}
          h={home}
          now={now}
          old={edit}
          book={book}
          back={() => (edit ? show(edit.id) : details(home.id, back))}
        />
      )}
      {page === 'visits' && (
        <Agenda c={c} now={now} open={(h) => details(h.id)} browse={browse} choose={show} />
      )}
      {page === 'visit' && visit && (
        <Appointment
          c={c}
          m={visit}
          now={now}
          open={() => details(visit.home)}
          edit={() => go('book', visit.home, visit.id)}
          cancel={() => open('cancel')}
          back={() => go('visits')}
        />
      )}
      {panel === 'cancel' && visit && (
        <Dialog title="取消看屋預約" close={close}>
          <p>
            {byId(visit.home)!.name}　{slotLabel(visit)}
          </p>
          <div className="ro-confirm">
            <button onClick={close}>保留預約</button>
            <button className="ro-dark" onClick={cancel}>
              確認取消
            </button>
          </div>
        </Dialog>
      )}
      {panel === 'settings' && (
        <Dialog title="示範設定" close={close}>
          <p>青嶼市為虛構城市。操作後可回到房源或看屋行程驗證變化。</p>
          <div className="ro-management">
            {homes.map((h) => (
              <button key={h.id} onClick={() => open(h.id)}>
                {h.name}
                <span>{c.offline.includes(h.id) ? '重新刊登' : '模擬下架'}</span>
              </button>
            ))}
          </div>
          <button className="ro-text" onClick={() => open('reset')}>
            重設示範
          </button>
        </Dialog>
      )}
      {changing && (
        <Dialog title={off ? '重新刊登' : '模擬房東下架'} close={close}>
          <p>
            {changing.name}　
            {off
              ? '恢復公開後可重新預約。已取消的看屋行程不會自動恢復。'
              : '下架後停止約看，收藏中的房源和筆記會保留。'}
          </p>
          {affected && <p className="ro-hint">將一併取消 {slotLabel(affected)} 的看屋預約。</p>}
          <div className="ro-confirm">
            <button onClick={close}>返回</button>
            <button
              className="ro-dark"
              onClick={() => {
                save(toggleListing(c, changing, Date.now()))
                close()
              }}
            >
              {off ? '確認重刊' : '確認下架'}
            </button>
          </div>
        </Dialog>
      )}
      {panel === 'reset' && (
        <Dialog title="重設示範" close={close}>
          <p>清除本分頁的預約、筆記和收藏，恢復初始房源及通勤設定。</p>
          <div className="ro-confirm">
            <button onClick={close}>返回</button>
            <button
              className="ro-dark"
              onClick={() => {
                save(fresh())
                pan.current = { ...base }
                restart((v) => v + 1)
                changePair([])
                browse()
              }}
            >
              確認重設
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
