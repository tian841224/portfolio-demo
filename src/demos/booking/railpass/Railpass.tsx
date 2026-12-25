import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ChevronRight, RotateCcw, Ticket as TicketIcon, X } from 'lucide-react'
import '@fontsource-variable/manrope'
import {
  allocated,
  automatic,
  cancel,
  current,
  editing,
  issue,
  journeys,
  loadBook,
  newBook,
  newDraft,
  resolve,
  storageKey,
  type Draft,
  type Event,
  type Ledger,
  type Pick,
} from './booking'
import {
  cost,
  departed,
  initialSearch,
  money,
  monthDay,
  stops,
  validSearch,
  type Search,
  type Train,
} from './timetable'
import SearchPage, { LineDetail } from './Search'
import { Review, SeatChoice } from './Travel'
import { TripRecord, Wallet } from './Tickets'
import './railpass.css'
import './board.css'

type View = 'outbound' | 'return' | 'seats' | 'review' | 'tickets' | 'pass' | 'refund'
type Modal = 'reset' | Train

function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className="rp-modal"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

export default function Railpass() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [book, setBook] = useState(loadBook)
  const snapshot = useRef(book)
  const priorPage = useRef<string>('')
  const [notice, warn] = useState('')
  const [modal, popup] = useState<Modal>()
  const [now, clock] = useState(Date.now)
  const [temporary, setTemporary] = useState(false)
  const { draft, history } = book
  const { query: q } = draft
  const changeFrom = editing(history, draft)
  const trains = resolve(book, now)
  const legs = allocated(book, now)
  const enough = trains.length === (q.round ? 2 : 1)
  const wanted = params.get('view')
  const event = current(history, Number(params.get('order')))
  const wallet = wanted === 'tickets' || wanted === 'pass' || wanted === 'refund'
  const pending = q.round && trains.length > 0
  const step: View = !trains.length ? 'outbound' : !enough ? 'return' : 'seats'
  const page: View = wallet
    ? wanted === 'tickets' || !event
      ? 'tickets'
      : wanted === 'refund'
        ? 'refund'
        : 'pass'
    : wanted === 'review' && legs
      ? 'review'
      : wanted === 'review' || wanted === 'seats'
        ? step
        : wanted === 'return' && pending
          ? 'return'
          : 'outbound'
  const index = trains.length === 2 && params.get('leg') === '2' ? 1 : 0
  const expired = !validSearch(q, now) || trains.length < draft.legs.length
  const upcoming = journeys(history).filter((e) => e.kind !== '退票' && !departed(e.ticket.legs[0], now)).length
  useEffect(() => {
    const update = () => clock(Date.now())
    const id = setInterval(update, 15000)
    window.addEventListener('focus', update)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', update)
    }
  }, [])
  useLayoutEffect(() => {
    popup(undefined)
    warn('')
    const board = page === 'return' || (page === 'outbound' && ['return', 'seats'].includes(priorPage.current))
    const section = document.getElementById('rp-board')
    priorPage.current = page
    // Mobile now opens with compact controls. Align the top of each page
    // so the sticky demo bar cannot cover a partially scrolled header.
    document.documentElement.scrollTop = 0
    if (board) section?.focus({ preventScroll: true })
  }, [page, index, event?.revision, event?.ticket.id])
  function save(next: Ledger) {
    snapshot.current = next
    setBook(next)
    warn('')
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setTemporary(true)
    }
  }
  function go(view: View, id?: number, replace = false) {
    const search: Record<string, string> = {}
    if (view !== 'outbound') search.view = view
    if (id) search[view === 'seats' ? 'leg' : 'order'] = String(id)
    warn('')
    popup(undefined)
    setParams(search, { state: location.state, replace })
  }
  function update(next: Draft) {
    save({ ...book, draft: next })
  }
  function restart(query = initialSearch()) {
    update(newDraft(validSearch(query, Date.now()) ? query : initialSearch()))
    go('outbound')
  }
  function change(query: Search) {
    const sameOutgoing =
      page === 'return' &&
      q.from === query.from &&
      q.to === query.to &&
      q.adults === query.adults &&
      q.children === query.children &&
      q.day === query.day &&
      query.round
    update({ ...draft, query, legs: sameOutgoing ? draft.legs.slice(0, 1) : [] })
    if (page === 'return' && !sameOutgoing) go('outbound')
  }
  function choose(train: Train) {
    const next = automatic(train, q)
    const back = page === 'return'
    update({ ...draft, legs: back ? [draft.legs[0], next] : [next] })
    go(q.round && !back ? 'return' : 'seats')
  }
  function assign(next: Pick) {
    update({ ...draft, legs: draft.legs.map((p, i) => (i === index ? next : p)) })
  }
  function modify(e: Event) {
    update({ query: e.ticket.search, legs: [], change: { id: e.ticket.id, revision: e.revision } })
    go('outbound')
  }
  function commit(kind: 'issue' | 'refund', payment = '') {
    const time = Date.now()
    clock(time)
    try {
      const next =
        kind === 'issue'
          ? issue(snapshot.current, time, payment)
          : cancel(snapshot.current, event!.ticket.id, event!.revision, time)
      save(next)
      go('pass', next.history[0].ticket.id, true)
    } catch (error) {
      warn(error instanceof Error ? error.message : '交易未完成，請重新查詢。')
      document.documentElement.scrollTop = 0
    }
  }
  const close = () => popup(undefined)
  return (
    <div className="railpass" data-view={page}>
      <header className="rp-header">
        <button className="rp-brand" onClick={() => go('outbound')}>
          <svg viewBox="0 0 51 40" fill="currentColor" aria-hidden="true">
            <path d="M1 4h32q14 0 14 10 0 9-14 9H19l-5 7H2l10-14h18q4 0 4-3 0-2-4-2H1zM0 33h15v5H0zm22-7h15l13 12H33z" />
          </svg>
          米徑 <b>Railpass</b>
        </button>
        <nav aria-label="鐵道服務">
          <button aria-current={!wallet ? 'page' : undefined} onClick={() => go('outbound')}>
            查詢訂票
          </button>
          <button aria-current={wallet ? 'page' : undefined} onClick={() => go('tickets')}>
            <TicketIcon size={18} />
            我的車票{upcoming > 0 && <b>{upcoming}</b>}
          </button>
        </nav>
        <button onClick={() => popup('reset')} title="重設示範" aria-label="重設示範">
          <RotateCcw size={17} />
        </button>
      </header>
      {temporary && <p className="rp-alert">無法使用分頁儲存，重新整理將清除車票。</p>}
      {notice && (
        <p role="alert" className="rp-alert">
          {notice}
        </p>
      )}
      {expired && !wallet && (
        <div role="alert" className="rp-alert">
          原車次已發車或行程失效，請重新查詢。
          <button onClick={() => restart()}>重新查詢</button>
        </div>
      )}
      {!!changeFrom && !wallet && (
        <div className="rp-change">
          改票中　MR{changeFrom.ticket.id}　原票 {money(cost(changeFrom.ticket.legs))}
          <button
            onClick={() => {
              update(newDraft(q))
              go('pass', changeFrom.ticket.id)
            }}
          >
            取消改票
          </button>
        </div>
      )}
      {page === 'tickets' && (draft.legs.length > 0 || changeFrom) && !expired && (
        <div className="rp-change">
          {monthDay(q.day)}　{stops[q.from]} → {stops[q.to]}
          <button onClick={() => go(step)}>
            {changeFrom ? '繼續改票' : '繼續訂票'}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
      {(page === 'outbound' || page === 'return') && (
        <SearchPage
          key={page}
          book={book}
          now={now}
          first={page === 'return' ? trains[0] : undefined}
          change={change}
          select={choose}
          back={() => go('outbound')}
          details={popup}
        />
      )}
      {page === 'seats' && (
        <SeatChoice
          key={index}
          query={q}
          trains={trains}
          index={index}
          picks={draft.legs}
          set={assign}
          step={(n) => go('seats', n + 1)}
          back={() => go(q.round ? 'return' : 'outbound')}
          next={() => go('review')}
        />
      )}
      {page === 'review' && legs && (
        <Review
          query={q}
          legs={legs}
          original={changeFrom}
          back={(n) => go('seats', n + 1)}
          confirm={(payment) => commit('issue', payment)}
        />
      )}
      {page === 'tickets' && (
        <Wallet history={history} now={now} open={(e) => go('pass', e.ticket.id)} buy={() => restart()} />
      )}
      {(page === 'pass' || page === 'refund') && event && (
        <TripRecord
          event={event}
          history={history}
          now={now}
          returning={page === 'refund'}
          back={() => go('tickets')}
          change={() => modify(event)}
          refund={() => go('refund', event.ticket.id)}
          keep={() => go('pass', event.ticket.id)}
          accept={() => commit('refund')}
          buy={() => restart(event.ticket.search)}
          details={popup}
        />
      )}
      <footer className="rp-footer">
        <span>米徑鐵道　山海線</span>
        <span>展示版　虛構車次與票價</span>
      </footer>
      {modal === 'reset' && (
        <Dialog title="重設示範" close={close}>
          <p>將清除本分頁的查詢、車票及改退票紀錄並回到明日班表。</p>
          <div className="rp-tools">
            <button onClick={close}>保留紀錄</button>
            <button
              onClick={() => {
                save(newBook())
                clock(Date.now())
                go('outbound', undefined, true)
              }}
            >
              確認重設
            </button>
          </div>
        </Dialog>
      )}
      {modal && modal !== 'reset' && (
        <Dialog title={modal.kind + ' ' + modal.code + ' 停靠資訊'} close={close}>
          <LineDetail train={modal} />
        </Dialog>
      )}
    </div>
  )
}
